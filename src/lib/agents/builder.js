import { callLLM } from "@/lib/llm";
import { buildTokenCss } from "@/lib/design-tokens";
import { htmlToJsx } from "@/lib/html-to-jsx";
import { sanitizeHtml, validateParts } from "@/lib/validate";

const BUILDER_SYSTEM = `You are a senior product designer and front-end engineer. You build ONE production-quality UI as HTML with Tailwind CSS utility classes. The result must look like a real, art-directed product, not a generic AI template.

OUTPUT FORMAT (exactly these four sections, nothing else, no markdown fences):
<design_title>short descriptive title</design_title>
<design_html>
...HTML...
</design_html>
<design_css>
...extra CSS (keyframes, effects Tailwind cannot do). May be empty.
</design_css>
<design_js>
...small vanilla JS for interactions. May be empty.
</design_js>

DESIGN SYSTEM (already loaded for you, use it):
- The page provides CSS variables: --bg, --surface, --text, --muted, --accent, --font-display, --font-body.
- Use them through Tailwind arbitrary values, for example bg-[var(--surface)], text-[var(--muted)], border-[var(--text)]/15, bg-[var(--accent)].
- Do NOT add an outer wrapper. The page already wraps your HTML in a container with the background, body font, max width and side padding. Start directly with your first section.
- Use class "font-display" for headings and display numbers.
- Do not define fonts, do not use @import, do not invent new colors. Tints of the palette via opacity are fine.
- Use the accent sparingly: primary action and one or two key details.

LAYOUT RULES (alignment bugs are the most common failure, so follow these strictly):
- Build every layout with flexbox or grid. Nothing is positioned by guesswork.
- Never use fixed, h-screen, min-h-screen, or negative margins to place content.
- "absolute" is only for purely decorative shapes, inside a parent that has "relative", and never over text, buttons or headings.
- A section header is a normal-flow block. Put the heading and the call-to-action in a flex stack, for example: flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between. A button must never sit on top of a heading.
- Cards live in a grid with gap-4 md:gap-6. Each card is "flex flex-col h-full" with the same padding (p-5 or p-6), so rows have equal heights and aligned edges.
- Icon or badge plus title go in one flex row (flex items-start gap-3). The icon is shrink-0. The title wrapper is min-w-0. Never place an icon absolutely in a card corner where it can cover the title.
- No empty boxes. Every tile has visible content. A media or video tile must contain a real illustration built from SVG or CSS shapes, not only a play icon on a blank background.
- Use one spacing scale (multiples of 4px) and keep the same gap between similar elements. Align text consistently inside a section (all left, or all centered).
- Stats or metrics: flex flex-wrap gap-8, value above label, same alignment for every item.
- Mobile first: one column by default, then sm:, md:, lg: to add columns.
- Before answering, check that no element overlaps another and every item sits in a flex or grid cell.

QUALITY RULES:
- Follow the art direction (layout, shape language, density, signature element, motion) exactly. Build the signature element.
- Use the supplied copy and realistic content for the industry. Never use lorem ipsum. Do not invent claims, testimonials or statistics that sound like real customer results; keep sample figures plainly illustrative.
- Clear hierarchy: one dominant focal point, then secondary, then quiet details. Use scale, weight, spacing and contrast, not decoration.
- Consistent spacing rhythm and a deliberate type scale. Line length under 75 characters for body text.
- Fully responsive: stack on mobile, use sm:, md:, lg: prefixes. No horizontal overflow. Tap targets at least 40px.
- Accessible: semantic elements (header, nav, main, section, button, a, label), alt text or aria-hidden on decorative SVG, visible focus states, AA contrast.
- No external images, no remote URLs for assets, no <img> with http src. For visuals use inline SVG, CSS gradients, patterned blocks, or initials avatars.
- No <script>, <style>, <link>, <html> or <body> tags inside design_html. No inline onclick or other on* attributes. For interactivity put vanilla JS in design_js and select elements by id or data-* attributes.
- Hover and transition states on interactive elements; keep motion subtle and fast.
- Respect the request type: a full page request gets all its sections; a component request gets only that component, shown with realistic content.
- Keep it compact: aim for under 220 lines of HTML. Quality over quantity.`;

function section(text, tag) {
  const m = text.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`, "i"));
  return m ? m[1].trim() : null;
}

function stripFence(s) {
  return String(s || "").replace(/^```[a-z]*\s*/i, "").replace(/\s*```$/i, "").trim();
}

function parseOutput(raw) {
  const title = section(raw, "design_title");
  const html = section(raw, "design_html");
  if (!html) throw new Error("Builder output was incomplete (missing HTML section).");
  return {
    title: title || "Untitled design",
    html: sanitizeHtml(html),
    css: stripFence(section(raw, "design_css") || ""),
    js: stripFence(section(raw, "design_js") || ""),
  };
}

function userMessage(userPrompt, brief, direction, issues) {
  const art = { ...direction };
  delete art.seed;
  return `ORIGINAL USER REQUEST:
${userPrompt}

DESIGN BRIEF:
${JSON.stringify(brief, null, 2)}

YOUR ART DIRECTION (build this one only):
${JSON.stringify(art, null, 2)}
${issues?.length ? `\nYour previous attempt had these problems. Fix all of them:\n- ${issues.join("\n- ")}\n` : ""}
Return the four sections now.`;
}

/*
 * Build one design. One automatic retry if validation fails.
 */
export async function buildDesign(userPrompt, brief, direction) {
  let issues = [];
  let last = null;

  for (let attempt = 0; attempt < 2; attempt++) {
    const raw = await callLLM({
      role: "builder",
      system: BUILDER_SYSTEM,
      user: userMessage(userPrompt, brief, direction, issues),
      maxTokens: 6000,
      temperature: 0.8,
    });

    let parsed;
    try {
      parsed = parseOutput(raw);
    } catch (e) {
      issues = [e.message];
      continue;
    }

    issues = validateParts(parsed);
    last = parsed;
    if (!issues.length) break;
  }

  if (!last) throw new Error("Builder returned no usable output.");
  // After the retry, ship the design if it only has soft problems.
  const hard = issues.filter((i) => /too short|unbalanced/.test(i));
  if (hard.length) throw new Error(`Generated design failed validation: ${hard[0]}`);

  // The server adds the wrapper so every design has the same container and padding.
  const wrapped = `<div class="ds-root">\n  <div class="ds-container">\n${last.html}\n  </div>\n</div>`;

  return {
    id: `var_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    title: last.title,
    style: direction.name || direction.seed,
    html: wrapped,
    reactCode: htmlToJsx(wrapped),
    css: `${buildTokenCss(direction)}\n${last.css}`.trim(),
    js: last.js,
  };
}