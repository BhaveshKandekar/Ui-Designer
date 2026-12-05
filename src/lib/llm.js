/*
 * Free-only LLM client with failover.
 *
 * Providers (all used on their FREE tiers, no billing):
 *   1. Google Gemini (AI Studio key)   GEMINI_API_KEY
 *   2. Groq                            GROQ_API_KEY
 *   3. OpenRouter free models only     OPENROUTER_API_KEY
 *
 * Paid models are never called: the OpenRouter model id must be
 * "openrouter/free" or end in ":free", otherwise the provider is skipped.
 *
 * - Rate limit (429): the provider is put on cooldown until its limit
 *   renews and the next provider is tried. If every provider is cooling
 *   down, a QuotaError is thrown with the earliest renewal time.
 * - Broken provider (bad key, removed model): it is skipped for a while and
 *   its real error is reported. This is NOT treated as a usage limit.
 */

export class QuotaError extends Error {
  constructor(resetAtMs) {
    super("Free AI usage limit reached");
    this.name = "QuotaError";
    this.resetAt = resetAtMs;
  }
}

export class ConfigError extends Error {
  constructor(message) {
    super(message);
    this.name = "ConfigError";
  }
}

class RateLimited extends Error {
  constructor(untilMs, retryMs) {
    super("rate limited");
    this.until = untilMs;
    this.retryMs = retryMs;
  }
}

const cooldowns = new Map(); // providerId -> epoch ms when usable again (rate limits)
const disabled = new Map(); // providerId -> { until, message } (bad key / removed model)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function msUntilMidnight(timeZone) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    hour12: false,
  }).formatToParts(new Date());
  const get = (t) => Number(parts.find((p) => p.type === t).value);
  const elapsed = (get("hour") % 24) * 3600 + get("minute") * 60 + get("second");
  return (24 * 3600 - elapsed) * 1000;
}

const PROVIDERS = [
  {
    id: "gemini",
    label: "Google Gemini",
    url: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
    apiKey: () => process.env.GEMINI_API_KEY,
    model: (role) =>
      role === "planner"
        ? process.env.GEMINI_PLANNER_MODEL || "gemini-3.5-flash-lite"
        : process.env.GEMINI_BUILDER_MODEL || "gemini-3.6-flash",
    // Gemini daily quotas reset at midnight Pacific time (approximate).
    dailyResetMs: () => msUntilMidnight("America/Los_Angeles"),
  },
  {
    id: "groq",
    label: "Groq",
    url: "https://api.groq.com/openai/v1/chat/completions",
    apiKey: () => process.env.GROQ_API_KEY,
    model: (role) =>
      role === "planner"
        ? process.env.GROQ_PLANNER_MODEL || "openai/gpt-oss-20b"
        : process.env.GROQ_BUILDER_MODEL || "openai/gpt-oss-120b",
    dailyResetMs: () => 60 * 60 * 1000, // Groq normally sends retry-after
  },
  {
    id: "openrouter",
    label: "OpenRouter (free models)",
    url: "https://openrouter.ai/api/v1/chat/completions",
    apiKey: () => process.env.OPENROUTER_API_KEY,
    model: (role) => {
      const m =
        (role === "planner" && process.env.OPENROUTER_PLANNER_MODEL) ||
        process.env.OPENROUTER_MODEL ||
        "openrouter/free";
      // Never call a paid model.
      return m === "openrouter/free" || m.endsWith(":free") ? m : null;
    },
    // OpenRouter's free daily counter resets at midnight UTC (documented).
    dailyResetMs: () => msUntilMidnight("UTC"),
    headers: () => ({
      "HTTP-Referer": process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
      "X-Title": "Brahmastra Design",
    }),
  },
];

function extractContent(data) {
  const msg = data?.choices?.[0]?.message;
  const c = msg?.content;
  if (typeof c === "string") return c.trim();
  if (Array.isArray(c)) {
    return c.map((x) => (typeof x === "string" ? x : x?.text || "")).join("").trim();
  }
  return "";
}

function retryMsFrom(res, body) {
  const h = res.headers.get("retry-after");
  if (h && !Number.isNaN(Number(h))) return Number(h) * 1000;

  const b = Array.isArray(body) ? body[0] : body;
  const reset = b?.error?.metadata?.headers?.["X-RateLimit-Reset"];
  if (reset && Number(reset) > 1e12) return Math.max(0, Number(reset) - Date.now());

  const details = b?.error?.details;
  if (Array.isArray(details)) {
    const d = details.find((x) => x?.retryDelay);
    if (d) {
      const s = parseFloat(d.retryDelay);
      if (!Number.isNaN(s)) return s * 1000;
    }
  }
  return null;
}

async function request(p, { role, system, user, maxTokens, temperature }) {
  const model = p.model(role);
  const res = await fetch(p.url, {
    method: "POST",
    signal: AbortSignal.timeout(45000),
    headers: {
      Authorization: `Bearer ${p.apiKey()}`,
      "Content-Type": "application/json",
      ...(p.headers ? p.headers() : {}),
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      temperature,
      max_tokens: maxTokens,
    }),
  });

  let body = null;
  try {
    body = await res.json();
  } catch {
    /* non-JSON body */
  }

  // Rate limit: handled with a cooldown until the limit renews.
  if (res.status === 429 || res.status === 413) {
    const text = JSON.stringify(body || "").toLowerCase();
    const daily = /per day|daily|rpd|per-day/.test(text);
    const retryMs =
      retryMsFrom(res, body) ?? (daily ? p.dailyResetMs() : 60 * 1000);
    throw new RateLimited(Date.now() + retryMs + 1000, retryMs);
  }

  // Bad key or no access: skip this provider for a while.
  if (res.status === 401 || res.status === 403) {
    const message = `${p.label}: API key rejected (${res.status}).`;
    disabled.set(p.id, { until: Date.now() + 10 * 60 * 1000, message });
    throw new Error(message);
  }

  // Removed or misspelled model: skip this provider for a while.
  const errText = String(body?.error?.message || "");
  if (
    res.status === 404 ||
    /unavailable for free|no endpoints found|not a valid model|does not exist|not found/i.test(errText)
  ) {
    const message = `${p.label}: model "${model}" is unavailable. Change it in .env.local.`;
    disabled.set(p.id, { until: Date.now() + 30 * 60 * 1000, message });
    throw new Error(message);
  }

  if (!res.ok) {
    throw new Error(
      `${p.label}: ${body?.error?.message || `request failed (${res.status})`}`
    );
  }

  const content = extractContent(body);
  if (!content) throw new Error(`${p.label}: empty response.`);
  return content;
}

/**
 * role: "planner" (short structured output) or "builder" (long HTML output)
 */
export async function callLLM({ role, system, user, maxTokens, temperature = 0.7 }) {
  const active = PROVIDERS.filter((p) => p.apiKey() && p.model(role));
  if (!active.length) {
    throw new ConfigError(
      "No free AI provider is configured. Add GEMINI_API_KEY, GROQ_API_KEY or OPENROUTER_API_KEY."
    );
  }

  const quotaResets = [];
  const errors = [];
  let lastError = null;

  for (const p of active) {
    // Skip providers that are broken (bad key / removed model).
    const off = disabled.get(p.id);
    if (off && off.until > Date.now()) {
      lastError = new Error(off.message);
      errors.push(off.message);
      continue;
    }

    // Skip providers that are rate limited.
    const until = cooldowns.get(p.id);
    if (until && until > Date.now()) {
      quotaResets.push(until);
      continue;
    }

    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        return await request(p, { role, system, user, maxTokens, temperature });
      } catch (e) {
        if (e instanceof RateLimited) {
          // Short per-minute limit: wait once and retry the same provider.
          if (attempt === 0 && e.retryMs <= 10000) {
            await sleep(e.retryMs + 250);
            continue;
          }
          cooldowns.set(p.id, e.until);
          quotaResets.push(e.until);
        } else {
          lastError = e;
          errors.push(e.message);
        }
        break;
      }
    }
  }

  // Only report a usage limit when every provider is rate limited,
  // or when the rest are unavailable and at least one is rate limited.
  const allQuota = quotaResets.length >= active.length;
  if (allQuota || (quotaResets.length && !lastError)) {
    throw new QuotaError(Math.min(...quotaResets));
  }

  throw errors.length
    ? new Error(errors.join(" | "))
    : new Error("AI generation failed.");
}