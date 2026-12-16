// @ha/ui web values — single source of truth for the HA web family
// (WEB-FAMILY-SPEC-20261216 §3–§4). Edit HERE, then run `npm run generate:web`
// to regenerate src/styles/web.css and src/web/theme.ts. Never hand-edit the
// generated files.
//
// Scope contract: web.css only applies under `[data-ha-web]`.
// `data-ha-theme="light|dark"` switches surface/text/status roles;
// `data-ha-product="armorial|matchcore|arena|cupbearer"` switches action colors.
// The desktop `--ha-*` tokens (styles/tokens.css) are untouched by this entry.

// ---- Raw web role colors (spec §4) ----
export const roles = {
  light: {
    canvas: '#F8F7FB',
    surface: '#FFFBFE',
    raised: '#FFFFFF',
    text: '#1D1B20',
    textSecondary: '#49454F',
    edge: '#CAC4D0',
    edgeStrong: '#746E80',
    success: '#236634',
    warning: '#8F4D00',
    error: '#B42336',
  },
  dark: {
    canvas: '#0A0C10',
    surface: '#10141A',
    raised: '#171D26',
    text: '#E9EDF3',
    textSecondary: '#96A1B3',
    edge: '#344152',
    edgeStrong: '#76869C',
    success: '#8CD797',
    warning: '#F9C76D',
    error: '#FF9BA9',
  },
};

// ---- Product action colors: fill → hover → pressed, plus label (spec §4) ----
// `theme` records the intended shell; roles still follow data-ha-theme.
export const products = {
  armorial: {
    theme: 'light',
    fill: '#6750A4',
    hover: '#5B4495',
    pressed: '#4F378B',
    label: '#FFFFFF',
  },
  matchcore: {
    theme: 'light',
    fill: '#4F46E5',
    hover: '#4338CA',
    pressed: '#3730A3',
    label: '#FFFFFF',
  },
  arena: {
    theme: 'dark',
    fill: '#E94560',
    hover: '#FF667D',
    pressed: '#FF8294',
    // Dark label on the red fill: white-on-red measured 3.83:1 (fails AA).
    label: '#0A0C10',
  },
  cupbearer: {
    theme: 'dark',
    fill: '#E9B57F',
    hover: '#F4C594',
    pressed: '#F9D6AF',
    label: '#0A0C10',
  },
};

// Default action when no data-ha-product is set (MatchCore indigo).
export const defaultProduct = 'matchcore';

// ---- Fonts (spec §3) ----
export const font = {
  sans: "Inter, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif",
  mono: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
};

// ---- Type ladder in px: size / lineHeight / weight (spec §3) ----
export const type = {
  display: { size: 'clamp(44px, 7vw, 76px)', narrowSize: '36px', lineHeight: 1.05, weight: 800, tracking: '-0.035em' },
  pageTitle: { size: 32, lineHeight: 40, weight: 700 },
  sectionTitle: { size: 20, lineHeight: 28, weight: 600 },
  lead: { size: 20, lineHeight: 32, weight: 400 },
  body: { size: 16, lineHeight: 24, weight: 400 },
  secondary: { size: 14, lineHeight: 20, weight: 400 },
  headerDescription: { size: 12, lineHeight: 16, weight: 400 },
  mono: { size: 14, lineHeight: 20, tabular: true },
  // Chinese: headings line-height >= 1.25, body 1.6; no forced Latin
  // tracking or uppercase on zh content.
  zh: { headingLineHeight: 1.25, bodyLineHeight: 1.6 },
};

// ---- Spacing scale in px (spec §3) ----
export const spacing = [4, 8, 12, 16, 20, 24, 32, 48, 64];

// ---- Shape (spec §3): header & primary buttons pill, task panels 20,
// inputs/menus 16, compact selections 8, rows stay square. ----
export const radius = {
  pill: '999px',
  panel: '20px',
  input: '16px',
  compact: '8px',
};

// ---- Motion: one curve, one duration; respect prefers-reduced-motion ----
export const motion = {
  duration: '150ms',
  easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
};

// ---- Elevation: header / floating layers only ----
export const shadow = {
  float: '0 1px 3px rgba(0, 0, 0, 0.12)',
};

// ---- Focus: 2px ring + 2px gap ----
export const focus = { width: '2px', offset: '2px' };

// ---- Header geometry (spec §3) ----
export const header = {
  insetTop: 16,
  gutter: 20,
  maxWidth: 1280,
  minHeight: 64,
  compact: { breakpoint: 600, insetTop: 12, minHeight: 56 },
  symbolSize: 40,
  hitMin: 44,
  symbolTextGap: 16,
};

// ---- Controls (spec §3) ----
export const button = { height: 44, denseHeight: 36, paddingInline: 20 };
export const field = { minHeight: 48, maxHeight: 56 };

// ---- One 4% action tint fading out over the first 220px ----
export const tint = { percent: 4, height: '220px' };

// ---- Content widths in px (spec §3) ----
export const widths = {
  reading: 920,
  proseMin: 620,
  proseMax: 700,
  login: 440,
  settings: 600,
};

// ---- Navigation: collapse ~900px; rail only when task space >= 480px ----
export const nav = { collapseBreakpoint: 900, railWidth: 240, railMinTaskSpace: 480 };
