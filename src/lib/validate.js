/*
 * Deterministic checks on a generated design. Returns a list of problems;
 * an empty list means the design passes.
 */
const VOID = new Set([
  "area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta",
  "source", "track", "wbr",
]);

export function sanitizeHtml(html) {
  return String(html || "")
    .replace(/^```[a-z]*\s*/i, "")
    .replace(/\s*```$/i, "")
    .replace(/<!doctype[^>]*>/gi, "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<\/?(html|head|body)[^>]*>/gi, "")
    .trim();
}

function tagsBalanced(html) {
  const stack = [];
  const re = /<(\/?)([a-zA-Z][\w:-]*)[^>]*?(\/?)>/g;
  let m;
  while ((m = re.exec(html))) {
    const [, closing, name, selfClose] = m;
    const n = name.toLowerCase();
    if (VOID.has(n) || selfClose) continue;
    if (closing) {
      if (stack.pop() !== n) return false;
    } else stack.push(n);
  }
  return stack.length === 0;
}

export function validateParts({ html, css }) {
  const problems = [];

  if (!html || html.length < 300) problems.push("The HTML is too short to be a complete design.");
  if (!/class(Name)?=/.test(html)) problems.push("The HTML does not use Tailwind classes.");
  if (!/\b(sm|md|lg|xl):/.test(html)) problems.push("Add responsive Tailwind classes (sm:, md:, lg:).");
  const abs = (html.match(/\babsolute\b/g) || []).length;
  const rel = (html.match(/\brelative\b/g) || []).length;
  if (abs > rel) problems.push('Every "absolute" element needs its own "relative" parent. Do not position content with absolute; use flex or grid.');
  if (/\bfixed\b/.test(html)) problems.push('Do not use "fixed" positioning.');
  if (/\b(min-)?h-screen\b/.test(html)) problems.push('Do not use h-screen or min-h-screen. Let content set the height.');
  if (/<img[^>]+src=["']?https?:/i.test(html)) problems.push("Remove remote images. Use inline SVG, gradients or CSS shapes.");
  if (/<link[\s>]/i.test(html)) problems.push("Do not include <link> tags.");
  if (/\son[a-z]+\s*=/i.test(html)) problems.push("Do not use inline event handlers. Use the JS section.");
  if (/lorem ipsum/i.test(html)) problems.push("Replace placeholder text with realistic copy.");
  if (html && !tagsBalanced(html)) problems.push("The HTML has unbalanced or unclosed tags.");

  if (/url\(\s*['"]?https?:/i.test(css || "")) problems.push("Remove remote url() references from the CSS.");

  return problems;
}