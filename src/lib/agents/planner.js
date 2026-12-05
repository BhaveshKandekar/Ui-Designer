import { callLLM } from "@/lib/llm";
import { DISPLAY_FONTS, BODY_FONTS, sanitizeDirection } from "@/lib/design-tokens";

/*
 * Fallback art directions. Used as seeds when the user names no style, and as
 * a safety net if the planner call fails. All text/background pairs are AA.
 */
export const SEEDS = [
  {
    key: "GLASSMORPHISM",
    name: "Luminous glass",
    concept: "Layered translucent surfaces over soft ambient color, with one dominant floating panel.",
    layout: "A clear foreground panel with backdrop blur floating over a blurred color field; secondary info sits on smaller glass layers behind or beside it.",
    palette: { bg: "#0E1330", surface: "#1A2150", text: "#F2F4FF", muted: "#AAB2D9", accent: "#7DD3FC" },
    fonts: { display: "Sora", body: "Inter" },
    shape: "soft 16px radius, 1px translucent borders",
    density: "airy",
    signature: "A glowing glass panel with an inner highlight line",
    motion: "slow hover lift on glass panels",
  },
  {
    key: "BENTO GRID",
    name: "Modular bento",
    concept: "An asymmetric grid of blocks of different sizes with one large feature block.",
    layout: "Asymmetric 12-column grid: one block spans most of the width and two rows, the rest are compact supporting blocks of varied content types.",
    palette: { bg: "#F4EFE6", surface: "#FFFFFF", text: "#1C1917", muted: "#57534E", accent: "#C2410C" },
    fonts: { display: "Bricolage Grotesque", body: "DM Sans" },
    shape: "12px radius, thin borders, no shadows",
    density: "medium",
    signature: "One oversized number or word as the visual anchor of the main block",
    motion: "subtle border color change on hover",
  },
  {
    key: "MINIMALIST",
    name: "Quiet editorial",
    concept: "Typography-led layout where whitespace and alignment create hierarchy.",
    layout: "Single strong left axis, large serif headline, hairline separators between sections, generous vertical rhythm, almost no containers.",
    palette: { bg: "#FAFAF7", surface: "#F0EFEA", text: "#161616", muted: "#5F5F5A", accent: "#1D4ED8" },
    fonts: { display: "Instrument Serif", body: "Inter" },
    shape: "sharp 0-2px, hairline borders",
    density: "airy",
    signature: "An oversized serif headline with a small caption set against it",
    motion: "underline slide on links",
  },
  {
    key: "DARK LUXURY",
    name: "Midnight premium",
    concept: "Near-black layered surfaces with one restrained metallic accent.",
    layout: "Dramatic large heading with compact supporting content; tonal steps between surfaces create depth instead of borders.",
    palette: { bg: "#0B0C0E", surface: "#16181C", text: "#EDEAE3", muted: "#A3A097", accent: "#C8A96A" },
    fonts: { display: "Playfair Display", body: "Work Sans" },
    shape: "soft 8px radius, almost no borders",
    density: "medium",
    signature: "A thin gold rule and a single accent-colored key figure",
    motion: "slow fade on hover states",
  },
  {
    key: "3D INTERACTIVE",
    name: "Dimensional depth",
    concept: "Physical-feeling layered cards with perspective and tactile hover response.",
    layout: "A strong foreground object tilted with CSS perspective, supporting cards offset behind it at different depths.",
    palette: { bg: "#EEF2FF", surface: "#FFFFFF", text: "#111827", muted: "#4B5563", accent: "#4F46E5" },
    fonts: { display: "Space Grotesk", body: "Figtree" },
    shape: "20px radius, layered soft shadows",
    density: "medium",
    signature: "A card that tilts toward the cursor using CSS transforms only",
    motion: "perspective tilt and lift on hover",
  },
];

const PLANNER_SYSTEM = `You are the art director of a UI design studio. You turn a user's UI request into a design brief and FIVE clearly different art directions. Return ONLY valid JSON. No markdown, no code fences, no commentary.

JSON shape:
{
  "brief": {
    "componentType": "what is being built, e.g. pricing section, portfolio page, SaaS dashboard",
    "industry": "...",
    "audience": "...",
    "tone": "3-5 adjectives",
    "mustHave": ["every functional requirement from the user"],
    "copy": {
      "headline": "...",
      "subheadline": "...",
      "primaryCta": "...",
      "items": ["realistic labels, names, prices, metrics, short descriptions for THIS industry"]
    }
  },
  "directions": [
    {
      "name": "2-4 word name",
      "seed": "GLASSMORPHISM | BENTO GRID | MINIMALIST | DARK LUXURY | 3D INTERACTIVE",
      "concept": "one sentence",
      "layout": "2 sentences describing the page/component structure and focal point",
      "palette": { "bg": "#RRGGBB", "surface": "#RRGGBB", "text": "#RRGGBB", "muted": "#RRGGBB", "accent": "#RRGGBB" },
      "fonts": { "display": "...", "body": "..." },
      "shape": "radius and border language",
      "density": "airy | medium | dense",
      "signature": "one memorable element specific to this design",
      "motion": "one subtle interaction"
    }
  ]
}

Rules:
- Infer anything the user did not say. Never ask questions.
- copy must be specific to the industry (real-sounding labels and numbers, generic sample names, no real brands). Never write lorem ipsum.
- Exactly 5 directions. They must differ in at least four of: layout structure, light/dark/mid background, type pairing, density, shape language, signature element. Do not just recolor one layout.
- If the user names a style, theme or colors, ALL five directions must honor it and differ in composition, type and density instead.
- Otherwise start from the five seeds but adapt each to the industry. A law firm must not look neon; a gaming store must not look like a bank.
- Palette: text on bg and on surface must have WCAG AA contrast (4.5:1). accent is used sparingly for the main action.
- Fonts must come from these lists. display: ${DISPLAY_FONTS.join(", ")}. body: ${BODY_FONTS.join(", ")}.

Structure by type of request (shape the layout accordingly, never reuse one layout for different types):
- portfolio: person first. Name, role, selected work as a varied grid or case-study list, short about, contact.
- SaaS dashboard: sidebar plus top bar, KPI row, one main chart drawn with SVG or CSS, a data table. Dense, scannable.
- e-commerce / product card: product visual built from SVG or gradients, price, variants, primary CTA, trust details (shipping, returns).
- landing page / hero: one-line value proposition, primary and secondary CTA, a product visual, then supporting sections as asked.
- agency / studio: bold type, case studies, services, process.
- pricing: clearly highlighted recommended tier, monthly/yearly toggle, feature comparison.
- navbar / sidebar: real interaction states, active item, mobile behavior.
- forms / auth: clear labels, inline validation states, one primary action.
- other components: show the component centered with realistic content and its main states.`;

function parseJSON(text) {
  let s = String(text || "").trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "");
  try {
    return JSON.parse(s);
  } catch {
    const a = s.indexOf("{");
    const b = s.lastIndexOf("}");
    if (a !== -1 && b > a) return JSON.parse(s.slice(a, b + 1));
    throw new Error("Planner returned invalid JSON.");
  }
}

export function fallbackPlan(userPrompt) {
  return {
    brief: {
      componentType: "UI component",
      industry: "general",
      audience: "general web users",
      tone: "modern, clear, professional",
      mustHave: [userPrompt],
      copy: {},
    },
    directions: SEEDS.map((s) => ({ ...s, seed: s.key })),
  };
}

export async function planDesigns(userPrompt) {
  let parsed;
  try {
    const raw = await callLLM({
      role: "planner",
      system: PLANNER_SYSTEM,
      user: `USER REQUEST:\n${userPrompt}\n\nReturn the JSON now.`,
      maxTokens: 3000,
      temperature: 0.6,
    });
    parsed = parseJSON(raw);
  } catch (e) {
    // Quota and config errors must surface; anything else falls back to seeds.
    if (e?.name === "QuotaError" || e?.name === "ConfigError") throw e;
    console.warn("Planner failed, using fallback plan:", e.message);
    return fallbackPlan(userPrompt);
  }

  const dirs = Array.isArray(parsed?.directions) ? parsed.directions : [];
  const directions = SEEDS.map((seed, i) => {
    const d = dirs[i] || {};
    const merged = sanitizeDirection(d, { ...seed, seed: seed.key });
    return { ...merged, seed: d.seed || seed.key };
  });

  return {
    brief: parsed?.brief || fallbackPlan(userPrompt).brief,
    directions,
  };
}