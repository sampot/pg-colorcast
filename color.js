/**
 * Color conversions: hex / rgb / oklch (approx via sRGB ↔ OKLab).
 */

/**
 * @param {string} hex
 * @returns {{ r: number; g: number; b: number } | null}
 */
export function parseHex(hex) {
  let h = hex.trim().replace(/^#/, "");
  if (/^[0-9a-f]{3}$/iu.test(h)) {
    h = h
      .split("")
      .map((c) => c + c)
      .join("");
  }
  if (!/^[0-9a-f]{6}$/iu.test(h)) return null;
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
  };
}

/** @param {{ r: number; g: number; b: number }} rgb */
export function toHex({ r, g, b }) {
  const c = (n) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, "0");
  return `#${c(r)}${c(g)}${c(b)}`;
}

/**
 * @param {string} text
 * @returns {{ r: number; g: number; b: number } | null}
 */
export function parseRgb(text) {
  const m = text
    .trim()
    .match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*[\d.]+)?\s*\)$/iu);
  if (!m) return null;
  return { r: Number(m[1]), g: Number(m[2]), b: Number(m[3]) };
}

/** @param {{ r: number; g: number; b: number }} rgb */
export function toRgbString({ r, g, b }) {
  return `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;
}

function srgbToLinear(c) {
  const x = c / 255;
  return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
}

function linearToSrgb(c) {
  const x = c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
  return Math.max(0, Math.min(255, x * 255));
}

/** @param {{ r: number; g: number; b: number }} rgb */
export function rgbToOklab({ r, g, b }) {
  const lr = srgbToLinear(r);
  const lg = srgbToLinear(g);
  const lb = srgbToLinear(b);
  const l = 0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb;
  const m = 0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb;
  const s = 0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb;
  const l_ = Math.cbrt(l);
  const m_ = Math.cbrt(m);
  const s_ = Math.cbrt(s);
  return {
    L: 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_,
    a: 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_,
    b: 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_,
  };
}

/** @param {{ L: number; a: number; b: number }} lab */
export function oklabToRgb({ L, a, b }) {
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ ** 3;
  const m = m_ ** 3;
  const s = s_ ** 3;
  const lr = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const lg = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const lb = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;
  return {
    r: linearToSrgb(lr),
    g: linearToSrgb(lg),
    b: linearToSrgb(lb),
  };
}

/** @param {{ L: number; a: number; b: number }} lab */
export function oklabToOklch(lab) {
  const C = Math.hypot(lab.a, lab.b);
  let h = (Math.atan2(lab.b, lab.a) * 180) / Math.PI;
  if (h < 0) h += 360;
  return { L: lab.L, C, h: C < 1e-6 ? 0 : h };
}

/** @param {{ L: number; C: number; h: number }} lch */
export function oklchToOklab({ L, C, h }) {
  const hr = (h * Math.PI) / 180;
  return { L, a: C * Math.cos(hr), b: C * Math.sin(hr) };
}

/**
 * @param {string} text
 * @returns {{ L: number; C: number; h: number } | null}
 */
export function parseOklch(text) {
  const m = text
    .trim()
    .match(
      /^oklch\(\s*([\d.]+)%?\s+([\d.]+)\s+([\d.]+)(?:deg)?(?:\s*\/\s*[\d.]+%?)?\s*\)$/iu
    );
  if (!m) return null;
  let L = Number(m[1]);
  if (L > 1) L = L / 100;
  return { L, C: Number(m[2]), h: Number(m[3]) };
}

/** @param {{ L: number; C: number; h: number }} lch */
export function toOklchString({ L, C, h }) {
  return `oklch(${(L * 100).toFixed(2)}% ${C.toFixed(4)} ${h.toFixed(2)})`;
}

/**
 * @param {string} text
 * @returns {{ r: number; g: number; b: number } | null}
 */
export function parseAnyColor(text) {
  const t = text.trim();
  return (
    parseHex(t) ||
    parseRgb(t) ||
    (() => {
      const lch = parseOklch(t);
      if (!lch) return null;
      return oklabToRgb(oklchToOklab(lch));
    })()
  );
}
