// The "Then what?" ad: what a product fills in, and when each part plays.
// Nothing here draws. Every time is in frames at 30 a second and lands on a
// beat of 120 BPM (15 frames), so music cut to that speed fits any fill.

import type { LibraryColors } from "./theme";

/** web: ends on the product's site. app: phone screens, ends on the App Store search. Never both in one ad. */
export type Side = "web" | "app";

export interface Row {
  text: string;
  /** A picture's name (ICONS in parts.tsx) or a file in public/. */
  icon?: string;
  /** One of the rows that matter: it lights up with the scene's tag. */
  hit?: boolean;
}

/** The buyer's world before the product, drawn under the hook. */
export type Picture =
  /** Something the buyer made or runs: a page of rows in a browser, with a phone beside it unless `phone` is false. */
  | { kind: "page"; url: string; title: string; button?: string; rows: { name: string; value?: string; tag?: string; good?: boolean }[]; phone?: boolean }
  /** A phone with videos going by, one after another. */
  | { kind: "videos"; labels?: string[] }
  /** One image in a phone or a browser: public/<image>. */
  | { kind: "image"; image: string; frame: "phone" | "browser"; url?: string };

interface SceneBase {
  /** Over the scene: what the viewer gets, 7 words or fewer. */
  caption: string;
  /** The scene's tile in the grid near the end. */
  name: string;
  icon: string;
}
export type SceneSpec =
  /** Rows go by and the ones that matter light up; then one of them is answered with a tap. */
  | (SceneBase & { kind: "feed"; rows: Row[]; tag: string; then?: { caption: string; item: string; icon?: string; label: string; text: string; button: string; done: string } })
  /** A question, the answer that comes back, then up to four places tick. */
  | (SceneBase & { kind: "ask"; question: string; answer: { title: string; text: string }; chips?: { name: string; icon: string }[] })
  /** Three cards spin to a stop, a button is tapped, up to four places light up. */
  | (SceneBase & { kind: "cards"; cards: string[]; foot?: string; button: string; done: string; chips?: string[] })
  /** One of the product's own screens, large: public/<image>. A tap (0 to 1 across and down the screen) can turn it into `then`. */
  | (SceneBase & { kind: "screen"; image: string; frame?: "phone" | "browser"; url?: string; top?: number; tap?: { x: number; y: number }; then?: string; stickers?: string[] });

/** The buyer's moment, written before any word of the ad and never drawn. The hook is its moment, `nothing` its cost, each scene and the end its change. */
export interface Context {
  /** Who sees the ad: "a freelancer who sends their own invoices". */
  buyer: string;
  /** The ordinary scene the ad opens on, as they would tell it: where they are, what is on the screen, what is said. */
  moment: string;
  /** What that moment does to them or to someone they care about, in feelings or life, never "they lack our feature". */
  cost: string;
  /** What is different once they have the product, in the same terms as the cost. */
  change: string;
  /** Where this was read: a review, a post, an ad angle, the landing page, or the founder's own words. */
  from: string;
}

export interface ThenWhatSpec {
  ad: "then-what";
  side: Side;
  context: Context;
  product: string;
  /** The site without https (web) or the app's name as people search for it (app). Always on screen. */
  label: string;
  hook: { line: string; turn: string; cheer?: string; nothing: string; picture: Picture };
  open: { line: string; tile: string; sticker?: string; count?: number };
  /** Exactly three. */
  scenes: SceneSpec[];
  /** Exactly six, one word or two each. */
  run: { name: string; icon: string }[];
  all: string;
  end: { line: string; button?: string; small: string };
  colors?: LibraryColors;
}

export const LENGTH = { hook: 105, open: 60, run: 120, all: 75, end: 135 };
export const RUN_STEP = 20;
/** The hook's turn, when the ground flips and the question lands. */
export const TURN = 60;

export const sceneFrames = (s: SceneSpec): number => (s.kind === "feed" ? (s.then ? 120 : 75) : s.kind === "ask" ? 90 : s.kind === "cards" ? 75 : 90);

export interface Plan {
  open: number;
  scenes: number[];
  run: number;
  all: number;
  end: number;
  total: number;
  /** Frames at which the bar at the top gains a step: the start, each scene's payoff, each of the six. */
  hits: number[];
}
const payoff = (s: SceneSpec) => (s.kind === "feed" ? (s.then ? 105 : 60) : s.kind === "ask" ? 69 : s.kind === "cards" ? 66 : 48);

/** When each part starts. Pure. */
export function planOf(spec: ThenWhatSpec): Plan {
  const open = LENGTH.hook;
  let at = open + LENGTH.open;
  const scenes = spec.scenes.map((s) => {
    const from = at;
    at += sceneFrames(s);
    return from;
  });
  const run = at;
  const all = run + LENGTH.run;
  const end = all + LENGTH.all;
  return {
    open,
    scenes,
    run,
    all,
    end,
    total: end + LENGTH.end,
    hits: [open + 15, ...spec.scenes.map((s, i) => scenes[i]! + payoff(s)), ...spec.run.map((_, i) => run + 5 + i * RUN_STEP)],
  };
}
