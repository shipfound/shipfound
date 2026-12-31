import { B, C, headingWeight } from "../kit";

// The product's own look, worked out once for every ad in the library: which
// of its colors is the ground of each scene, what reads on it, how round its
// corners are and how tight its headings are set. An ad in the library never
// names a color: it asks this for one, so the same ad in another product's
// kit comes out in that product's branding.
//
// The colors are the brand's (public/brand/brand.json, capture.mjs): its
// accent, then the other strong colors its pages or its app icon use. A brand
// with one strong color gets darker and lighter versions of it. A hue the
// brand does not have is never added.

type Rgb = [number, number, number];

/** "#14C3A5", "#fff" or "rgb(20, 195, 165)" as numbers. Null when it is neither. Pure. */
export function rgb(c: string | undefined | null): Rgb | null {
  if (!c) return null;
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(c.trim())?.[1];
  if (hex) {
    const h = hex.length === 3 ? [...hex].map((x) => x + x).join("") : hex;
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as Rgb;
  }
  const m = /rgba?\(\s*(\d+(?:\.\d+)?)[\s,]+(\d+(?:\.\d+)?)[\s,]+(\d+(?:\.\d+)?)/i.exec(c);
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
}
const css = (c: Rgb) => `#${c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;

export function luminance(c: string): number {
  const [r, g, b] = (rgb(c) ?? [0, 0, 0]).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  }) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export const contrast = (a: string, b: string) => {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m) as [number, number];
  return (x + 0.05) / (y + 0.05);
};
export const mix = (a: string, b: string, t: number) => {
  const x = rgb(a) ?? [0, 0, 0], y = rgb(b) ?? [0, 0, 0];
  return css(x.map((v, i) => v + (y[i]! - v) * t) as Rgb);
};
/** How strong a color is: 0 for a grey, 1 for a pure hue. */
export const strength = (c: string) => {
  const [r, g, b] = rgb(c) ?? [0, 0, 0];
  const hi = Math.max(r, g, b);
  return hi < 40 ? 0 : (hi - Math.min(r, g, b)) / hi;
};
const apart = (a: string, b: string) => {
  const x = rgb(a) ?? [0, 0, 0], y = rgb(b) ?? [0, 0, 0];
  return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]);
};

export interface LibraryColors {
  ink?: string;
  paper?: string;
  accent?: string;
  /** The scenes' grounds, in order. Only colors the brand really uses. */
  grounds?: string[];
}
export interface Theme {
  ink: string;
  paper: string;
  accent: string;
  grounds: string[];
  /** Text on a ground: white where it reads, else the brand's dark. */
  on: (bg: string) => string;
  /** The color that marks something on a ground (a tick, a tag): the accent, or the dark on the accent itself. */
  pop: (bg: string) => string;
  /** Corners, 0 (square) to 1 (round), as the brand's own buttons are. */
  round: number;
  /** Heading letter spacing, in em. */
  track: number;
}

/** A color made lighter, in its own hue, until it stands out on the dark ground. White when the brand has none. */
const lifted = (c: string | undefined, ink: string) => {
  if (!c) return "#ffffff";
  let out = c;
  for (let t = 0.1; contrast(out, ink) < 3 && t < 1; t += 0.1) out = mix(c, "#ffffff", t);
  return out;
};

/** The theme of a brand. `colors` are the ad's own picks, when the founder wants others than the ones read. Pure. */
export function themeOf(brand: { colors: Record<string, string>; palette?: string[]; round?: number; track?: number }, colors: LibraryColors = {}): Theme {
  const named = [brand.colors.fg, brand.colors.bg, brand.colors.accentFg, brand.colors.accent].filter((c): c is string => Boolean(rgb(c)));
  const darkest = [...named].sort((a, b) => luminance(a) - luminance(b))[0];
  const lightest = [...named].sort((a, b) => luminance(b) - luminance(a))[0];
  const ink = colors.ink ?? (darkest && luminance(darkest) < 0.09 ? darkest : "#121314");
  const paper = colors.paper ?? (lightest && luminance(lightest) > 0.8 ? lightest : "#f6f6f3");
  const strong = [brand.colors.accent, brand.colors.bg, ...(brand.palette ?? [])].filter((c): c is string => Boolean(rgb(c)) && strength(c!) > 0.3);
  // The accent has to stand out on the dark ground the ad opens on: a brand whose buttons are as dark as its text is marked by its next color.
  const accent = colors.accent ?? strong.find((c) => contrast(c, ink) >= 3) ?? lifted([...strong].sort((a, b) => contrast(b, ink) - contrast(a, ink))[0], ink);
  const own: string[] = [];
  for (const c of strong) if ([ink, accent, ...own].every((o) => apart(o, c) > 60)) own.push(c);
  const shades = [mix(accent, ink, 0.6), mix(accent, "#ffffff", 0.72), mix(accent, ink, 0.3), mix(accent, "#ffffff", 0.45), mix(ink, "#ffffff", 0.2)];
  const grounds = colors.grounds?.length ? colors.grounds : [...own, ...shades].slice(0, 5);
  return {
    ink,
    paper,
    accent,
    grounds,
    on: (bg) => (contrast(bg, "#ffffff") >= 3 ? "#ffffff" : ink),
    pop: (bg) => (apart(bg, accent) < 40 || contrast(bg, accent) < 1.25 ? (contrast(bg, ink) >= 3 ? ink : paper) : accent),
    round: Math.max(0, Math.min(1, brand.round ?? 0.6)),
    track: Math.max(-0.06, Math.min(0.02, brand.track ?? -0.03)),
  };
}

/** The library's headings are bold: 700 when the brand's font files reach it (or its fallback is used), else the weight its site sets. */
const files = B.fonts.heading?.files ?? [];
const reach = files.flatMap((f) => f.weight.split(/\s+/).map(Number)).filter(Number.isFinite);
export const HEAVY = !files.length ? 800 : Math.max(headingWeight, Math.min(700, Math.max(0, ...reach)));

export const theme = (colors?: LibraryColors) => themeOf({ ...B, colors: { ...C, ...B.colors } }, colors);
