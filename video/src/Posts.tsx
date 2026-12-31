import React from "react";
import { AbsoluteFill, Freeze, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { SpecProvider } from "./Clip";
import { PictureOf } from "./library/ThenWhat";
import { Heading, Icon, ThemeProvider } from "./library/parts";
import type { Picture } from "./library/plan";
import { theme } from "./library/theme";
import { Static } from "./Static";
import { B, C, FPS, FontsReady, Logo, STAGE, fonts, headingWeight, sec } from "./kit";
import { scenes } from "./scenes";

// The week's social posts (skills/shipfound/routines/posts.md), 9:16. A post
// is a list of frames; each frame is one slide of a photo post and one beat
// of the same post as a video (TikTok on the web, Reels and Shorts take
// video). posts.mjs renders each frame as a PNG and the whole post as an MP4:
//   npx remotion still Post out/p.png --props=public/post.json --frame=<f>
//   npx remotion render Post out/p.mp4 --props=public/post.json
//
// The kinds, from the formats in the routine (no stock, founder, Nov 17):
// - title:       the hook on a plain slide
// - screen:      the product's own screen, the kit's card (a scene of src/scenes)
// - notes:       an iPhone Notes page, a lowercase title and a checklist
// - inbox:       an iPhone Mail inbox, the product's real email on top
// - chat:        a phone chat with the product answering, ending on a link card
// - versus:      "the usual way" against the product, a table of real differences
// - tier:        an S to D tier list
// - beforeafter: a page, headline or number before and after a change
// - lockscreen:  an iPhone lock screen, the product's notification on top
// - calendar:    an iPhone calendar day, the product's block marked
// - guess:       two versions, A and B; with `winner`, the reveal
// - xpost:       the founder's own X post as a card
// - answer:      an AI assistant's answer, the names it gives marked
// - sheet:       a spreadsheet, one row marked
// - walloftext:  a long take, dense text over the product's screen, made to loop
// - impossible:  "🤷: <claim> is impossible", the proof on the screens after it
// - game:        the product's screen playing, the stakes in quotes on top
// - countdown:   a big timer running out over the product's screen, pt. 1, pt. 2
// - list:        a numbered carousel page, series and page n of total on top
// - swipe:       a one-page swipe file, groups of short numbered lines
// - tip:         one useful thing, big, on its own slide
// - shot:        the app being used, one of its own screenshots in a phone
// - search:      the app's icon and its name typed into the App Store's search
//
// Each post is set in one look (LOOKS below): dark, paper, brand or swiss.

export const W = 1080;
export const H = 1920;
/** TikTok and Reels draw their tabs, caption and buttons over the top and bottom 12%. */
const SAFE = H * 0.12;
const BEAT = 2.5;
const SYS = '-apple-system, "SF Pro Text", "Helvetica Neue", Arial, sans-serif';
const SERIF = '"Playfair Display", "Libre Baskerville", "Iowan Old Style", Georgia, serif';
const MONO = '"JetBrains Mono", "SF Mono", Menlo, monospace';

// ─── Looks ─────────────────────────────────────────────
// The palette and type a whole post is set in, so a week's six never look
// alike (founder, Dec 21: "the posts repeat"). social_set gives each slot a
// look, no two the same in a week; the phone-app frames (Notes, Mail, the
// lock screen) keep the app's own look inside the phone.
export const LOOKS = ["dark", "paper", "brand", "swiss"] as const;
export type LookId = (typeof LOOKS)[number];

export interface Look {
  bg: string;
  ink: string;
  sub: string;
  /** A card on the background, and its text. */
  card: string;
  cardInk: string;
  line: string;
  /** The highlight: a word, a number, the product's row. */
  accent: string;
  accentInk: string;
  heading: string;
  weight: number;
  /** Letter spacing of headings, in em. */
  tracking: number;
  /** The second line of a two-line title in italics, the editorial way. */
  italicSecond: boolean;
  /** The text box over a screen, the way TikTok draws it. */
  box: { bg: string; ink: string };
}

/** A colour as 0-1 channels, from "#rrggbb" or "rgb(r, g, b)"; null when unreadable. */
const rgbOf = (c: string): [number, number, number] | null => {
  const hex = c.trim().match(/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i);
  if (hex) return [hex[1], hex[2], hex[3]].map((x) => parseInt(x!, 16) / 255) as [number, number, number];
  const fn = c.match(/rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/i);
  return fn ? ([fn[1], fn[2], fn[3]].map((x) => Number(x) / 255) as [number, number, number]) : null;
};
const lum = (c: string) => {
  const v = rgbOf(c);
  if (!v) return 0;
  const [r, g, b] = v.map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
/** How coloured a colour is, 0 (grey) to 1. */
const chroma = (c: string) => {
  const v = rgbOf(c);
  return v ? Math.max(...v) - Math.min(...v) : 0;
};
// The brand look is a full page of the brand's colour. A brand whose accent is
// a grey, black or white (no colour of its own) gets a strong cobalt instead,
// in its own fonts, so this look never repeats the dark or the white one.
const BRAND_BG = chroma(C.accent) >= 0.18 ? C.accent : "#2f5bff";
const onBrand = lum(BRAND_BG) > 0.4 ? "#111111" : "#ffffff";

export const LOOK: Record<LookId, Look> = {
  dark: { bg: "#0d0d0d", ink: "#ffffff", sub: "#b8b8b4", card: "#ffffff", cardInk: "#000000", line: "#e5e5ea", accent: C.accent, accentInk: C.accentFg, heading: fonts.heading, weight: headingWeight, tracking: 0, italicSecond: false, box: { bg: "#ffffff", ink: "#000000" } },
  paper: { bg: "#f5eee3", ink: "#141414", sub: "#5c564c", card: "#fffaf2", cardInk: "#141414", line: "#e2d8c6", accent: "#e0581f", accentInk: "#ffffff", heading: SERIF, weight: 600, tracking: -0.01, italicSecond: true, box: { bg: "#141414", ink: "#f5eee3" } },
  brand: { bg: BRAND_BG, ink: onBrand, sub: onBrand === "#ffffff" ? "rgba(255,255,255,0.78)" : "rgba(0,0,0,0.68)", card: "#ffffff", cardInk: "#111111", line: "rgba(0,0,0,0.08)", accent: onBrand === "#ffffff" ? "#111111" : "#ffffff", accentInk: onBrand === "#ffffff" ? "#ffffff" : "#111111", heading: fonts.heading, weight: Math.max(headingWeight, 700), tracking: -0.02, italicSecond: false, box: { bg: "#ffffff", ink: "#111111" } },
  swiss: { bg: "#ffffff", ink: "#0a0a0a", sub: "#6b6b6b", card: "#f3f3f1", cardInk: "#0a0a0a", line: "#e4e4e0", accent: "#0a0a0a", accentInk: "#ffffff", heading: '"Inter", "Helvetica Neue", Arial, sans-serif', weight: 800, tracking: -0.045, italicSecond: false, box: { bg: "#0a0a0a", ink: "#ffffff" } },
};

const LookContext = React.createContext<Look>(LOOK.dark);
const TopicContext = React.createContext<string | undefined>(undefined);
const useLook = () => React.useContext(LookContext);
const head = (l: Look, size: number): React.CSSProperties => ({ fontFamily: l.heading, fontWeight: l.weight, fontSize: size, letterSpacing: `${l.tracking}em`, lineHeight: 1.08 });

export type Tier = "S" | "A" | "B" | "C" | "D";
/** Text on a card; `us` marks the product's own (its logo, a highlight). */
export type Item = string | { text: string; us?: boolean };

export type Frame =
  /** `picture`: the reader's moment drawn under the hook, the ad library's own pictures. */
  | { kind: "title"; text: string; sub?: string; theme?: "dark" | "light"; picture?: Picture; seconds?: number }
  | { kind: "screen"; scene: string; at: number; text: string; line: string; seconds?: number }
  | { kind: "notes"; title: string; date?: string; items: { text: string; done?: boolean }[]; seconds?: number }
  | { kind: "inbox"; from: string; subject: string; preview: string; time?: string; text?: string; seconds?: number }
  | { kind: "chat"; name: string; text?: string; messages: ({ from: "me" | "them"; text: string } | { card: { title: string; domain: string } })[]; seconds?: number }
  | { kind: "versus"; headline: string; left: string; right: string; rows: [string, string][]; seconds?: number }
  | { kind: "tier"; title: string; rows: { tier: Tier; items: Item[] }[]; seconds?: number }
  | { kind: "beforeafter"; headline?: string; before: { text: string; sub?: string; label?: string }; after: { text: string; sub?: string; label?: string }; result?: string; seconds?: number }
  | { kind: "lockscreen"; time?: string; date?: string; text?: string; notifications: { app: string; title: string; body: string; when?: string; us?: boolean }[]; seconds?: number }
  | { kind: "calendar"; day: string; date: string; month?: string; text?: string; events: { start: string; end: string; title: string; us?: boolean; crossed?: boolean }[]; seconds?: number }
  | { kind: "guess"; question: string; a: string; b: string; label?: string; winner?: "a" | "b"; result?: string; seconds?: number }
  | { kind: "xpost"; name: string; handle: string; post: string; time?: string; stats?: { replies?: string; reposts?: string; likes?: string; views?: string }; avatar?: "logo" | "initial"; text?: string; seconds?: number }
  | { kind: "answer"; engine?: string; question: string; answer: string; names?: string[]; us?: string; text?: string; seconds?: number }
  | { kind: "sheet"; title: string; columns: string[]; rows: string[][]; mark?: number; text?: string; seconds?: number }
  /** `title` is the hook, the bold first line; `take` the rest, 80 to 150 words; `scene` the product's screen behind it. */
  | { kind: "walloftext"; title: string; take: string; scene?: string; at?: number; seconds?: number }
  /** Rendered "🤷: <claim> is impossible". */
  | { kind: "impossible"; claim: string; sub?: string; seconds?: number }
  | { kind: "game"; stakes: string; scene: string; at?: number; seconds?: number }
  /** The timer runs from the frame's seconds to zero; `part` is the series' number. */
  | { kind: "countdown"; text: string; part?: number; scene: string; at?: number; seconds?: number }
  /** A numbered carousel page: a small series label, page n of total, a two-line title, a line under it, then numbered rows (each up to 2 lines); *word* marks the accent. */
  | { kind: "list"; series: string; page?: number; pages?: number; title: string; sub?: string; rows: string[]; seconds?: number }
  /** A one-page swipe file: a title, a line under it, then groups of short numbered lines; [slot] is set lighter. */
  | { kind: "swipe"; label?: string; title: string; sub?: string; groups: { name: string; note?: string; lines: string[] }[]; seconds?: number }
  /** One useful thing; `icon` a picture of the ad library by name, or public/<file>; `n` counts them through the post, `best` marks the one kept for last. */
  | { kind: "tip"; n?: number; text: string; line?: string; icon?: string; best?: boolean; seconds?: number }
  /** public/<image>: the app's own screenshot. */
  | { kind: "shot"; image: string; text: string; seconds?: number }
  /** The last slide of an app's post: people type the name, so it is what they see. */
  | { kind: "search"; app: string; line?: string; seconds?: number };

/** An app's seven slides, in order (routines/posts.md). posts.mjs checks the same. */
export const USEFUL: Frame["kind"][] = ["title", "tip", "tip", "shot", "tip", "tip", "search"];

export interface PostSpec {
  n: number;
  format: string;
  /** The look the whole post is set in; social_set gives each slot one. Left out: dark. */
  look?: LookId;
  /** The situation in a few words, kept on top of every tip: someone who lands on slide 3 still knows what it is about. */
  topic?: string;
  caption: string;
  frames: Frame[];
}

const SECONDS: Partial<Record<Frame["kind"], number>> = { list: 5, swipe: 7, tip: 3, shot: 3, search: 3, notes: 4, chat: 4, versus: 4, tier: 5, beforeafter: 4, lockscreen: 3.5, calendar: 4, guess: 3.5, xpost: 3.5, answer: 5, sheet: 4, walloftext: 7, impossible: 3, game: 8, countdown: 10 };
const words = (s: string) => s.split(/\s+/).filter(Boolean).length;
/** Slides of words stay as long as they take to read. posts.mjs counts the same. */
const readFor = (f: Frame) => (f.kind === "tip" ? Math.max(3, 1 + words(`${f.text} ${f.line ?? ""}`) / 3.5) : f.kind === "title" && f.picture ? Math.max(3, 1 + words(`${f.text} ${f.sub ?? ""}`) / 3.5) : null);
export const secondsOf = (f: Frame) => f.seconds ?? readFor(f) ?? SECONDS[f.kind] ?? BEAT;
export const postFrames = (p: PostSpec) => p.frames.reduce((n, f) => n + sec(secondsOf(f)), 0);
/** The frame a still of frame i is taken at: its middle, once its text has landed. */
export const stillAt = (p: PostSpec, i: number) => p.frames.slice(0, i).reduce((n, f) => n + sec(secondsOf(f)), 0) + Math.floor(sec(secondsOf(p.frames[i]!)) * 0.75);

/** The checks a post must pass before it renders: a hook is short enough to read before the swipe. */
export function checkPost(p: PostSpec): string[] {
  const out: string[] = [];
  if (!p.frames.length) out.push(`post ${p.n}: no frames`);
  if (p.frames.length > 10) out.push(`post ${p.n}: ${p.frames.length} frames; 10 at most`);
  const first = p.frames[0];
  const hook = first ? ("text" in first && first.text) || ("title" in first && first.title) || ("headline" in first && first.headline) || ("question" in first && first.question) || ("claim" in first && `🤷: ${first.claim} is impossible`) || ("stakes" in first && first.stakes) || "" : "";
  if (words(String(hook)) > 12) out.push(`post ${p.n}: the hook "${hook}" is over 12 words`);
  if (p.format === "useful" && p.frames.map((f) => f.kind).join() !== USEFUL.join()) out.push(`post ${p.n}: seven slides are ${USEFUL.join(", ")}, in that order`);
  for (const [i, f] of p.frames.entries()) {
    if (f.kind === "tip" && (words(f.text) > 8 || words(f.line ?? "") > 8)) out.push(`post ${p.n} frame ${i + 1}: a tip and its line have 8 words each at most`);
    if (f.kind === "shot" && words(f.text) > 8) out.push(`post ${p.n} frame ${i + 1}: the line over the screen has 8 words at most`);
    if ("scene" in f && f.scene && !scenes[f.scene]) out.push(`post ${p.n} frame ${i + 1}: scene "${f.scene}" is not registered in src/scenes/index.ts`);
    if (f.kind === "list" && (f.rows.length < 3 || f.rows.length > 8)) out.push(`post ${p.n} frame ${i + 1}: a list page has 3 to 8 rows`);
    if (f.kind === "swipe" && f.groups.reduce((n, g) => n + g.lines.length, 0) > 16) out.push(`post ${p.n} frame ${i + 1}: a swipe page has 16 lines at most, to stay readable on a phone`);
    if ("look" in p && p.look && !(LOOKS as readonly string[]).includes(p.look)) out.push(`post ${p.n}: look "${p.look}" is not one of ${LOOKS.join(", ")}`);
    if (f.kind === "walloftext" && words(f.take) < 60) out.push(`post ${p.n} frame ${i + 1}: the take is ${words(f.take)} words; 80 or more, so it cannot be read before the loop`);
  }
  if (postFrames(p) > sec(60)) out.push(`post ${p.n}: over 60 seconds`);
  return out;
}

/** The slideshow's text: black on a white box, centred, the way TikTok's own text tool draws it. */
const BoxText: React.FC<{ text: string; size?: number }> = ({ text, size = 64 }) => {
  const l = useLook();
  return (
    <div style={{ textAlign: "center", lineHeight: 1.32, maxWidth: W * 0.84 }}>
      {text.split("\n").map((line, i) => (
        <div key={i}>
          <span style={{ background: l.box.bg, color: l.box.ink, fontFamily: SYS, fontWeight: 700, fontSize: size, padding: "4px 18px", borderRadius: 10, boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>{line}</span>
        </div>
      ))}
    </div>
  );
};

/** The logo fitted inside a box, whatever its shape: a wide wordmark is never cut by a round avatar. */
const LogoFit: React.FC<{ w: number; h: number }> = ({ w, h }) => {
  const ratio = B.logo ? B.logo.width / B.logo.height : 1;
  return <Logo height={Math.min(h, w / ratio)} />;
};

/** The space a caption takes above the phone screen: the top safe zone and two lines of text. */
const CAPTION_BAND = SAFE + 230;

/** An iPhone screen, edge to edge: the status bar, then the app. With a caption, the screen starts below it. */
const Phone: React.FC<{ bg?: string; children: React.ReactNode; caption?: string }> = ({ bg = "#fff", children, caption }) => (
  <AbsoluteFill style={{ backgroundColor: caption ? useLook().bg : bg, fontFamily: SYS, color: "#000" }}>
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, top: caption ? CAPTION_BAND : 0, background: bg, borderRadius: caption ? "56px 56px 0 0" : 0, overflow: "hidden", display: "flex", flexDirection: "column" }}>
      <div style={{ height: 130, flexShrink: 0, display: "flex", alignItems: "flex-end", justifyContent: "space-between", padding: "0 70px 18px", fontSize: 40, fontWeight: 600 }}>
        <span>9:41</span>
        <span style={{ letterSpacing: 4 }}>▮▮▮ ◔ ▭</span>
      </div>
      <div style={{ position: "relative", flex: 1 }}>{children}</div>
    </div>
    {caption ? (
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", top: SAFE, height: CAPTION_BAND - SAFE }}>
        <BoxText text={caption} size={54} />
      </AbsoluteFill>
    ) : null}
  </AbsoluteFill>
);

const Notes: React.FC<{ f: Extract<Frame, { kind: "notes" }> }> = ({ f }) => {
  const frame = useCurrentFrame();
  const shown = Math.min(f.items.length, Math.floor(frame / sec(0.35)) + 1);
  return (
    <Phone bg="#fbfbf8">
      <div style={{ padding: "10px 60px", color: "#e3a21a", fontSize: 44 }}>‹ Notes</div>
      <div style={{ padding: "20px 70px" }}>
        <div style={{ textAlign: "center", color: "#8e8e93", fontSize: 30, marginBottom: 30 }}>{f.date ?? ""}</div>
        <div style={{ fontSize: 66, fontWeight: 700, lineHeight: 1.15, marginBottom: 46 }}>{f.title}</div>
        {f.items.slice(0, shown).map((it, i) => (
          <div key={i} style={{ display: "flex", gap: 28, alignItems: "flex-start", marginBottom: 34 }}>
            <div style={{ flexShrink: 0, width: 48, height: 48, borderRadius: 24, marginTop: 4, border: it.done ? "none" : "3px solid #c7c7cc", background: it.done ? "#e3a21a" : "transparent", color: "#fff", fontSize: 32, display: "flex", alignItems: "center", justifyContent: "center" }}>{it.done ? "✓" : ""}</div>
            <div style={{ fontSize: 44, lineHeight: 1.3, color: it.done ? "#8e8e93" : "#000" }}>{it.text}</div>
          </div>
        ))}
      </div>
    </Phone>
  );
};

const INBOX_ROWS = [
  { from: "Calendar", subject: "Standup moved to 10:15 tomorrow", time: "Yesterday", dot: "#34c759" },
  { from: "Mom", subject: "Did you eat something besides coffee?", time: "Yesterday", dot: "#30b0c7" },
  { from: "Receipts", subject: "Your monthly hosting invoice is ready", time: "Monday", dot: "#ff9500" },
];

const Inbox: React.FC<{ f: Extract<Frame, { kind: "inbox" }> }> = ({ f }) => (
  <Phone caption={f.text}>
    <div style={{ padding: "0 60px", display: "flex", justifyContent: "space-between", color: "#007aff", fontSize: 42 }}>
      <span>‹ Mailboxes</span>
      <span>Edit</span>
    </div>
    <div style={{ padding: "16px 60px 20px", fontSize: 84, fontWeight: 800 }}>Inbox</div>
    <div style={{ margin: "0 60px 26px", background: "#eeeef0", borderRadius: 22, padding: "16px 26px", color: "#8e8e93", fontSize: 38 }}>Search</div>
    <div style={{ background: "#f2f6ff", padding: "30px 60px", display: "flex", gap: 26, borderBottom: "1px solid #e5e5ea" }}>
      <div style={{ width: 18, height: 18, borderRadius: 9, background: "#007aff", marginTop: 26, flexShrink: 0 }} />
      <div style={{ width: 84, height: 84, borderRadius: 42, background: "#111", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
        <LogoFit w={58} h={40} />
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 40 }}>
          <b>{f.from}</b>
          <span style={{ color: "#8e8e93", fontSize: 34 }}>{f.time ?? "9:41 AM"}</span>
        </div>
        <div style={{ fontSize: 40, fontWeight: 600, marginTop: 6 }}>{f.subject}</div>
        <div style={{ fontSize: 36, color: "#6e6e73", marginTop: 8, lineHeight: 1.3 }}>{f.preview}</div>
      </div>
    </div>
    {INBOX_ROWS.map((r) => (
      <div key={r.from} style={{ padding: "28px 60px 28px 104px", display: "flex", gap: 26, borderBottom: "1px solid #e5e5ea" }}>
        <div style={{ width: 84, height: 84, borderRadius: 42, background: r.dot, color: "#fff", fontSize: 40, fontWeight: 700, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>{r.from[0]}</div>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 40 }}>
            <b>{r.from}</b>
            <span style={{ color: "#8e8e93", fontSize: 34 }}>{r.time}</span>
          </div>
          <div style={{ fontSize: 36, color: "#6e6e73", marginTop: 6 }}>{r.subject}</div>
        </div>
      </div>
    ))}
  </Phone>
);

const Chat: React.FC<{ f: Extract<Frame, { kind: "chat" }> }> = ({ f }) => {
  const frame = useCurrentFrame();
  const shown = Math.min(f.messages.length, Math.floor(frame / sec(0.5)) + 1);
  return (
    <Phone caption={f.text}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, paddingBottom: 20, borderBottom: "1px solid #e5e5ea" }}>
        <div style={{ width: 96, height: 96, borderRadius: 48, background: "#111", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
          <LogoFit w={66} h={46} />
        </div>
        <div style={{ fontSize: 34 }}>{f.name} ›</div>
      </div>
      <div style={{ padding: "40px 44px 0", display: "flex", flexDirection: "column", gap: 18 }}>
        {f.messages.slice(0, shown).map((m, i) =>
          "card" in m ? (
            <div key={i} style={{ alignSelf: "flex-start", width: "68%", borderRadius: 34, overflow: "hidden", background: "#e9e9eb" }}>
              <div style={{ height: 220, background: "#111", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <LogoFit w={420} h={90} />
              </div>
              <div style={{ padding: "18px 28px" }}>
                <div style={{ fontSize: 36, fontWeight: 600 }}>{m.card.title}</div>
                <div style={{ fontSize: 30, color: "#6e6e73" }}>{m.card.domain}</div>
              </div>
            </div>
          ) : (
            <div key={i} style={{ alignSelf: m.from === "me" ? "flex-end" : "flex-start", maxWidth: "76%", background: m.from === "me" ? "#0a84ff" : "#e9e9eb", color: m.from === "me" ? "#fff" : "#000", fontSize: 40, lineHeight: 1.3, padding: "20px 30px", borderRadius: 40 }}>
              {m.text}
            </div>
          )
        )}
      </div>
    </Phone>
  );
};

const Versus: React.FC<{ f: Extract<Frame, { kind: "versus" }> }> = ({ f }) => {
  const frame = useCurrentFrame();
  const shown = Math.min(f.rows.length, Math.floor(frame / sec(0.4)) + 1);
  const l = useLook();
  return (
    <AbsoluteFill style={{ backgroundColor: l.bg, padding: `${SAFE}px 56px`, fontFamily: SYS, color: l.ink, justifyContent: "center" }}>
      <div style={{ ...head(l, 76), textAlign: "center", marginBottom: 56 }}>{f.headline}</div>
      <div style={{ background: l.card, color: l.cardInk, borderRadius: 28, overflow: "hidden", border: l.bg === l.card ? `2px solid ${l.line}` : "none" }}>
        <div style={{ display: "flex", fontSize: 36, fontWeight: 700, background: "#f2f2f7" }}>
          <div style={{ flex: 1, padding: "26px 30px", color: "#6e6e73" }}>{f.left}</div>
          <div style={{ flex: 1, padding: "26px 30px", display: "flex", alignItems: "center", gap: 16, borderLeft: "1px solid #e5e5ea" }}>
            <Logo height={36} />
            {f.right}
          </div>
        </div>
        {/* Every row takes its place from the start (unshown ones invisible), so the centred table never moves. */}
        {f.rows.map(([l, r], i) => (
          <div key={i} style={{ display: "flex", fontSize: 38, lineHeight: 1.3, borderTop: "1px solid #e5e5ea", opacity: i < shown ? 1 : 0 }}>
            <div style={{ flex: 1, padding: "24px 30px", color: "#6e6e73" }}>✕ {l}</div>
            <div style={{ flex: 1, padding: "24px 30px", fontWeight: 600, borderLeft: "1px solid #e5e5ea" }}>✓ {r}</div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ─── Frames built from plain shapes (no stock) ─────────

const itemText = (it: Item) => (typeof it === "string" ? it : it.text);
const itemUs = (it: Item) => typeof it !== "string" && !!it.us;
/** How many of n parts are in view, one every `every` seconds from the first frame. */
const reveal = (frame: number, n: number, every: number) => Math.min(n, Math.floor(frame / sec(every)) + 1);

/** The hook alone on a plain slide, the way a slideshow's first and last slides read. */
const Title: React.FC<{ f: Extract<Frame, { kind: "title" }> }> = ({ f }) => {
  const look = useLook();
  // An explicit theme on the frame still wins: light is the paper, dark the dark look.
  const l = f.theme === "light" ? LOOK.paper : f.theme === "dark" ? LOOK.dark : look;
  const [first, ...rest] = f.text.split("\n");
  if (f.picture)
    return (
      <AbsoluteFill style={{ backgroundColor: l.bg, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 80, top: SAFE + 10 }}><Heading text={f.text} w={W - 160} h={f.sub ? 290 : 390} max={120} color={l.ink} line={1.04} /></div>
        {f.sub ? <div style={{ position: "absolute", left: 80, width: W - 160, top: SAFE + 330, textAlign: "center", fontFamily: SYS, fontWeight: 600, fontSize: 52, lineHeight: 1.2, color: l.ink }}>{f.sub}</div> : null}
        <div style={{ position: "absolute", left: 60, width: 960, top: SAFE + 470, transform: f.picture.kind === "page" ? undefined : "rotate(-2.5deg)", transformOrigin: "50% 0" }}><PictureOf p={f.picture} /></div>
      </AbsoluteFill>
    );
  return (
    <AbsoluteFill style={{ backgroundColor: l.bg, color: l.ink, alignItems: "center", justifyContent: "center", padding: `${SAFE}px 80px` }}>
      <div style={{ ...head(l, 96), textAlign: "center" }}>
        <div>{first}</div>
        {rest.length ? <div style={l.italicSecond ? { fontStyle: "italic", color: l.accent } : undefined}>{rest.join(" ")}</div> : null}
      </div>
      {f.sub ? <div style={{ marginTop: 44, fontFamily: l.italicSecond ? MONO : SYS, fontSize: l.italicSecond ? 38 : 46, lineHeight: 1.35, textAlign: "center", color: l.sub, whiteSpace: "pre-line" }}>{f.sub}</div> : null}
    </AbsoluteFill>
  );
};

const TIER_COLORS: Record<Tier, string> = { S: "#ff7f7f", A: "#ffbf7f", B: "#ffdf7f", C: "#ffff7f", D: "#bfff7f" };

/** A tier list: each row's letter on its colour, the items on cards; rows land top to bottom. */
const TierList: React.FC<{ f: Extract<Frame, { kind: "tier" }> }> = ({ f }) => {
  const frame = useCurrentFrame();
  const shown = reveal(frame, f.rows.length, 0.6);
  const l = useLook();
  return (
    <AbsoluteFill style={{ backgroundColor: l.bg === "#0d0d0d" ? "#111" : l.bg, padding: `${SAFE}px 40px`, fontFamily: SYS, justifyContent: "center" }}>
      <div style={{ color: l.ink, ...head(l, 70), lineHeight: 1.1, textAlign: "center", marginBottom: 44 }}>{f.title}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6, background: "#000" }}>
        {f.rows.map((r, i) => (
          <div key={i} style={{ display: "flex", minHeight: 170, opacity: i < shown ? 1 : 0 }}>
            <div style={{ width: 170, flexShrink: 0, background: TIER_COLORS[r.tier], display: "flex", alignItems: "center", justifyContent: "center", fontSize: 84, fontWeight: 700, color: "#111" }}>{r.tier}</div>
            <div style={{ flex: 1, background: "#1e1e1c", display: "flex", flexWrap: "wrap", alignContent: "center", gap: 14, padding: "16px 18px" }}>
              {r.items.map((it, k) =>
                itemUs(it) ? (
                  <div key={k} style={{ background: "#111", border: "4px solid #fff", borderRadius: 16, padding: "14px 22px", display: "flex", alignItems: "center", gap: 16, color: "#fff", fontSize: 38, fontWeight: 700 }}>
                    <LogoFit w={200} h={40} />
                    {itemText(it) ? <span>{itemText(it)}</span> : null}
                  </div>
                ) : (
                  <div key={k} style={{ background: "#f2f2ee", color: "#111", borderRadius: 16, padding: "16px 24px", fontSize: 38, fontWeight: 600, lineHeight: 1.2 }}>
                    {itemText(it)}
                  </div>
                )
              )}
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/** One side of before and after: a tag, then the line set like a page's own headline. */
const BACard: React.FC<{ tag: string; color: string; text: string; sub?: string; dim?: boolean }> = ({ tag, color, text, sub, dim }) => (
  <div style={{ background: "#fff", borderRadius: 30, overflow: "hidden", opacity: dim ? 0.55 : 1 }}>
    <div style={{ background: "#ececea", padding: "16px 26px", display: "flex", alignItems: "center", gap: 12 }}>
      {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
        <div key={c} style={{ width: 20, height: 20, borderRadius: 10, background: c }} />
      ))}
      <div style={{ marginLeft: "auto", background: color, color: "#fff", fontSize: 30, fontWeight: 800, letterSpacing: 2, padding: "6px 18px", borderRadius: 10 }}>{tag}</div>
    </div>
    <div style={{ padding: "46px 50px 54px", color: "#111" }}>
      <div style={{ fontFamily: fonts.heading, fontWeight: headingWeight, fontSize: 62, lineHeight: 1.1 }}>{text}</div>
      {sub ? <div style={{ marginTop: 22, fontFamily: SYS, fontSize: 36, lineHeight: 1.35, color: "#55554f" }}>{sub}</div> : null}
    </div>
  </div>
);

const BeforeAfter: React.FC<{ f: Extract<Frame, { kind: "beforeafter" }> }> = ({ f }) => {
  const frame = useCurrentFrame();
  const after = frame >= sec(1.2);
  return (
    <AbsoluteFill style={{ backgroundColor: useLook().bg, padding: `${SAFE}px 56px`, fontFamily: SYS, justifyContent: "center", gap: 34 }}>
      {f.headline ? <div style={{ color: useLook().ink, ...head(useLook(), 72), lineHeight: 1.1, textAlign: "center", marginBottom: 10 }}>{f.headline}</div> : null}
      <BACard tag={f.before.label ?? "BEFORE"} color="#d64545" text={f.before.text} sub={f.before.sub} dim={after} />
      <div style={{ opacity: after ? 1 : 0 }}>
        <BACard tag={f.after.label ?? "AFTER"} color="#1f9d55" text={f.after.text} sub={f.after.sub} />
      </div>
      {f.result ? (
        <div style={{ opacity: frame >= sec(2) ? 1 : 0, alignSelf: "center" }}>
          <BoxText text={f.result} size={52} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/** An app's icon: the product's logo on black, or a letter on a colour. */
const AppIcon: React.FC<{ name: string; us?: boolean; size: number; color?: string }> = ({ name, us, size, color = "#8e8e93" }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.24, background: us ? "#111" : color, color: "#fff", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.48, fontWeight: 700, overflow: "hidden" }}>
    {us ? <LogoFit w={size * 0.78} h={size * 0.5} /> : name[0]}
  </div>
);

const ICON_COLORS = ["#34c759", "#0a84ff", "#ff9500", "#af52de", "#ff2d55"];

const LockScreen: React.FC<{ f: Extract<Frame, { kind: "lockscreen" }> }> = ({ f }) => {
  const frame = useCurrentFrame();
  const shown = reveal(frame, f.notifications.length, 0.45);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(170deg, #1d2b4a 0%, #3b2a5c 55%, #12121c 100%)", fontFamily: SYS, color: "#fff", alignItems: "center" }}>
      <div style={{ marginTop: SAFE + 10, fontSize: 44, fontWeight: 600, opacity: 0.9 }}>{f.date ?? "Wednesday, November 18"}</div>
      <div style={{ fontSize: 250, fontWeight: 600, lineHeight: 1, letterSpacing: -6, marginTop: 6 }}>{f.time ?? "7:42"}</div>
      <div style={{ width: "100%", padding: "0 44px", marginTop: 90, display: "flex", flexDirection: "column", gap: 18 }}>
        {f.notifications.slice(0, shown).map((n, i) => (
          <div key={i} style={{ background: "rgba(245,245,250,0.82)", color: "#000", borderRadius: 40, padding: "26px 30px", display: "flex", gap: 24, alignItems: "flex-start" }}>
            <AppIcon name={n.app} us={n.us} size={84} color={ICON_COLORS[i % ICON_COLORS.length]} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 34 }}>
                <b>{n.title}</b>
                <span style={{ color: "#6e6e73", fontSize: 30, flexShrink: 0, marginLeft: 16 }}>{n.when ?? "now"}</span>
              </div>
              <div style={{ fontSize: 34, lineHeight: 1.3, marginTop: 4, color: "#1c1c1e" }}>{n.body}</div>
            </div>
          </div>
        ))}
      </div>
      {f.text ? (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: SAFE + 30 }}>
          <BoxText text={f.text} size={52} />
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

const minutes = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
};
const hourLabel = (h: number) => (h === 0 ? "12 AM" : h < 12 ? `${h} AM` : h === 12 ? "Noon" : `${h - 12} PM`);
const EVENT_COLORS = ["#5e9cf5", "#f2a33a", "#b07ee8", "#4cc38a", "#ef6f6c"];

const Calendar: React.FC<{ f: Extract<Frame, { kind: "calendar" }> }> = ({ f }) => {
  const frame = useCurrentFrame();
  const shown = reveal(frame, f.events.length, 0.35);
  const from = Math.floor(Math.min(...f.events.map((e) => minutes(e.start))) / 60);
  const to = Math.ceil(Math.max(...f.events.map((e) => minutes(e.end))) / 60);
  const hours = Math.max(1, to - from);
  const PX = Math.min(150, 1180 / hours);
  return (
    <Phone caption={f.text}>
      <div style={{ padding: "0 50px", color: "#ff3b30", fontSize: 42 }}>‹ {f.month ?? "November"}</div>
      <div style={{ padding: "18px 50px 22px", display: "flex", alignItems: "baseline", gap: 20, borderBottom: "1px solid #e5e5ea" }}>
        <span style={{ fontSize: 76, fontWeight: 800 }}>{f.day}</span>
        <span style={{ fontSize: 76, fontWeight: 300, color: "#ff3b30" }}>{f.date}</span>
      </div>
      <div style={{ position: "relative", margin: "24px 40px 0 0", height: hours * PX + 40 }}>
        {Array.from({ length: hours + 1 }, (_, i) => (
          <div key={i} style={{ position: "absolute", top: i * PX, left: 0, right: 0, display: "flex", alignItems: "center", gap: 16 }}>
            <span style={{ width: 150, textAlign: "right", fontSize: 28, color: "#8e8e93" }}>{hourLabel(from + i)}</span>
            <div style={{ flex: 1, height: 1, background: "#e5e5ea" }} />
          </div>
        ))}
        {f.events.slice(0, shown).map((e, i) => {
          const top = ((minutes(e.start) - from * 60) / 60) * PX;
          const h = Math.max(70, ((minutes(e.end) - minutes(e.start)) / 60) * PX - 6);
          const c = e.us ? "#111" : EVENT_COLORS[i % EVENT_COLORS.length]!;
          return (
            <div key={i} style={{ position: "absolute", top: top + 4, left: 176, right: 0, height: h, background: e.us ? "#111" : `${c}33`, borderLeft: `8px solid ${c}`, borderRadius: 12, padding: "12px 20px", color: e.us ? "#fff" : "#1c1c1e", display: "flex", alignItems: "flex-start", gap: 16, overflow: "hidden" }}>
              {e.us ? <LogoFit w={150} h={34} /> : null}
              <span style={{ fontSize: 36, fontWeight: 600, lineHeight: 1.2, textDecoration: e.crossed ? "line-through" : "none", opacity: e.crossed ? 0.5 : 1 }}>{e.title}</span>
            </div>
          );
        })}
      </div>
    </Phone>
  );
};

const GuessCard: React.FC<{ tag: string; text: string; state: "open" | "won" | "lost"; label?: string }> = ({ tag, text, state, label }) => (
  <div style={{ position: "relative", background: "#fff", borderRadius: 30, padding: "40px 46px 50px", border: state === "won" ? "8px solid #1f9d55" : "8px solid transparent", opacity: state === "lost" ? 0.45 : 1 }}>
    <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 22 }}>
      <div style={{ width: 70, height: 70, borderRadius: 35, background: "#111", color: "#fff", fontSize: 40, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>{tag}</div>
      {label ? <span style={{ fontSize: 30, color: "#8e8e93", fontFamily: SYS }}>{label}</span> : null}
      {state === "won" ? <span style={{ marginLeft: "auto", background: "#1f9d55", color: "#fff", fontSize: 32, fontWeight: 800, letterSpacing: 2, padding: "8px 20px", borderRadius: 12, fontFamily: SYS }}>WINNER</span> : null}
    </div>
    <div style={{ fontFamily: fonts.heading, fontWeight: headingWeight, fontSize: 58, lineHeight: 1.12, color: "#111" }}>{text}</div>
  </div>
);

const Guess: React.FC<{ f: Extract<Frame, { kind: "guess" }> }> = ({ f }) => {
  const frame = useCurrentFrame();
  const revealed = !!f.winner && frame >= sec(0.8);
  const state = (side: "a" | "b") => (!revealed ? "open" : f.winner === side ? "won" : "lost");
  return (
    <AbsoluteFill style={{ backgroundColor: useLook().bg, padding: `${SAFE}px 56px`, fontFamily: SYS, justifyContent: "center", gap: 34 }}>
      <div style={{ color: useLook().ink, ...head(useLook(), 74), lineHeight: 1.1, textAlign: "center", marginBottom: 10 }}>{f.question}</div>
      <GuessCard tag="A" text={f.a} state={state("a")} label={f.label} />
      <GuessCard tag="B" text={f.b} state={state("b")} label={f.label} />
      {f.result ? (
        <div style={{ opacity: revealed && frame >= sec(1.4) ? 1 : 0, alignSelf: "center" }}>
          <BoxText text={f.result} size={52} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const XPost: React.FC<{ f: Extract<Frame, { kind: "xpost" }> }> = ({ f }) => (
  <AbsoluteFill style={{ backgroundColor: "#15181c", padding: `${SAFE}px 50px`, fontFamily: SYS, justifyContent: "center", gap: 50 }}>
    {f.text ? (
      <div style={{ alignSelf: "center" }}>
        <BoxText text={f.text} size={54} />
      </div>
    ) : null}
    <div style={{ background: "#000", border: "2px solid #2f3336", borderRadius: 36, padding: "44px 46px", color: "#e7e9ea" }}>
      <div style={{ display: "flex", gap: 24, alignItems: "center" }}>
        {f.avatar === "logo" ? (
          <div style={{ width: 100, height: 100, borderRadius: 50, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
            <LogoFit w={74} h={50} />
          </div>
        ) : (
          <div style={{ width: 100, height: 100, borderRadius: 50, background: "#1d9bf0", color: "#fff", fontSize: 50, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>{f.name[0]}</div>
        )}
        <div>
          <div style={{ fontSize: 40, fontWeight: 700 }}>{f.name}</div>
          <div style={{ fontSize: 36, color: "#71767b" }}>@{f.handle.replace(/^@/, "")}</div>
        </div>
      </div>
      <div style={{ fontSize: 46, lineHeight: 1.35, marginTop: 34, whiteSpace: "pre-line" }}>{f.post}</div>
      <div style={{ fontSize: 32, color: "#71767b", marginTop: 34 }}>{f.time ?? "9:41 PM · Nov 18, 2026"}</div>
      {f.stats ? (
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 32, color: "#71767b", marginTop: 28, paddingTop: 26, borderTop: "1px solid #2f3336" }}>
          <span>💬 {f.stats.replies ?? ""}</span>
          <span>🔁 {f.stats.reposts ?? ""}</span>
          <span>♡ {f.stats.likes ?? ""}</span>
          <span>📊 {f.stats.views ?? ""}</span>
        </div>
      ) : null}
    </div>
  </AbsoluteFill>
);

/** The answer's text with each name in `names` in bold, the product's on a highlight. */
const marked = (text: string, names: string[], us?: string) => {
  if (!names.length && !us) return [text];
  const all = [...names, ...(us ? [us] : [])].filter(Boolean).sort((a, b) => b.length - a.length);
  const re = new RegExp(`(${all.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "g");
  return text.split(re).map((part, i) =>
    us && part === us ? (
      <span key={i} style={{ background: "#fff3a3", fontWeight: 700, padding: "0 6px", borderRadius: 6 }}>{part}</span>
    ) : all.includes(part) ? (
      <b key={i}>{part}</b>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    )
  );
};

const Answer: React.FC<{ f: Extract<Frame, { kind: "answer" }> }> = ({ f }) => {
  const frame = useCurrentFrame();
  const chars = Math.floor(interpolate(frame, [sec(0.6), sec(3.4)], [0, f.answer.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const shown = f.answer.slice(0, chars);
  return (
    <Phone caption={f.text}>
      <div style={{ padding: "0 50px 22px", display: "flex", justifyContent: "center", fontSize: 40, fontWeight: 600, borderBottom: "1px solid #ececec" }}>{f.engine ?? "ChatGPT"}</div>
      <div style={{ padding: "40px 50px", display: "flex", flexDirection: "column", gap: 40 }}>
        <div style={{ alignSelf: "flex-end", maxWidth: "80%", background: "#f4f4f4", borderRadius: 40, padding: "22px 32px", fontSize: 40, lineHeight: 1.3 }}>{f.question}</div>
        <div style={{ fontSize: 40, lineHeight: 1.45, color: "#0d0d0d", whiteSpace: "pre-line" }}>{marked(shown, f.names ?? [], f.us)}</div>
      </div>
    </Phone>
  );
};

const COLS = "ABCDEFGH";

const Sheet: React.FC<{ f: Extract<Frame, { kind: "sheet" }> }> = ({ f }) => {
  const frame = useCurrentFrame();
  const shown = reveal(frame, f.rows.length, 0.35);
  const cell = { padding: "18px 16px", borderRight: "1px solid #e1e1e1", borderBottom: "1px solid #e1e1e1", fontSize: 32, lineHeight: 1.25 } as const;
  const widths = f.columns.map((_, i) => (i === 0 ? 1.6 : 1));
  return (
    <Phone caption={f.text}>
      <div style={{ background: "#fff", padding: "0 36px 18px", display: "flex", alignItems: "center", gap: 18, borderBottom: "1px solid #e1e1e1" }}>
        <div style={{ width: 54, height: 70, borderRadius: 8, background: "#0f9d58", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 30, height: 34, border: "4px solid #fff", borderRadius: 3 }} />
        </div>
        <div style={{ fontSize: 40, fontWeight: 500 }}>{f.title}</div>
      </div>
      <div style={{ display: "flex", background: "#f8f9fa", fontSize: 28, color: "#5f6368" }}>
        <div style={{ width: 60, borderRight: "1px solid #e1e1e1", borderBottom: "1px solid #e1e1e1" }} />
        {f.columns.map((_, i) => (
          <div key={i} style={{ flex: widths[i], textAlign: "center", padding: "8px 0", borderRight: "1px solid #e1e1e1", borderBottom: "1px solid #e1e1e1" }}>{COLS[i]}</div>
        ))}
      </div>
      {[f.columns, ...f.rows].map((row, r) => {
        const isMark = f.mark !== undefined && r - 1 === f.mark;
        return (
          <div key={r} style={{ display: "flex", background: r === 0 ? "#f1f3f4" : isMark ? "#d9f2e3" : "#fff", opacity: r === 0 || r - 1 < shown ? 1 : 0, fontWeight: r === 0 || isMark ? 700 : 400 }}>
            <div style={{ width: 60, textAlign: "center", padding: "18px 0", background: "#f8f9fa", color: "#5f6368", fontSize: 28, borderRight: "1px solid #e1e1e1", borderBottom: "1px solid #e1e1e1" }}>{r + 1}</div>
            {row.map((c, i) => (
              <div key={i} style={{ ...cell, flex: widths[i] }}>{c}</div>
            ))}
          </div>
        );
      })}
    </Phone>
  );
};

// ─── Frames over the product's own screen ──────────────

/** One of the product's kit scenes (src/scenes) at a width: playing from `at` seconds, or held there with `still`. */
const SceneView: React.FC<{ scene: string; at?: number; width: number; still?: boolean; radius?: number }> = ({ scene, at = 0, width, still, radius = 28 }) => {
  const Screen = scenes[scene];
  if (!Screen) throw new Error(`posts.json names scene "${scene}", which src/scenes/index.ts does not register`);
  const k = width / STAGE.w;
  return (
    <SpecProvider cut="1">
      <div style={{ position: "relative", width: STAGE.w * k, height: STAGE.h * k, borderRadius: radius, overflow: "hidden", flexShrink: 0, boxShadow: "0 30px 80px rgba(0,0,0,0.45)" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: STAGE.w, height: STAGE.h, transform: `scale(${k})`, transformOrigin: "0 0", overflow: "hidden" }}>
          {still ? (
            <Freeze frame={sec(at)}>
              <Screen />
            </Freeze>
          ) : (
            <Sequence from={-sec(at)} layout="none">
              <Screen />
            </Sequence>
          )}
        </div>
      </div>
    </SpecProvider>
  );
};

/** A long take set dense over the product's screen: too much to finish in one pass, so it loops. */
const WallOfText: React.FC<{ f: Extract<Frame, { kind: "walloftext" }> }> = ({ f }) => (
  <AbsoluteFill style={{ backgroundColor: "#0d0d0d", fontFamily: SYS }}>
    {f.scene ? (
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: 0.35 }}>
        <SceneView scene={f.scene} at={f.at} width={W * 1.5} radius={0} />
      </AbsoluteFill>
    ) : null}
    <AbsoluteFill style={{ padding: `${SAFE}px 64px`, justifyContent: "center", color: "#fff", textShadow: "0 2px 8px rgba(0,0,0,0.85)" }}>
      <div style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.2, marginBottom: 26 }}>{f.title}</div>
      <div style={{ fontSize: 38, fontWeight: 500, lineHeight: 1.36, whiteSpace: "pre-line" }}>{f.take}</div>
    </AbsoluteFill>
  </AbsoluteFill>
);

/** The doubt, the way TikTok's text tool draws it, before the screens that prove it wrong. */
const Impossible: React.FC<{ f: Extract<Frame, { kind: "impossible" }> }> = ({ f }) => (
  <AbsoluteFill style={{ backgroundColor: useLook().bg, alignItems: "center", justifyContent: "center", padding: `${SAFE}px 60px`, gap: 44 }}>
    <BoxText text={`🤷: ${f.claim} is impossible`} size={68} />
    {f.sub ? <div style={{ fontFamily: SYS, fontSize: 44, lineHeight: 1.3, color: useLook().sub, textAlign: "center" }}>{f.sub}</div> : null}
  </AbsoluteFill>
);

/** The product's screen is the post; the stakes sit on top in quotes. */
const Game: React.FC<{ f: Extract<Frame, { kind: "game" }> }> = ({ f }) => (
  <AbsoluteFill style={{ backgroundColor: useLook().bg, alignItems: "center", justifyContent: "center", gap: 60, padding: `${SAFE}px 0` }}>
    <BoxText text={`“${f.stakes.replace(/^["“]|["”]$/g, "")}”`} size={60} />
    <SceneView scene={f.scene} at={f.at} width={W - 40} />
  </AbsoluteFill>
);

const clock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${(s % 60).toFixed(1).padStart(4, "0")}`;

/** A timer running out over the product being used: the hook and its part on top, the time left big. */
const Countdown: React.FC<{ f: Extract<Frame, { kind: "countdown" }> }> = ({ f }) => {
  const frame = useCurrentFrame();
  const total = secondsOf(f);
  const left = Math.max(0, total - frame / FPS);
  const last = left <= 3;
  const l = useLook();
  return (
    <AbsoluteFill style={{ backgroundColor: l.bg, alignItems: "center", justifyContent: "center", gap: 46, padding: `${SAFE}px 0`, fontFamily: SYS }}>
      <BoxText text={f.part ? `${f.part ? `${f.text} pt. ${f.part}` : f.text}` : f.text} size={54} />
      <div style={{ fontSize: 150, fontWeight: 800, fontVariantNumeric: "tabular-nums", letterSpacing: -2, color: last ? "#ff453a" : l.ink, background: l.ink === "#ffffff" ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)", borderRadius: 30, padding: "6px 40px" }}>{clock(left)}</div>
      <SceneView scene={f.scene} at={f.at} width={W - 40} />
    </AbsoluteFill>
  );
};

/** *word* in the accent, the rest as is. */
const Marked: React.FC<{ text: string; l: Look }> = ({ text, l }) => (
  <>
    {text.split(/(\*[^*]+\*)/g).map((part, i) =>
      part.startsWith("*") && part.endsWith("*") && part.length > 2 ? (
        <span key={i} style={{ color: l.accent, fontStyle: l.italicSecond ? "italic" : "normal", fontFamily: l.italicSecond ? l.heading : undefined, textDecoration: l.italicSecond ? "underline" : "none", textDecorationThickness: 3, textUnderlineOffset: 8 }}>
          {part.slice(1, -1)}
        </span>
      ) : (
        <React.Fragment key={i}>{part}</React.Fragment>
      )
    )}
  </>
);

/** A numbered carousel page: the series and page on top, the two-line title, a line under it, then the rows landing one by one. */
const ListPage: React.FC<{ f: Extract<Frame, { kind: "list" }> }> = ({ f }) => {
  const l = useLook();
  const frame = useCurrentFrame();
  const shown = reveal(frame, f.rows.length, 0.35);
  const [first, ...rest] = f.title.split("\n");
  return (
    <AbsoluteFill style={{ backgroundColor: l.bg, color: l.ink, padding: `${SAFE}px 76px`, fontFamily: SYS }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 30, letterSpacing: 4, textTransform: "uppercase" }}>
        <span>{f.series}</span>
        {f.page && f.pages ? <span>{`${String(f.page).padStart(2, "0")} / ${String(f.pages).padStart(2, "0")}`}</span> : null}
      </div>
      <div style={{ width: 90, height: 7, background: l.accent, marginTop: 16 }} />
      <div style={{ ...head(l, 118), marginTop: 70 }}>
        <div>{first}</div>
        {rest.length ? <div style={{ color: l.accent, fontStyle: l.italicSecond ? "italic" : "normal" }}>{rest.join(" ")}</div> : null}
      </div>
      {f.sub ? <div style={{ marginTop: 40, fontFamily: MONO, fontSize: 30, lineHeight: 1.45, color: l.sub }}>{f.sub}</div> : null}
      <div style={{ marginTop: 44, borderTop: `2px solid ${l.line}` }}>
        {f.rows.map((row, i) => (
          <div key={i} style={{ display: "flex", gap: 34, alignItems: "baseline", padding: "30px 0", borderBottom: `2px solid ${l.line}`, opacity: i < shown ? 1 : 0 }}>
            <span style={{ fontFamily: MONO, fontSize: 30, color: l.sub, width: 46, flexShrink: 0 }}>{String(i + 1).padStart(2, "0")}</span>
            <span style={{ fontSize: 44, lineHeight: 1.3, fontWeight: 500 }}>
              <Marked text={row} l={l} />
            </span>
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 76, right: 76, bottom: SAFE, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <LogoFit w={260} h={46} />
      </div>
    </AbsoluteFill>
  );
};

/** [slot] set lighter, so a template reads at a glance. */
const Slots: React.FC<{ text: string; l: Look }> = ({ text, l }) => (
  <>
    {text.split(/(\[[^\]]+\])/g).map((part, i) => (part.startsWith("[") ? <span key={i} style={{ color: l.sub, fontWeight: 400 }}>{part}</span> : <React.Fragment key={i}>{part}</React.Fragment>))}
  </>
);

/** A one-page swipe file: a label, the title, a line under it, then numbered lines in groups, small and dense, made to be saved. */
const Swipe: React.FC<{ f: Extract<Frame, { kind: "swipe" }> }> = ({ f }) => {
  const l = useLook();
  let n = 0;
  return (
    <AbsoluteFill style={{ backgroundColor: l.bg, color: l.ink, padding: `${SAFE}px 64px`, fontFamily: SYS }}>
      {f.label ? <div style={{ fontFamily: MONO, fontSize: 26, letterSpacing: 5, textTransform: "uppercase", color: l.sub }}>{f.label}</div> : null}
      <div style={{ ...head(l, 84), marginTop: 20 }}>{f.title}</div>
      {f.sub ? <div style={{ marginTop: 18, fontSize: 32, lineHeight: 1.35, color: l.sub }}>{f.sub}</div> : null}
      {f.groups.map((g, gi) => (
        <div key={gi} style={{ marginTop: 40 }}>
          <div style={{ borderTop: `3px solid ${l.ink}`, paddingTop: 16, display: "flex", gap: 18, alignItems: "baseline" }}>
            <span style={{ fontSize: 26, fontWeight: 800, letterSpacing: 3, textTransform: "uppercase" }}>{g.name}</span>
            {g.note ? <span style={{ fontSize: 24, color: l.sub }}>{g.note}</span> : null}
          </div>
          {g.lines.map((line, i) => {
            n += 1;
            return (
              <div key={i} style={{ display: "flex", gap: 24, padding: "16px 0", borderBottom: `1px solid ${l.line}` }}>
                <span style={{ fontSize: 24, color: l.sub, width: 34, flexShrink: 0, paddingTop: 5 }}>{n}</span>
                <span style={{ fontSize: 33, lineHeight: 1.32, fontWeight: 500 }}>
                  <Slots text={line} l={l} />
                </span>
              </div>
            );
          })}
        </div>
      ))}
      <div style={{ position: "absolute", left: 64, right: 64, bottom: SAFE, display: "flex", justifyContent: "flex-end" }}>
        <LogoFit w={240} h={42} />
      </div>
    </AbsoluteFill>
  );
};

// ─── An app's seven slides ─────────────────────────────
// TikTok draws its buttons down the right side and the caption over the
// bottom, so the words sit left of RIGHT and above the safe zone.
const RIGHT = 150;

/** One useful thing: its number, the line, how. Nothing on it is about the app. */
const Tip: React.FC<{ f: Extract<Frame, { kind: "tip" }> }> = ({ f }) => {
  const l = useLook();
  const topic = React.useContext(TopicContext);
  const long = f.text.length > 52;
  return (
    <AbsoluteFill style={{ backgroundColor: l.bg, color: l.ink, justifyContent: "center", padding: `${SAFE}px ${RIGHT}px ${SAFE * 1.4}px 80px` }}>
      {topic ? <div style={{ position: "absolute", left: 80, right: RIGHT, top: SAFE + 10, fontFamily: SYS, fontWeight: 600, fontSize: 46, lineHeight: 1.2, color: l.sub }}>{topic}</div> : null}
      {f.icon ? (
        <div style={{ width: 300, height: 300, borderRadius: 76, background: l.card, color: l.cardInk, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 64, transform: "rotate(-4deg)", boxShadow: "0 24px 60px rgba(0,0,0,0.18)" }}><Icon name={f.icon} size={176} /></div>
      ) : null}
      <div style={{ display: "flex", alignItems: "center", gap: 24, marginBottom: 40 }}>
        {f.n ? <div style={{ width: 118, height: 118, borderRadius: 59, background: l.accent, color: l.accentInk, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: l.heading, fontWeight: l.weight, fontSize: 64, lineHeight: 1 }}>{f.n}</div> : null}
        {f.n || f.best ? <div style={{ fontFamily: SYS, fontWeight: 700, fontSize: 44, color: l.sub }}>{f.best ? "the best one" : "of 4"}</div> : null}
      </div>
      <div style={{ ...head(l, long ? 92 : 112), textWrap: "balance" } as React.CSSProperties}>{f.text}</div>
      {f.line ? <div style={{ marginTop: 44, fontFamily: SYS, fontSize: 48, lineHeight: 1.35, color: l.sub }}>{f.line}</div> : null}
    </AbsoluteFill>
  );
};

/** The app being used: one of its own screens, large, with a line on what is happening. */
const Shot: React.FC<{ f: Extract<Frame, { kind: "shot" }> }> = ({ f }) => {
  const l = useLook();
  return (
    <AbsoluteFill style={{ backgroundColor: l.bg, alignItems: "center", paddingTop: SAFE + 10, overflow: "hidden" }}>
      <div style={{ ...head(l, 74), color: l.ink, textAlign: "center", height: 190, width: W * 0.8, display: "flex", alignItems: "center", justifyContent: "center", textWrap: "balance" } as React.CSSProperties}>{f.text}</div>
      <div style={{ marginTop: 40, width: 620, borderRadius: 84, padding: 16, background: "#0b0b0c", boxShadow: "0 30px 80px rgba(0,0,0,0.35)", outline: "2px solid rgba(255,255,255,0.18)" }}>
        <Img src={staticFile(f.image)} style={{ display: "block", width: "100%", borderRadius: 68 }} />
      </div>
    </AbsoluteFill>
  );
};

/** The last slide: the icon, the name typed into the App Store's search, and where to do it. */
const Search: React.FC<{ f: Extract<Frame, { kind: "search" }> }> = ({ f }) => {
  const l = useLook();
  const frame = useCurrentFrame();
  const typed = f.app.slice(0, Math.max(1, Math.ceil(interpolate(frame, [sec(0.3), sec(1.3)], [0, f.app.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }))));
  return (
    <AbsoluteFill style={{ backgroundColor: l.bg, color: l.ink, alignItems: "center", justifyContent: "center", padding: `${SAFE}px 80px ${SAFE * 1.4}px` }}>
      {B.mark ? <Img src={staticFile(B.mark)} style={{ width: 300, height: 300, borderRadius: 68, objectFit: "cover", boxShadow: "0 24px 60px rgba(0,0,0,0.25)" }} /> : <LogoFit w={560} h={200} />}
      <div style={{ ...head(l, f.app.length > 14 ? 88 : 112), textAlign: "center", marginTop: 56 }}>{f.app}</div>
      {f.line ? <div style={{ marginTop: 20, fontFamily: SYS, fontSize: 46, color: l.sub, textAlign: "center" }}>{f.line}</div> : null}
      <div style={{ marginTop: 76, width: W - 240, height: 132, borderRadius: 40, background: "#ffffff", color: "#111", border: `2px solid ${l.line}`, display: "flex", alignItems: "center", gap: 26, padding: "0 40px", boxSizing: "border-box", fontFamily: SYS, fontSize: 54, fontWeight: 600 }}>
        <svg width={52} height={52} viewBox="0 0 24 24" fill="none" stroke="#8e8e93" strokeWidth={2.4} strokeLinecap="round"><circle cx={10.5} cy={10.5} r={6.5} /><path d="M15.5 15.5 21 21" /></svg>
        <span style={{ whiteSpace: "nowrap" }}>{typed}</span>
      </div>
      <div style={{ marginTop: 34, fontFamily: SYS, fontSize: 50, fontWeight: 700, textAlign: "center" }}>{`Search ${f.app} on the App Store`}</div>
    </AbsoluteFill>
  );
};

const FrameView: React.FC<{ f: Frame }> = ({ f }) => {
  switch (f.kind) {
    case "tip":
      return <Tip f={f} />;
    case "shot":
      return <Shot f={f} />;
    case "search":
      return <Search f={f} />;
    case "title":
      return <Title f={f} />;
    case "screen":
      return <Static w={W} h={H} cut="1" image={{ hook: f.text, scene: f.scene, at: f.at, line: f.line }} />;
    case "notes":
      return <Notes f={f} />;
    case "inbox":
      return <Inbox f={f} />;
    case "chat":
      return <Chat f={f} />;
    case "versus":
      return <Versus f={f} />;
    case "tier":
      return <TierList f={f} />;
    case "beforeafter":
      return <BeforeAfter f={f} />;
    case "lockscreen":
      return <LockScreen f={f} />;
    case "calendar":
      return <Calendar f={f} />;
    case "guess":
      return <Guess f={f} />;
    case "xpost":
      return <XPost f={f} />;
    case "answer":
      return <Answer f={f} />;
    case "sheet":
      return <Sheet f={f} />;
    case "walloftext":
      return <WallOfText f={f} />;
    case "impossible":
      return <Impossible f={f} />;
    case "game":
      return <Game f={f} />;
    case "countdown":
      return <Countdown f={f} />;
    case "list":
      return <ListPage f={f} />;
    case "swipe":
      return <Swipe f={f} />;
  }
};

/** An app's seven slides in the brand look change ground as they go, through the brand's own colors, the way its ads do. */
const grounded = (l: Look, i: number): Look => {
  const t = theme();
  const all = [t.accent, ...t.grounds.slice(0, 3)];
  const bg = all[i % all.length]!;
  const ink = t.on(bg);
  const light = ink === "#ffffff";
  return { ...l, bg, ink, sub: light ? "rgba(255,255,255,0.82)" : "rgba(0,0,0,0.68)", accent: light ? "#ffffff" : ink, accentInk: light ? t.ink : "#ffffff" };
};

export const Post: React.FC<{ post: PostSpec }> = ({ post }) => {
  let from = 0;
  const look = LOOK[post.look ?? "dark"] ?? LOOK.dark;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <ThemeProvider value={theme()}>
      <TopicContext.Provider value={post.topic}>
      <FontsReady>
        {post.frames.map((f, i) => {
          const frames = sec(secondsOf(f));
          const at = from;
          from += frames;
          return (
            <Sequence key={i} from={at} durationInFrames={frames}>
              <LookContext.Provider value={post.format === "useful" && post.look === "brand" ? grounded(look, i) : look}>
                <FrameView f={f} />
              </LookContext.Provider>
            </Sequence>
          );
        })}
      </FontsReady>
      </TopicContext.Provider>
      </ThemeProvider>
    </AbsoluteFill>
  );
};

export const EMPTY_POST: PostSpec = { n: 1, format: "screens", caption: "", frames: [{ kind: "versus", headline: "Set public/post.json", left: "", right: "", rows: [] }] };
export const POST_FPS = FPS;
