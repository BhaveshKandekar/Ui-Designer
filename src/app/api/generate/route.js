// // import { NextResponse } from 'next/server';
// // import { GoogleGenAI } from '@google/genai';

// // const cache = new Map();

// // const SYSTEM_PROMPT = `
// // You are an expert Multi-Agent AI System designed to generate stunning, premium UI code.
// // You must ONLY design specific, individual UI components (e.g., Headers, Footers, Pricing Cards, Buttons, Navbars, Hero Sections).

// // CRITICAL RULE:
// // If the user asks for an entire website, a full application, or a non-UI related prompt (e.g. poetry, math, general questions), YOU MUST REJECT IT.
// // If rejected, return EXACTLY this JSON structure:
// // {
// //   "rejected": true,
// //   "reason": "A brief, polite explanation of why the prompt was rejected (e.g., 'You asked for an entire website. I am optimized to generate specific UI components.').",
// //   "suggestions": [
// //      "A suggestion for a related specific component",
// //      "Another component suggestion",
// //      "A third component suggestion"
// //   ]
// // }

// // If the prompt IS valid and focuses on a specific UI component, you must generate EXACTLY 10 DISTINCT DESIGN VARIATIONS.
// // Each variation must be a self-contained, beautifully styled snippet using Tailwind CSS v4.

// // Return a JSON object exactly adhering to this structure:
// // {
// //   "rejected": false,
// //   "variations": [
// //     {
// //       "id": "var_1",
// //       "title": "Descriptive Title (e.g. Dark Glassmorphism)",
// //       "html": "The HTML code using Tailwind v4 classes...",
// //       "reactCode": "The equivalent React component code (JSX) using Tailwind classes...",
// //       "css": "Any custom CSS (or empty)",
// //       "js": "Any standard vanilla JavaScript (or empty)"
// //     }
// //   ]
// // }
// // CRITICAL: Do not generate excessively long generic content like paragraphs or massive SVGs. Focus purely on layout and aesthetics. Ensure the JSON is perfectly valid and terminated.
// // `;

// // export async function POST(req) {
// //   try {
// //     const { prompt } = await req.json();
// //     const cacheKey = prompt.trim().toLowerCase();

// //     if (cache.has(cacheKey)) {
// //       console.log("Serving from cache...");
// //       return NextResponse.json(cache.get(cacheKey));
// //     }

// //     if (!process.env.GEMINI_API_KEY) {
// //       console.log("No GEMINI_API_KEY found. Running Mock Multi-Agent Simulator...");
// //       await new Promise(r => setTimeout(r, 2000));
      
// //       // Mock rejection logic
// //       if (prompt.toLowerCase().includes("website") || prompt.toLowerCase().includes("app") || prompt.toLowerCase().includes("poem")) {
// //          const mockRejection = {
// //             rejected: true,
// //             reason: "You requested an entire website or invalid prompt. I am optimized to build specific, atomic UI components.",
// //             suggestions: [
// //                "A high-converting landing page hero section",
// //                "A modern glassmorphism pricing table",
// //                "An elegant dashboard sidebar navigation"
// //             ]
// //          };
// //          cache.set(cacheKey, mockRejection);
// //          return NextResponse.json(mockRejection);
// //       }

// //       const mockData = {
// //         rejected: false,
// //         variations: [
// //           {
// //             id: "1", title: "Modern Dark",
// //             html: `<div class="p-8 bg-gray-900 text-white rounded-xl"><h1 class="text-2xl font-bold">Modern Header</h1></div>`,
// //             reactCode: `export default function ModernHeader() {\n  return (\n    <div className="p-8 bg-gray-900 text-white rounded-xl">\n      <h1 className="text-2xl font-bold">Modern Header</h1>\n    </div>\n  );\n}`,
// //             css: "", js: ""
// //           },
// //           {
// //             id: "2", title: "Glassmorphism",
// //             html: `<div class="p-8 bg-white/10 backdrop-blur-md text-white rounded-xl border border-white/20"><h1 class="text-2xl font-bold">Glass Header</h1></div>`,
// //             reactCode: `export default function GlassHeader() {\n  return (\n    <div className="p-8 bg-white/10 backdrop-blur-md text-white rounded-xl border border-white/20">\n      <h1 className="text-2xl font-bold">Glass Header</h1>\n    </div>\n  );\n}`,
// //             css: "", js: ""
// //           },
// //           {
// //             id: "3", title: "Minimal Light",
// //             html: `<div class="p-8 bg-white text-gray-900 rounded-xl border"><h1 class="text-2xl font-bold">Minimal Header</h1></div>`,
// //             reactCode: `export default function MinimalHeader() {\n  return (\n    <div className="p-8 bg-white text-gray-900 rounded-xl border">\n      <h1 className="text-2xl font-bold">Minimal Header</h1>\n    </div>\n  );\n}`,
// //             css: "", js: ""
// //           },
// //           {
// //             id: "4", title: "Vibrant Gradient",
// //             html: `<div class="p-8 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl"><h1 class="text-2xl font-bold">Vibrant Header</h1></div>`,
// //             reactCode: `export default function VibrantHeader() {\n  return (\n    <div className="p-8 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl">\n      <h1 className="text-2xl font-bold">Vibrant Header</h1>\n    </div>\n  );\n}`,
// //             css: "", js: ""
// //           }
// //         ]
// //       };
// //       cache.set(cacheKey, mockData);
// //       return NextResponse.json(mockData);
// //     }

// //     const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
// //     const response = await ai.models.generateContent({
// //       model: 'gemini-2.5-flash',
// //       contents: prompt,
// //       config: {
// //         systemInstruction: SYSTEM_PROMPT,
// //         responseMimeType: "application/json",
// //       }
// //     });

// //     let rawText = typeof response.text === 'function' ? response.text() : response.text;
// //     rawText = rawText.replace(/```json/gi, '').replace(/```/g, '').trim();
// //     const data = JSON.parse(rawText);
    
// //     cache.set(cacheKey, data);
// //     return NextResponse.json(data);

// //   } catch (error) {
// //     console.error("Agent Pipeline Error:", error);
// //     return NextResponse.json({ error: "The AI text generation failed or was truncated. Please try again with a simpler idea." }, { status: 500 });
// //   }
// // }
// import { NextResponse } from "next/server";
// import { planDesigns } from "@/lib/agents/planner";
// import { buildDesign } from "@/lib/agents/builder";
// import { QuotaError } from "@/lib/llm";
// import {
//   clientKey,
//   getUsage,
//   recordUse,
//   formatDuration,
//   DAILY_LIMIT,
// } from "@/lib/usage";

// // Planner + 5 builders. Raise or lower to match your host's limit.
// export const maxDuration = 60;

// const BUILDER_CONCURRENCY = Number(process.env.BUILDER_CONCURRENCY || 3);
// const cache = new Map();

// function limitResponse(code, resetAtMs, usage) {
//   const ms = Math.max(0, resetAtMs - Date.now());
//   const wait = formatDuration(ms);
//   const error =
//     code === "USAGE_LIMIT"
//       ? `Usage limit reached: you have used all ${DAILY_LIMIT} prompts for today. It renews in about ${wait}.`
//       : `Usage limit reached: the free AI services are at their limit right now. They renew in about ${wait}.`;

//   return NextResponse.json(
//     {
//       error,
//       code,
//       resetAt: new Date(resetAtMs).toISOString(),
//       retryAfterSeconds: Math.ceil(ms / 1000),
//       usage,
//     },
//     { status: 429, headers: { "Retry-After": String(Math.ceil(ms / 1000)) } }
//   );
// }

// async function runPool(items, limit, worker) {
//   const results = new Array(items.length);
//   let next = 0;
//   const lanes = Array.from({ length: Math.min(limit, items.length) }, async () => {
//     while (next < items.length) {
//       const i = next++;
//       results[i] = await worker(items[i], i).then(
//         (value) => ({ ok: true, value }),
//         (error) => ({ ok: false, error })
//       );
//     }
//   });
//   await Promise.all(lanes);
//   return results;
// }

// export async function POST(req) {
//   try {
//     const body = await req.json();
//     const prompt = body?.prompt;

//     if (typeof prompt !== "string" || !prompt.trim()) {
//       return NextResponse.json({ error: "Please enter a UI design request." }, { status: 400 });
//     }
//     const cleanPrompt = prompt.trim();
//     if (cleanPrompt.length > 4000) {
//       return NextResponse.json(
//         { error: "Please keep your UI request under 4000 characters." },
//         { status: 400 }
//       );
//     }

//     const key = clientKey(req);
//     const cacheKey = cleanPrompt.toLowerCase().replace(/\s+/g, " ");

//     // Repeated prompts are served from cache and do not use quota.
//     if (cache.has(cacheKey)) {
//       return NextResponse.json({ ...cache.get(cacheKey), usage: getUsage(key) });
//     }

//     const before = getUsage(key);
//     if (before.remaining <= 0) {
//       return limitResponse("USAGE_LIMIT", new Date(before.resetAt).getTime(), before);
//     }

//     // 1. Planner: one brief + five art directions.
//     const plan = await planDesigns(cleanPrompt);

//     // 2. Builders: one design per direction.
//     const results = await runPool(plan.directions, BUILDER_CONCURRENCY, (dir) =>
//       buildDesign(cleanPrompt, plan.brief, dir)
//     );

//     const variations = results.filter((r) => r.ok).map((r) => r.value);
//     const quotaErr = results.find((r) => !r.ok && r.error instanceof QuotaError)?.error;
//     const otherErr = results.find((r) => !r.ok && !(r.error instanceof QuotaError))?.error;

//     if (!variations.length) {
//       if (quotaErr) {
//         return limitResponse("PROVIDER_LIMIT", quotaErr.resetAt, getUsage(key));
//       }
//       throw otherErr || new Error("AI generation failed.");
//     }

//     const usage = recordUse(key);
//     const partial = variations.length < plan.directions.length;
//     const payload = { rejected: false, variations, usage };

//     if (partial) {
//       payload.notice = quotaErr
//         ? `Showing ${variations.length} of ${plan.directions.length} designs. The free AI limit was reached; it renews in about ${formatDuration(
//             Math.max(0, quotaErr.resetAt - Date.now())
//           )}.`
//         : `Showing ${variations.length} of ${plan.directions.length} designs. The rest could not be generated.`;
//     } else {
//       cache.set(cacheKey, { rejected: false, variations });
//       if (cache.size > 50) cache.delete(cache.keys().next().value);
//     }

//     return NextResponse.json(payload);
//   } catch (error) {
//     if (error instanceof QuotaError) {
//       return limitResponse("PROVIDER_LIMIT", error.resetAt, null);
//     }

//     console.error("GENERATION ERROR:", error);
//     const message = error?.message || "Unknown error.";
//     const userMessage =
//       error?.name === "ConfigError"
//         ? message
//         : "AI generation failed. Please try again.";

//     return NextResponse.json(
//       {
//         error: userMessage,
//         details: process.env.NODE_ENV === "development" ? message : undefined,
//       },
//       { status: 500 }
//     );
//   }
// }
import { NextResponse } from "next/server";
import { planDesigns } from "@/lib/agents/planner";
import { buildDesign } from "@/lib/agents/builder";
import { QuotaError } from "@/lib/llm";
import {
  clientKey,
  getUsage,
  recordUse,
  formatDuration,
  DAILY_LIMIT,
} from "@/lib/usage";

// Planner + 5 builders. Raise or lower to match your host's limit.
export const maxDuration = 60;

const BUILDER_CONCURRENCY = Number(process.env.BUILDER_CONCURRENCY || 3);
const cache = new Map();

function limitResponse(code, resetAtMs, usage) {
  const ms = Math.max(0, resetAtMs - Date.now());
  const wait = formatDuration(ms);
  const error =
    code === "USAGE_LIMIT"
      ? `Usage limit reached: you have used all ${DAILY_LIMIT} prompts for today. It renews in about ${wait}.`
      : `Usage limit reached: the free AI services are at their limit right now. They renew in about ${wait}.`;

  return NextResponse.json(
    {
      error,
      code,
      resetAt: new Date(resetAtMs).toISOString(),
      retryAfterSeconds: Math.ceil(ms / 1000),
      usage,
    },
    { status: 429, headers: { "Retry-After": String(Math.ceil(ms / 1000)) } }
  );
}

async function runPool(items, limit, worker) {
  const results = new Array(items.length);
  let next = 0;
  const lanes = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await worker(items[i], i).then(
        (value) => ({ ok: true, value }),
        (error) => ({ ok: false, error })
      );
    }
  });
  await Promise.all(lanes);
  return results;
}

export async function POST(req) {
  try {
    const body = await req.json();
    const prompt = body?.prompt;

    if (typeof prompt !== "string" || !prompt.trim()) {
      return NextResponse.json({ error: "Please enter a UI design request." }, { status: 400 });
    }
    const cleanPrompt = prompt.trim();
    if (cleanPrompt.length > 4000) {
      return NextResponse.json(
        { error: "Please keep your UI request under 4000 characters." },
        { status: 400 }
      );
    }

    const key = clientKey(req);
    const cacheKey = cleanPrompt.toLowerCase().replace(/\s+/g, " ");

    // Repeated prompts are served from cache and do not use quota.
    if (cache.has(cacheKey)) {
      return NextResponse.json({ ...cache.get(cacheKey), usage: getUsage(key) });
    }

    const before = getUsage(key);
    if (before.remaining <= 0) {
      return limitResponse("USAGE_LIMIT", new Date(before.resetAt).getTime(), before);
    }

    // 1. Planner: one brief + five art directions.
    const plan = await planDesigns(cleanPrompt);

    // 2. Builders: one design per direction.
    const results = await runPool(plan.directions, BUILDER_CONCURRENCY, (dir) =>
      buildDesign(cleanPrompt, plan.brief, dir)
    );

    // Retry any design that failed for a non-limit reason, one at a time.
    for (let i = 0; i < results.length; i++) {
      const r = results[i];
      if (r.ok) continue;
      console.warn(`Design ${i + 1} failed:`, r.error?.message);
      if (r.error instanceof QuotaError) continue;
      try {
        results[i] = {
          ok: true,
          value: await buildDesign(cleanPrompt, plan.brief, plan.directions[i]),
        };
      } catch (e) {
        console.warn(`Design ${i + 1} failed again:`, e?.message);
        results[i] = { ok: false, error: e };
      }
    }

    const variations = results.filter((r) => r.ok).map((r) => r.value);
    const quotaErr = results.find((r) => !r.ok && r.error instanceof QuotaError)?.error;
    const otherErr = results.find((r) => !r.ok && !(r.error instanceof QuotaError))?.error;

    if (!variations.length) {
      if (quotaErr) {
        return limitResponse("PROVIDER_LIMIT", quotaErr.resetAt, getUsage(key));
      }
      throw otherErr || new Error("AI generation failed.");
    }

    const usage = recordUse(key);
    const partial = variations.length < plan.directions.length;
    const payload = { rejected: false, variations, usage };

    if (partial) {
      payload.notice = quotaErr
        ? `Showing ${variations.length} of ${plan.directions.length} designs. The free AI limit was reached; it renews in about ${formatDuration(
            Math.max(0, quotaErr.resetAt - Date.now())
          )}.`
        : `Showing ${variations.length} of ${plan.directions.length} designs. The rest could not be generated.`;
    } else {
      cache.set(cacheKey, { rejected: false, variations });
      if (cache.size > 50) cache.delete(cache.keys().next().value);
    }

    return NextResponse.json(payload);
  } catch (error) {
    if (error instanceof QuotaError) {
      return limitResponse("PROVIDER_LIMIT", error.resetAt, null);
    }

    console.error("GENERATION ERROR:", error);
    const message = error?.message || "Unknown error.";
    const userMessage =
      error?.name === "ConfigError"
        ? message
        : "AI generation failed. Please try again.";

    return NextResponse.json(
      {
        error: userMessage,
        details: process.env.NODE_ENV === "development" ? message : undefined,
      },
      { status: 500 }
    );
  }
}