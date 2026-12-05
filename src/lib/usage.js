/*
 * Per-visitor daily prompt cap.
 *
 * Counts successful generations per IP and resets at midnight UTC.
 * NOTE: this lives in server memory. On serverless hosting (Vercel) each
 * instance has its own memory, so the cap is best-effort. For a strict cap,
 * move this Map to a free Redis/KV store (e.g. Upstash free tier).
 */
export const DAILY_LIMIT = Number(process.env.DAILY_PROMPT_LIMIT || 5);

const store = new Map(); // key -> { count, resetAt }

function nextUtcMidnight() {
  const d = new Date();
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1);
}

export function clientKey(req) {
  const fwd = req.headers.get("x-forwarded-for");
  return (fwd ? fwd.split(",")[0].trim() : req.headers.get("x-real-ip")) || "local";
}

function entry(key) {
  const now = Date.now();
  if (store.size > 5000) {
    for (const [k, v] of store) if (v.resetAt <= now) store.delete(k);
  }
  let e = store.get(key);
  if (!e || e.resetAt <= now) {
    e = { count: 0, resetAt: nextUtcMidnight() };
    store.set(key, e);
  }
  return e;
}

export function getUsage(key) {
  const e = entry(key);
  return {
    used: e.count,
    limit: DAILY_LIMIT,
    remaining: Math.max(0, DAILY_LIMIT - e.count),
    resetAt: new Date(e.resetAt).toISOString(),
  };
}

export function recordUse(key) {
  entry(key).count += 1;
  return getUsage(key);
}

export function formatDuration(ms) {
  const mins = Math.max(1, Math.ceil(ms / 60000));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m} minute${m === 1 ? "" : "s"}`;
  if (m === 0) return `${h} hour${h === 1 ? "" : "s"}`;
  return `${h} hour${h === 1 ? "" : "s"} ${m} minute${m === 1 ? "" : "s"}`;
}