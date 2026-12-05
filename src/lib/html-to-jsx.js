/*
 * Deterministic HTML -> JSX conversion (no AI), so the HTML and React tabs
 * always match. Handles class/for, camelCased attributes, style strings,
 * void elements, comments and stray braces in text.
 */
const VOID = new Set([
  "area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta",
  "source", "track", "wbr",
]);

const ATTR_MAP = {
  class: "className", for: "htmlFor", tabindex: "tabIndex", colspan: "colSpan",
  rowspan: "rowSpan", readonly: "readOnly", maxlength: "maxLength",
  minlength: "minLength", autocomplete: "autoComplete", autofocus: "autoFocus",
  srcset: "srcSet", crossorigin: "crossOrigin", contenteditable: "contentEditable",
  spellcheck: "spellCheck", viewbox: "viewBox", datetime: "dateTime",
  novalidate: "noValidate", enctype: "encType", usemap: "useMap",
  allowfullscreen: "allowFullScreen", playsinline: "playsInline",
  "xlink:href": "href",
};

const TAG_RE = /<!--[\s\S]*?-->|<\/?[a-zA-Z][^>"']*(?:(?:"[^"]*"|'[^']*')[^>"']*)*>|[^<]+|</g;
const ATTR_RE = /([^\s"'=<>\/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;

const camel = (s) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());

function splitDeclarations(css) {
  const out = [];
  let depth = 0;
  let cur = "";
  for (const ch of css) {
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (ch === ";" && depth === 0) {
      out.push(cur);
      cur = "";
    } else cur += ch;
  }
  if (cur.trim()) out.push(cur);
  return out;
}

function convertStyle(value) {
  const entries = splitDeclarations(value)
    .map((d) => {
      const i = d.indexOf(":");
      if (i === -1) return null;
      const prop = d.slice(0, i).trim();
      const val = d.slice(i + 1).trim();
      if (!prop || !val) return null;
      const key = prop.startsWith("--") ? JSON.stringify(prop) : camel(prop);
      return `${key}: ${JSON.stringify(val)}`;
    })
    .filter(Boolean);
  return `style={{ ${entries.join(", ")} }}`;
}

function convertAttrs(raw, tagName) {
  const out = [];
  let m;
  ATTR_RE.lastIndex = 0;
  while ((m = ATTR_RE.exec(raw))) {
    let name = m[1];
    const val = m[2] ?? m[3] ?? m[4];
    const lower = name.toLowerCase();

    if (lower.startsWith("on")) continue; // inline handlers belong in the JS tab
    if (lower === "style" && val !== undefined) {
      out.push(convertStyle(val));
      continue;
    }

    if (ATTR_MAP[lower]) name = ATTR_MAP[lower];
    else if (!/^(aria-|data-)/.test(lower) && name.includes("-")) name = camel(name);

    if (/^(input|textarea)$/i.test(tagName)) {
      if (name === "checked") name = "defaultChecked";
      if (name === "value") name = "defaultValue";
    }

    if (val === undefined) {
      out.push(name);
    } else if (/["\\\n{}]/.test(val)) {
      out.push(`${name}={${JSON.stringify(val)}}`);
    } else {
      out.push(`${name}="${val}"`);
    }
  }
  return out.length ? " " + out.join(" ") : "";
}

function convertTag(tag) {
  if (tag.startsWith("</")) return tag.replace(/\s+/g, "");
  const nameMatch = tag.match(/^<([a-zA-Z][\w:-]*)/);
  const name = nameMatch[1];
  let inner = tag.slice(nameMatch[0].length, -1).trim();
  const selfClose = inner.endsWith("/");
  if (selfClose) inner = inner.slice(0, -1);
  const attrs = convertAttrs(inner, name);
  const closing = VOID.has(name.toLowerCase()) || selfClose ? " />" : ">";
  return `<${name}${attrs}${closing}`;
}

export function htmlToJsx(html, { componentName = "Component" } = {}) {
  const cleaned = html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "");

  const lines = [];
  let depth = 0;
  const push = (s) => lines.push("      " + "  ".repeat(Math.max(depth, 0)) + s);

  for (const tok of cleaned.match(TAG_RE) || []) {
    if (tok.startsWith("<!--")) continue;
    if (tok.startsWith("<") && tok.length > 1) {
      const jsx = convertTag(tok);
      if (jsx.startsWith("</")) {
        depth--;
        push(jsx);
      } else {
        push(jsx);
        if (!jsx.endsWith("/>")) depth++;
      }
    } else {
      const text = tok.replace(/\s+/g, " ").trim();
      if (text) push(text.replace(/[{}]/g, (c) => `{'${c}'}`));
    }
  }

  return `// Add the CSS tab to your global stylesheet, and the JS tab (if any)
// inside a useEffect, to get the same behavior as the preview.
export default function ${componentName}() {
  return (
    <>
${lines.join("\n")}
    </>
  );
}
`;
}