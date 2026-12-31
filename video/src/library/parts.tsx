import React, { createContext, useContext } from "react";
import { Easing, Img, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { B, fonts, settle } from "../kit";
import { HEAVY, type Theme } from "./theme";

// The moves the library's ads share: things that pop in, tick, burst, get
// tapped, and headings that always fit. Every one is a function of the frame.

export const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const pop = (f: number, at = 0, damping = 10) => settle(f - at, 30, { damping, stiffness: 230, mass: 0.6 });
export const out = (f: number, a: number, b: number, from: number, to: number) => interpolate(f, [a, b], [from, to], { ...cl, easing: Easing.out(Easing.cubic) });
export const shake = (f: number, at: number, amp = 16) => (f < at || f > at + 12 ? 0 : Math.sin((f - at) * 2.4) * amp * (1 - (f - at) / 12));

const Ctx = createContext<Theme | null>(null);
export const ThemeProvider = Ctx.Provider;
export const useTheme = () => {
  const t = useContext(Ctx);
  if (!t) throw new Error("useTheme outside the ad's ThemeProvider");
  return t;
};

// ─── Text that fits ─────────────────────────────────────
// Every line of an ad is another product's words, so its size is measured,
// not picked: the largest at which it fits its box, broken where it reads.

let pen: CanvasRenderingContext2D | null = null;
const width = (text: string, size: number, weight: number, family: string, track: number) => {
  pen ??= document.createElement("canvas").getContext("2d")!;
  pen.font = `${weight} 100px ${family}`;
  return ((pen.measureText(text).width + text.length * track * 100) * size) / 100;
};
const bare = (s: string) => s.replace(/\*/g, "");

export interface Fit {
  size: number;
  lines: string[];
}
/** What a line more has to buy: two lines win over one only when the text gets this much larger. */
const LINE_COST = 0.8;
/** The size (at most `max`) at which the text reads best in w x h, and its lines, evened out so no word is left alone. A "\n" in the text is kept as a break. */
export function fit(text: string, w: number, h: number, max: number, o: { weight?: number; family?: string; track?: number; line?: number } = {}): Fit {
  const { weight = HEAVY, family = fonts.heading, track = 0, line = 1 } = o;
  const wide = (s: string, size: number) => width(bare(s), size, weight, family, track);
  const wrap = (size: number, room: number): string[] | null => {
    const lines: string[] = [];
    for (const part of text.split("\n")) {
      let cur = "";
      for (const word of part.split(/\s+/).filter(Boolean)) {
        if (wide(word, size) > room) return null;
        const next = cur ? `${cur} ${word}` : word;
        if (cur && wide(next, size) > room) {
          lines.push(cur);
          cur = word;
        } else cur = next;
      }
      if (cur) lines.push(cur);
    }
    return lines;
  };
  let best: (Fit & { worth: number }) | null = null;
  let fewest = Infinity;
  for (let size = max; size > 20; size -= 2) {
    const lines = wrap(size, w);
    if (!lines || lines.length >= fewest || lines.length * size * line > h) continue;
    fewest = lines.length;
    const worth = size * LINE_COST ** lines.length;
    if (!best || worth > best.worth) best = { size, lines, worth };
  }
  if (!best) return { size: 20, lines: [text] };
  // Even the lines out: the narrowest width that keeps their number.
  for (let room = w; room > w * 0.4; room -= 10) {
    const lines = wrap(best.size, room);
    if (!lines || lines.length > best.lines.length) break;
    best.lines = lines;
  }
  return { size: best.size, lines: best.lines };
}

/** Lines with *marked* words in a second color. A mark may run over a line break. */
const Marked: React.FC<{ lines: string[]; mark: string }> = ({ lines, mark }) => {
  let on = false;
  return (
    <>
      {lines.map((l, i) => (
        <div key={i} style={{ whiteSpace: "nowrap" }}>
          {l.split(/(\*)/).map((s, k) => {
            if (s === "*") {
              on = !on;
              return null;
            }
            return s ? <span key={k} style={on ? { color: mark } : undefined}>{s}</span> : null;
          })}
        </div>
      ))}
    </>
  );
};

/** A heading in a box, as large as fits. `*words*` take the mark color. */
export const Heading: React.FC<{ text: string; w: number; h: number; max: number; color: string; mark?: string; line?: number; align?: "center" | "left"; weight?: number; family?: string; style?: React.CSSProperties }> = ({ text, w, h, max, color, mark, line = 1.02, align = "center", weight = HEAVY, family = fonts.heading, style }) => {
  const t = useTheme();
  const f = fit(text, w, h, max, { weight, family, track: t.track, line });
  return (
    <div style={{ width: w, height: h, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: align === "center" ? "center" : "flex-start", color, font: `${weight} ${f.size}px/${line} ${family}`, letterSpacing: `${t.track}em`, ...style }}>
      <Marked lines={f.lines} mark={mark ?? color} />
    </div>
  );
};

// ─── Moves ──────────────────────────────────────────────

export const Pop: React.FC<{ at?: number; damping?: number; from?: number; rot?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ at = 0, damping, from = 0, rot = 0, style, children }) => {
  const f = useCurrentFrame();
  const p = pop(f, at, damping);
  return <div style={{ ...style, opacity: f < at ? 0 : 1, transform: `scale(${from + (1 - from) * p}) rotate(${rot * (1 - p)}deg)` }}>{children}</div>;
};

export const Check: React.FC<{ size: number; at?: number; bg: string; fg: string }> = ({ size, at = 0, bg, fg }) => {
  const f = useCurrentFrame();
  return (
    <Pop at={at} style={{ width: size, height: size, flexShrink: 0 }}>
      <svg viewBox="0 0 24 24" width={size} height={size}>
        <circle cx={12} cy={12} r={12} fill={bg} />
        <path d="M6.6 12.4 10.4 16.2 17.6 8.4" fill="none" stroke={fg} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={out(f, at + 1, at + 7, 1, 0)} />
      </svg>
    </Pop>
  );
};

/** Pieces flying out of a point, the same every render, in the brand's colors. */
export const Burst: React.FC<{ at: number; x: number; y: number; n?: number; seed: string; spread?: number; colors?: string[]; size?: number; life?: number }> = ({ at, x, y, n = 26, seed, spread = 620, colors, size = 24, life = 28 }) => {
  const t = useTheme();
  const f = useCurrentFrame() - at;
  if (f < 0 || f > life) return null;
  const cs = colors ?? [t.accent, "#ffffff", ...t.grounds.slice(0, 3)];
  const k = f / life, e = 1 - Math.pow(1 - k, 3);
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + random(`${seed}a${i}`) * 0.5;
        const d = spread * (0.4 + 0.6 * random(`${seed}d${i}`)) * e;
        const s = size * (0.5 + random(`${seed}s${i}`));
        return (
          <div key={i} style={{ position: "absolute", left: x - s / 2, top: y - s / 2, width: s, height: i % 3 === 0 ? s : s * 0.5, borderRadius: i % 3 === 0 ? 99 : 4, background: cs[i % cs.length],
            transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d + 340 * k * k}px) rotate(${random(`${seed}r${i}`) * 720 * k}deg) scale(${1 - k * k})` }} />
        );
      })}
    </>
  );
};

export const Ring: React.FC<{ at: number; x: number; y: number; color: string; size?: number }> = ({ at, x, y, color, size = 900 }) => {
  const f = useCurrentFrame() - at;
  if (f < 0 || f > 16) return null;
  const r = out(f, 0, 16, 60, size);
  return <div style={{ position: "absolute", left: x - r / 2, top: y - r / 2, width: r, height: r, borderRadius: 9999, border: `${interpolate(f, [0, 16], [34, 0])}px solid ${color}` }} />;
};

/** A fingertip that comes in, presses at `at`, and leaves. */
export const Tap: React.FC<{ at: number; x: number; y: number }> = ({ at, x, y }) => {
  const f = useCurrentFrame();
  if (f < at - 12 || f > at + 12) return null;
  const inn = out(f, at - 12, at - 1, 1, 0), gone = interpolate(f, [at + 5, at + 12], [0, 1], cl);
  const press = f >= at && f < at + 4 ? 0.8 : 1;
  return (
    <div style={{ position: "absolute", left: x - 48 + inn * 200, top: y - 48 + inn * 260 + gone * 160, width: 96, height: 96, borderRadius: 99, background: "rgba(13,14,12,0.34)", border: "7px solid #fff", boxShadow: "0 12px 30px rgba(0,0,0,0.35)", transform: `scale(${press})`, opacity: 1 - gone }} />
  );
};

/** A label stuck on the scene, a little turned. */
export const Sticker: React.FC<{ text: string; at: number; x: number; y: number; w: number; h: number; bg: string; turn?: number; max?: number }> = ({ text, at, x, y, w, h, bg, turn = -4, max = 104 }) => {
  const t = useTheme();
  const f = fit(text, w - h * 0.5, h * 0.8, max, { track: t.track });
  const wide = Math.max(...f.lines.map((l) => width(l, f.size, HEAVY, fonts.heading, t.track))) + h * 0.62;
  return (
    <Pop at={at} from={0.3} rot={-16} style={{ position: "absolute", left: x + (w - wide) / 2, top: y, width: wide, height: h }}>
      <div style={{ width: "100%", height: "100%", background: bg, color: t.on(bg), borderRadius: (h / 2) * t.round, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", whiteSpace: "nowrap", font: `${HEAVY} ${f.size}px/1 ${fonts.heading}`, letterSpacing: `${t.track}em`, transform: `rotate(${turn}deg)`, boxShadow: "0 22px 50px rgba(0,0,0,0.34)" }}>
        {f.lines.map((l) => <div key={l}>{l}</div>)}
      </div>
    </Pop>
  );
};

// ─── The product's mark, and small pictures ─────────────

/** The product's square mark (its app icon or touch icon), else its first letter on the accent. */
export const Mark: React.FC<{ size: number; name: string }> = ({ size, name }) => {
  const t = useTheme();
  return B.mark ? (
    <Img src={staticFile(B.mark)} style={{ width: size, height: size, borderRadius: size * 0.225, display: "block", objectFit: "cover" }} />
  ) : (
    <div style={{ width: size, height: size, borderRadius: size * 0.225, background: t.accent, color: t.on(t.accent), display: "flex", alignItems: "center", justifyContent: "center", font: `${HEAVY} ${size * 0.6}px/1 ${fonts.heading}` }}>{name.slice(0, 1).toUpperCase()}</div>
  );
};

const line = "line", solid = "solid";
/** Pictures an ad names by word. Anything else is a file in public/ (a png or an svg the founder has the right to use). */
export const ICONS: Record<string, [typeof line | typeof solid, string]> = {
  page: [line, "M3 4h18v16H3zM3 8.5h18M6.5 12.5h6M6.5 16h4M16 12.5h1.5v3.5H16z"],
  search: [line, "M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM20.5 20.5l-5.2-5.2"],
  mail: [line, "M3 6h18v12H3zM3.5 6.5 12 13l8.5-6.5"],
  list: [line, "M4 4h16v16H4zM8 9h8M8 12.5h8M8 16h5"],
  chart: [solid, "M4 20h4V10H4zm6 0h4V4h-4zm6 0h4v-7h-4z"],
  send: [solid, "M2 21l21-9L2 3v7l15 2-15 2z"],
  bolt: [solid, "M13 2 4 14h7l-1 8 10-13h-7z"],
  star: [solid, "M12 2.6l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17.2l-5.9 3.2 1.3-6.5L2.500 9.400l6.600-.8z"],
  heart: [solid, "M12 21S3 15.300 3 9.200A4.700 4.700 0 0 1 12 7a4.700 4.700 0 0 1 9 2.200C21 15.300 12 21 12 21z"],
  clock: [line, "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7.500V12l3.200 2"],
  chat: [line, "M4 5h16v11H11l-4.500 4v-4H4z"],
  book: [line, "M12 6.500C10 5 7 4.500 3 4.500v14c4 0 7 .5 9 2 2-1.500 5-2 9-2v-14c-4 0-7 .5-9 2zM12 6.500v14"],
  puzzle: [line, "M9 5a2.200 2.200 0 0 1 4.400 0H19v5.300a2.200 2.200 0 0 0 0 4.400V20H4V14.700a2.200 2.200 0 0 0 0-4.400V5z"],
  lock: [line, "M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3"],
  bell: [line, "M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 1.500h-15zM10 21h4"],
  card: [line, "M3 6h18v12H3zM3 10h18M6.500 14.500h4"],
  camera: [line, "M4 7.500h3.500L9 5h6l1.500 2.500H20V19H4zM12 10a3.200 3.200 0 1 0 0 6.400 3.200 3.200 0 0 0 0-6.400Z"],
  map: [line, "M9 5 3.500 7v12.500L9 17.500l6 2 5.500-2V5L15 7zM9 5v12.500M15 7v12.500"],
  user: [line, "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM4.500 20.500c.8-4 3.700-6 7.500-6s6.700 2 7.500 6"],
  shield: [line, "M12 3l8 3v6c0 4.500-3.300 7.500-8 9-4.700-1.500-8-4.500-8-9V6zM8.500 12l2.500 2.500 4.500-5"],
  gift: [line, "M4 9h16v4H4zM5.500 13h13v7.500h-13zM12 9v11.500M12 9C9 9 7.500 7.500 8 5.800 8.600 4 11.500 4.500 12 9c.5-4.500 3.400-5 4-3.200.5 1.700-1 3.200-4 3.200z"],
  offline: [line, "M7 18.500a4.500 4.500 0 0 1-.5-9 6 6 0 0 1 11.500 1.300 3.900 3.900 0 0 1-.500 7.700zM4 4l16 16"],
  play: [solid, "M7 4.500v15l13-7.500z"],
  sums: [line, "M7.500 4v7M4 7.500h7M14 7.500h6M5 14.500l5 5M10 14.500l-5 5M14 15.500h6M14 18.700h6"],
  flask: [line, "M9 3h6M10 3v6.500L4.800 18.300A1.800 1.800 0 0 0 6.400 21h11.200a1.800 1.800 0 0 0 1.600-2.700L14 9.500V3M7.500 15h9"],
  code: [line, "M8.500 7 3.500 12l5 5M15.500 7l5 5-5 5"],
};
export const Icon: React.FC<{ name: string; size: number; color?: string }> = ({ name, size, color }) => {
  const known = ICONS[name];
  if (!known) return <Img src={staticFile(name)} style={{ width: size, height: size, objectFit: "contain", flexShrink: 0 }} />;
  const [kind, d] = known;
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} style={{ color, flexShrink: 0 }} fill={kind === solid ? "currentColor" : "none"} stroke={kind === solid ? "none" : "currentColor"} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
};

export const Dots: React.FC<{ s: number }> = ({ s }) => (
  <div style={{ display: "flex", gap: s * 0.6 }}>{["#ff5f57", "#febc2e", "#28c840"].map((c) => <div key={c} style={{ width: s, height: s, borderRadius: 99, background: c }} />)}</div>
);

/** A phone around its children. */
export const Phone: React.FC<{ w: number; ratio?: number; children: React.ReactNode }> = ({ w, ratio = 2.17, children }) => {
  const rim = w * 0.035;
  return (
    <div style={{ width: w, height: (w - 2 * rim) * ratio + 2 * rim, borderRadius: w * 0.16, background: "#0c0d0e", padding: rim, boxShadow: "0 34px 80px rgba(0,0,0,0.42)", outline: `${w * 0.008}px solid #55564f` }}>
      <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: w * 0.128, overflow: "hidden", background: "#fff" }}>{children}</div>
    </div>
  );
};

/** A browser window around its children. */
export const Browser: React.FC<{ w: number; h: number; url: string; children: React.ReactNode }> = ({ w, h, url, children }) => {
  const bar = 92;
  return (
    <div style={{ width: w, height: h, borderRadius: 34, overflow: "hidden", background: "#fff", boxShadow: "0 40px 90px rgba(0,0,0,0.42)", display: "flex", flexDirection: "column" }}>
      <div style={{ height: bar, flexShrink: 0, background: "#e6e7e2", display: "flex", alignItems: "center", gap: 28, padding: "0 32px" }}>
        <Dots s={24} />
        <div style={{ flex: 1, height: 58, borderRadius: 99, background: "#fff", color: "#17181a", display: "flex", alignItems: "center", justifyContent: "center", font: `600 36px/1 ${fonts.body}`, letterSpacing: "-0.02em" }}>{url}</div>
      </div>
      <div style={{ position: "relative", flex: 1, overflow: "hidden" }}>{children}</div>
    </div>
  );
};
