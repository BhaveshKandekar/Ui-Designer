/*
 * Deterministic design tokens. The planner chooses a palette and fonts; this
 * file turns them into CSS so every design starts from a consistent system
 * (and the model does not waste tokens on font imports or variables).
 */
export const DISPLAY_FONTS = [
  "Fraunces", "Playfair Display", "DM Serif Display", "Instrument Serif",
  "Space Grotesk", "Sora", "Manrope", "Plus Jakarta Sans", "Syne",
  "Bricolage Grotesque", "Outfit", "Unbounded",
];
export const BODY_FONTS = [
  "Inter", "DM Sans", "Work Sans", "IBM Plex Sans", "Public Sans", "Figtree",
  "JetBrains Mono", "IBM Plex Mono",
];

const SINGLE_WEIGHT = new Set(["DM Serif Display", "Instrument Serif"]);
const HEX = /^#[0-9a-fA-F]{6}$/;

export function sanitizeDirection(d, fallback) {
  const f = fallback;
  const pal = d?.palette || {};
  const pick = (k) => (HEX.test(pal[k]) ? pal[k] : f.palette[k]);
  return {
    ...f,
    ...d,
    palette: {
      bg: pick("bg"),
      surface: pick("surface"),
      text: pick("text"),
      muted: pick("muted"),
      accent: pick("accent"),
    },
    fonts: {
      display: DISPLAY_FONTS.includes(d?.fonts?.display) ? d.fonts.display : f.fonts.display,
      body: BODY_FONTS.includes(d?.fonts?.body) ? d.fonts.body : f.fonts.body,
    },
  };
}

function family(name) {
  const q = name.replace(/ /g, "+");
  return SINGLE_WEIGHT.has(name) ? `family=${q}` : `family=${q}:wght@400;500;600;700`;
}

export function buildTokenCss(direction) {
  const { palette: p, fonts } = direction;
  const fam = [...new Set([fonts.display, fonts.body])].map(family).join("&");
  return `@import url('https://fonts.googleapis.com/css2?${fam}&display=swap');

:root {
  --bg: ${p.bg};
  --surface: ${p.surface};
  --text: ${p.text};
  --muted: ${p.muted};
  --accent: ${p.accent};
  --font-display: '${fonts.display}', Georgia, serif;
  --font-body: '${fonts.body}', system-ui, sans-serif;
}
.ds-root, .ds-root *, .ds-root *::before, .ds-root *::after { box-sizing: border-box; }
.ds-root {
  background: var(--bg);
  color: var(--text);
  font-family: var(--font-body);
  width: 100%;
}
/* Every design sits in one container, so left edges and side padding are consistent. */
.ds-container {
  width: 100%;
  max-width: 80rem;
  margin-inline: auto;
  padding: clamp(1.25rem, 4vw, 3rem);
}
.ds-root img, .ds-root svg { max-width: 100%; }
.ds-root h1, .ds-root h2, .ds-root h3 { text-wrap: balance; overflow-wrap: break-word; }
.ds-root p { overflow-wrap: break-word; }
.font-display { font-family: var(--font-display); }
.ds-root :focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
@media (prefers-reduced-motion: reduce) {
  .ds-root * { animation: none !important; transition-duration: 0.01ms !important; }
}
`;
}