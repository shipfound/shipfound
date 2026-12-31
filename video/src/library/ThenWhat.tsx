import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FontsReady, fonts } from "../kit";
import { Browser, Burst, Check, Dots, Heading, ICONS, Icon, Mark, Phone, Pop, Ring, Sticker, Tap, ThemeProvider, cl, out, pop, shake, useTheme } from "./parts";
import { LENGTH, RUN_STEP, TURN, planOf, type Picture, type Row, type SceneSpec, type ThenWhatSpec } from "./plan";
import { HEAVY, mix, theme } from "./theme";

// Library ad: "Then what?". The buyer did the first part ("You built an app.",
// "They got ten more minutes."), the question lands on the beat with what they
// have to show for it (nothing), and the product answers it: one step to
// start, three things it does, six more in four seconds, all of it at once,
// and where to get it. 26 seconds at most 30, cut on 120 BPM.
//
// The structure and the pace are the ad. The words, the screens and every
// color, font and corner are the product's (plan.ts for the words, theme.ts
// for the look). The stage is 1080 wide; its content sits clear of the
// platforms' own buttons in every shape.

const STAGE_W = 1080;
const topOf = (h: number) => (h > 1500 ? 290 : 110);
const heading = (size: number, line = 1) => `${HEAVY} ${size}px/${line} ${fonts.heading}`;

/** One scene: its ground opens as a circle over the one before, its content punches in. */
const Scene: React.FC<{ w: number; h: number; bg: string; wipe?: boolean; children: React.ReactNode; hits?: number[]; frames: number }> = ({ w, h, bg, wipe = true, children, hits = [], frames }) => {
  const f = useCurrentFrame();
  const r = interpolate(f, [0, 8], [0, Math.hypot(w, h) / 2 + 20], { ...cl, easing: Easing.inOut(Easing.quad) });
  const x = hits.reduce((s, at) => s + shake(f, at), 0), y = hits.reduce((s, at) => s + shake(f, at + 1, 11), 0);
  const drift = interpolate(f, [0, frames], [1, 1.045]);
  return (
    <AbsoluteFill style={{ background: bg, clipPath: wipe && f < 8 ? `circle(${r}px at 50% 46%)` : undefined, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: (w - STAGE_W) / 2, top: topOf(h), width: STAGE_W, height: 1130, willChange: "transform", transform: `translate(${x}px, ${y}px) scale(${drift * (wipe ? out(f, 0, 9, 1.22, 1) : 1)})` }}>{children}</div>
    </AbsoluteFill>
  );
};

const Caption: React.FC<{ text: string; bg: string; at?: number; until?: number }> = ({ text, bg, at = 0, until = 9999 }) => {
  const t = useTheme();
  const f = useCurrentFrame();
  if (f < at || f >= until) return null;
  const p = pop(f, at, 12);
  return (
    <div style={{ position: "absolute", left: 70, top: 74, transform: `scale(${1.35 - 0.35 * p}) rotate(${-3 * (1 - p)}deg)`, opacity: Math.min(1, 0.35 + p) }}>
      <Heading text={text} w={940} h={250} max={124} color={t.on(bg)} mark={t.pop(bg)} />
    </div>
  );
};

const useCard = (): React.CSSProperties => {
  const t = useTheme();
  return { background: "#fff", borderRadius: 14 + 40 * t.round, boxShadow: "0 26px 60px rgba(13,14,12,0.26)", color: t.ink };
};

/** A wide button that is tapped at `at` and turns into its result. */
const Button: React.FC<{ at: number; y: number; h: number; text: string; done: string; rest: string; inset?: number }> = ({ at, y, h, text, done, rest, inset = 0 }) => {
  const t = useTheme();
  const f = useCurrentFrame();
  const on = f >= at;
  const bg = on ? t.accent : rest;
  return (
    <div style={{ position: "absolute", left: inset, right: inset, top: y, height: h, borderRadius: (h / 2) * t.round, background: bg, display: "flex", gap: 22, alignItems: "center", justifyContent: "center", transform: `scale(${f >= at - 3 && f < at + 1 ? 0.94 : 1 + (on ? 0.12 * (1 - pop(f, at, 8)) : 0)})` }}>
      {on ? <Check size={h * 0.54} at={at + 1} bg={t.on(bg)} fg={bg} /> : null}
      <div style={{ font: heading(h * 0.46), letterSpacing: `${t.track}em`, color: t.on(bg), whiteSpace: "nowrap" }}>{on ? done : text}</div>
    </div>
  );
};

// ─── 1. Hook: what the buyer has, then the question ─────

const PageRows: React.FC<{ p: Extract<Picture, { kind: "page" }>; still?: boolean }> = ({ p, still }) => {
  const t = useTheme();
  const a = t.grounds[0]!, b = mix(a, t.ink, 0.4);
  const phone = p.phone !== false;
  const tag = (good?: boolean) => (good ? t.accent : mix(b, "#ffffff", 0.55));
  return (
    <>
      <Browser w={960} h={640} url={p.url}>
        <div style={{ display: "flex", height: "100%", color: t.ink }}>
          <div style={{ width: 190, background: `linear-gradient(160deg, ${a}, ${b})`, padding: "36px 28px", display: "flex", flexDirection: "column", gap: 28 }}>
            <div style={{ width: 66, height: 66, borderRadius: 20, background: "#fff" }} />
            {[1, 0.7, 0.85, 0.6].map((w, i) => <div key={i} style={{ width: `${w * 100}%`, height: 22, borderRadius: 99, background: `rgba(255,255,255,${i ? 0.45 : 0.95})` }} />)}
          </div>
          <div style={{ flex: 1, padding: "34px 38px", display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", height: 70 }}>
              <div style={{ font: heading(62), letterSpacing: `${t.track}em` }}>{p.title}</div>
              {p.button ? <div style={{ background: a, color: t.on(a), borderRadius: 35 * t.round, padding: "18px 28px", font: `600 34px/1 ${fonts.body}` }}>{p.button}</div> : null}
            </div>
            {p.rows.slice(0, 3).map((v, i) => (
              <Pop key={v.name} at={i && !still ? 6 + i * 6 : -30} from={0.6}>
                <div style={{ height: 112, borderRadius: 24, background: "#f3f4ef", display: "flex", alignItems: "center", padding: "0 28px", font: `600 38px/1 ${fonts.body}`, letterSpacing: "-0.02em" }}>
                  <div style={{ flex: 1, whiteSpace: "nowrap" }}>{v.name}</div>
                  <div style={{ width: 156, fontVariantNumeric: "tabular-nums" }}>{v.value}</div>
                  {v.tag ? <div style={{ width: 186, textAlign: "center", background: tag(v.good), color: t.on(tag(v.good)), borderRadius: 31 * t.round, padding: "15px 0", font: `600 32px/1 ${fonts.body}` }}>{v.tag}</div> : null}
                </div>
              </Pop>
            ))}
          </div>
        </div>
      </Browser>
      {phone ? (
        <div style={{ position: "absolute", right: -26, top: 200, transform: "rotate(4deg)" }}>
          <Phone w={268} ratio={1.95}>
            <div style={{ height: 148, background: `linear-gradient(145deg, ${a}, ${b})`, color: "#fff", padding: "20px 22px", display: "flex", flexDirection: "column", justifyContent: "space-between", boxSizing: "border-box" }}>
              <div style={{ alignSelf: "center", width: 74, height: 20, borderRadius: 99, background: "#0c0d0e" }} />
              <div style={{ font: heading(42), letterSpacing: `${t.track}em`, whiteSpace: "nowrap" }}>{p.title}</div>
            </div>
            <div style={{ padding: 14, display: "flex", flexDirection: "column", gap: 12, color: t.ink }}>
              {p.rows.slice(0, 3).map((v) => (
                <div key={v.name} style={{ height: 84, borderRadius: 20, background: "#f3f4ef", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 18px", font: heading(34), letterSpacing: `${t.track}em` }}>
                  {v.value ?? v.name}<div style={{ width: 32, height: 32, borderRadius: 99, background: tag(v.good), flexShrink: 0 }} />
                </div>
              ))}
            </div>
          </Phone>
        </div>
      ) : null}
    </>
  );
};

/** A phone with one video after another, each a plain ground with a play sign: no one's real video. */
const Videos: React.FC<{ labels?: string[]; still?: boolean }> = ({ labels = [], still }) => {
  const t = useTheme();
  const f = useCurrentFrame();
  const W = 470, H = 900;
  const step = Math.floor(f / 14), k = still ? 0 : interpolate(f % 14, [8, 14], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const pos = still ? 0 : Math.min(step + k, 4);
  const bgs = [...t.grounds, t.accent];
  return (
    <Phone w={W + 34} ratio={H / W}>
      {[0, 1, 2, 3, 4, 5].map((n) => {
        const bg = bgs[n % bgs.length]!;
        return (
          <div key={n} style={{ position: "absolute", left: 0, right: 0, top: (n - pos) * H, height: H + 1, background: `linear-gradient(200deg, ${mix(bg, "#ffffff", 0.18)}, ${mix(bg, "#000000", 0.25)})`, color: "#fff" }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 240, display: "flex", justifyContent: "center" }}><Icon name="play" size={190} color="rgba(255,255,255,0.92)" /></div>
            <div style={{ position: "absolute", right: 24, top: 450, display: "flex", flexDirection: "column", gap: 26 }}>{["heart", "chat", "send"].map((i) => <Icon key={i} name={i} size={54} color="#fff" />)}</div>
            {labels.length && !still ? <div style={{ position: "absolute", left: 28, bottom: 240, width: 320, font: `700 38px/1.12 ${fonts.body}` }}>{labels[n % labels.length]}</div> : null}
          </div>
        );
      })}
      <div style={{ position: "absolute", left: "50%", marginLeft: -62, top: 18, width: 124, height: 34, borderRadius: 99, background: "#0c0d0e" }} />
    </Phone>
  );
};

export const PictureOf: React.FC<{ p: Picture; still?: boolean }> = ({ p, still }) => {
  if (p.kind === "page") return <PageRows p={p} still={still} />;
  if (p.kind === "videos") return <div style={{ marginLeft: 228 }}><Videos labels={p.labels} still={still} /></div>;
  if (p.frame === "phone") return <div style={{ marginLeft: 220 }}><Phone w={520}><Img src={staticFile(p.image)} style={{ width: "100%", display: "block" }} /></Phone></div>;
  return <Browser w={960} h={640} url={p.url ?? ""}><Img src={staticFile(p.image)} style={{ width: "100%", display: "block" }} /></Browser>;
};

const Hook: React.FC<{ s: ThenWhatSpec }> = ({ s }) => {
  const t = useTheme();
  const f = useCurrentFrame();
  const beat = f >= TURN;
  const k = beat ? pop(f, TURN, 9) : 1;
  const bg = beat ? t.accent : t.ink;
  const tall = s.hook.picture.kind !== "page";
  return (
    <>
      <div style={{ position: "absolute", left: -1900, top: -1900, width: 5000, height: 5400, background: bg }} />
      <Ring at={TURN} x={540} y={740} color="#fff" size={1800} />
      <div style={{ position: "absolute", left: 70, top: 62, transform: `translate(${shake(f, TURN, 20)}px, 0) scale(${beat ? 1.25 - 0.25 * k : out(f, 0, 7, 1.06, 1)})` }}>
        <Heading text={beat ? s.hook.turn : s.hook.line} w={940} h={310} max={beat ? 190 : 140} color={t.on(bg)} mark={beat ? t.on(bg) : t.pop(bg)} line={0.98} />
      </div>
      <div style={{ position: "absolute", left: 60, width: 960, top: tall ? 400 : 396, transform: `scale(${out(f, 0, 8, 0.96, 1) * (beat ? 0.94 + 0.06 * k : 1)}) rotate(${beat ? -2.5 * k : 0}deg)` }}><PictureOf p={s.hook.picture} /></div>
      {!beat && s.hook.cheer ? <Sticker text={s.hook.cheer} at={30} x={tall ? 650 : 690} y={tall ? 470 : 344} w={380} h={118} bg={t.accent} turn={7} max={72} /> : null}
      {!beat && s.hook.cheer ? <Burst at={30} x={860} y={410} seed="live" n={22} spread={460} life={18} /> : null}
      <Sticker text={s.hook.nothing} at={TURN + 15} x={tall ? 190 : 60} y={tall ? 800 : 860} w={tall ? 700 : 660} h={180} bg={contrastTo(t.ink, bg, t.paper)} />
    </>
  );
};
const contrastTo = (a: string, bg: string, b: string) => (a === bg ? b : a);

// ─── 2. One step to start ───────────────────────────────

const Open: React.FC<{ s: ThenWhatSpec; bg: string }> = ({ s, bg }) => {
  const t = useTheme();
  const f = useCurrentFrame();
  const x = interpolate(f, [4, 15], [560, 172], { ...cl, easing: Easing.in(Easing.cubic) });
  const bump = f < 15 ? 0 : 60 * (1 - pop(f, 15, 8));
  const a = t.grounds[0]!, b = mix(a, t.ink, 0.4);
  const n = Math.round(out(f, 31, 45, 0, s.open.count ?? 0));
  return (
    <>
      <Caption text={s.open.line} bg={bg} />
      <Ring at={15} x={540} y={560} color={t.accent} />
      <Ring at={19} x={540} y={560} color={a} size={1300} />
      <div style={{ position: "absolute", left: 400 - x - bump, top: 420, transform: `rotate(${interpolate(f, [4, 15], [-24, 0], cl)}deg)` }}>
        <div style={{ width: 280, height: 280, borderRadius: s.side === "app" ? 63 : 45, overflow: "hidden", display: "flex", flexDirection: "column", background: "#dcded7", boxShadow: "0 16px 36px rgba(13,14,12,0.22)" }}>
          {s.side === "web" ? <div style={{ height: 53, display: "flex", alignItems: "center", paddingLeft: 28 }}><Dots s={20} /></div> : null}
          <div style={{ flex: 1, background: `linear-gradient(145deg, ${a}, ${b})`, display: "flex", alignItems: "center", justifyContent: "center" }}><Heading text={s.open.tile} w={236} h={s.side === "web" ? 200 : 250} max={62} color={t.on(a)} /></div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 400 + x + bump, top: 420, borderRadius: 63, boxShadow: "0 16px 36px rgba(13,14,12,0.22)", transform: `rotate(${interpolate(f, [4, 15], [24, 0], cl)}deg)` }}><Mark size={280} name={s.product} /></div>
      <div style={{ position: "absolute", left: 490, top: 510 }}><Check size={100} at={17} bg={t.accent} fg={t.on(t.accent)} /></div>
      <Burst at={15} x={540} y={560} seed="c" />
      {s.open.sticker ? <Sticker text={s.open.sticker.replace("{n}", String(f < 31 ? 0 : n))} at={30} x={120} y={786} w={840} h={166} bg={t.pop(bg)} turn={0} max={98} /> : null}
      {s.open.sticker ? <Burst at={45} x={540} y={856} seed="m" n={18} spread={520} /> : null}
    </>
  );
};

// ─── 3. Three things it does ────────────────────────────

const ROW = 236;
const Feed: React.FC<{ s: Extract<SceneSpec, { kind: "feed" }>; bg: string }> = ({ s, bg }) => {
  const t = useTheme();
  const card = useCard();
  const f = useCurrentFrame();
  const second = Boolean(s.then) && f >= 75;
  // The rows that matter come last and stay in view: three fit.
  const rows: Row[] = [...s.rows.filter((r) => !r.hit), ...s.rows.filter((r) => r.hit).slice(0, 3)];
  const hits = rows.filter((r) => r.hit);
  const y = interpolate(f, [0, 28], [120, -Math.max(0, rows.length - 3) * ROW], { ...cl, easing: Easing.out(Easing.poly(4)) });
  const th = s.then;
  const chars = th ? Math.floor(interpolate(f, [80, 98], [0, th.text.length], cl)) : 0;
  return (
    <>
      <Caption text={s.caption} bg={bg} until={s.then ? 75 : undefined} />
      {th ? <Caption text={th.caption} bg={bg} at={75} /> : null}
      {!second ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 330, height: 780, overflow: "hidden", padding: "20px 60px" }}>
          <div style={{ transform: `translateY(${y}px)`, display: "flex", flexDirection: "column", gap: ROW - 210 }}>
            {rows.map((r) => {
              const at = 30 + hits.indexOf(r) * 15;
              const on = Boolean(r.hit) && f >= at;
              const k = r.hit ? pop(f, at, 8) : 0;
              return (
                <div key={r.text} style={{ ...card, boxSizing: "border-box", height: 210, display: "flex", alignItems: "center", gap: 30, padding: "0 36px", border: `9px solid ${on ? t.accent : "#fff"}`, transform: `scale(${on ? 1.05 - 0.03 * k : 1})` }}>
                  {r.icon ? <Icon name={r.icon} size={76} color={t.ink} /> : null}
                  <div style={{ flex: 1, font: `600 46px/1.14 ${fonts.body}`, letterSpacing: "-0.02em" }}>{r.text}</div>
                  {on ? <div style={{ transform: `scale(${k}) rotate(${-7 * k}deg)`, background: t.accent, color: t.on(t.accent), borderRadius: 35 * t.round, padding: "14px 24px", font: heading(42), letterSpacing: `${t.track}em`, whiteSpace: "nowrap" }}>{s.tag}</div> : null}
                </div>
              );
            })}
          </div>
        </div>
      ) : th ? (
        <>
          <Pop at={75} from={0.75} damping={11} style={{ position: "absolute", left: 60, right: 60, top: 360 }}>
            <div style={{ ...card, position: "relative", height: 620 }}>
              <div style={{ position: "absolute", left: 44, right: 44, top: 36, height: 130, display: "flex", gap: 28, alignItems: "center" }}>
                {th.icon ? <Icon name={th.icon} size={64} color={t.ink} /> : null}
                <Heading text={th.item} w={th.icon ? 780 : 870} h={126} max={52} line={1.14} align="left" weight={700} family={fonts.body} color={t.ink} />
              </div>
              <div style={{ position: "absolute", left: 44, right: 44, top: 196, height: 230, boxSizing: "border-box", background: mix(t.ink, "#ffffff", 0.92), borderRadius: 8 + 24 * t.round, padding: "28px 34px" }}>
                <div style={{ font: `600 32px/1 ${fonts.body}`, color: mix(t.ink, "#ffffff", 0.4) }}>{th.label}</div>
                <div style={{ marginTop: 20, font: `600 47px/1.16 ${fonts.body}`, letterSpacing: "-0.02em" }}>{th.text.slice(0, chars)}</div>
              </div>
              <Button at={105} y={456} h={128} inset={44} text={th.button} done={th.done} rest={t.ink} />
            </div>
          </Pop>
          <Tap at={103} x={740} y={904} />
          <Ring at={105} x={540} y={890} color="#fff" size={1500} />
          <Burst at={105} x={540} y={890} seed="b" n={30} />
        </>
      ) : null}
    </>
  );
};

/** A tile that is a ghost on the ground until it lights up. */
const ghost = (on: string, a: number) => (on === "#ffffff" ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a * 0.6})`);

const Ask: React.FC<{ s: Extract<SceneSpec, { kind: "ask" }>; bg: string; name: string }> = ({ s, bg, name }) => {
  const t = useTheme();
  const card = useCard();
  const f = useCurrentFrame();
  const q = s.question;
  const chips = (s.chips ?? []).slice(0, 4);
  const cw = chips.length ? (960 - (chips.length - 1) * 22) / chips.length : 0;
  const dark = contrastTo(t.ink, bg, t.paper);
  return (
    <>
      <Caption text={s.caption} bg={bg} />
      <Pop at={5} from={0.5} style={{ position: "absolute", right: 60, top: 362, transformOrigin: "100% 100%" }}>
        <div style={{ background: dark, color: t.on(dark), borderRadius: "40px 40px 10px 40px", padding: "32px 40px", font: `600 47px/1.1 ${fonts.body}`, letterSpacing: "-0.02em", whiteSpace: "nowrap" }}>{q.slice(0, Math.floor(interpolate(f, [5, 20], [8, q.length], cl)))}</div>
      </Pop>
      <Pop at={25} from={0.5} style={{ position: "absolute", left: 60, right: 60, top: 510 }}>
        <div style={{ ...card, padding: "38px 42px", display: "flex", gap: 34, alignItems: "center" }}>
          <Pop at={29} rot={-40}><div style={{ width: 190, height: 190, borderRadius: 43, background: `linear-gradient(145deg, ${t.grounds[0]}, ${mix(t.grounds[0]!, t.ink, 0.4)})`, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon name="star" size={104} color="#fff" /></div></Pop>
          <div style={{ flex: 1 }}>
            <div style={{ position: "relative", display: "inline-block" }}>
              <div style={{ position: "absolute", left: -10, right: -10, top: 2, bottom: 2, borderRadius: 14, background: t.accent, transform: `scaleX(${out(f, 32, 40, 0, 1)})`, transformOrigin: "0 50%" }} />
              <div style={{ position: "relative", color: f >= 36 ? t.on(t.accent) : t.ink, font: heading(74, 1.15), letterSpacing: `${t.track}em`, whiteSpace: "nowrap" }}>{s.answer.title || name}</div>
            </div>
            <div style={{ marginTop: 14, font: `500 43px/1.18 ${fonts.body}`, color: mix(t.ink, "#ffffff", 0.25) }}>{s.answer.text}</div>
          </div>
        </div>
      </Pop>
      <div style={{ position: "absolute", left: 60, right: 60, top: 826, display: "flex", gap: 22 }}>
        {chips.map((e, i) => {
          const at = 45 + i * 8, lit = f >= at, k = pop(f, at, 8);
          return (
            <div key={e.name} style={{ position: "relative", flex: 1, height: 232, borderRadius: 10 + 40 * t.round, background: lit ? "#fff" : ghost(t.on(bg), 0.2), display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 22, transform: `translateY(${lit ? -26 * (1 - k) : 0}px) scale(${lit ? 0.8 + 0.2 * k : 0.94})` }}>
              <div style={{ opacity: lit ? 1 : 0.45, filter: lit ? undefined : "brightness(0) invert(1)" }}><Icon name={e.icon} size={92} color={t.ink} /></div>
              <div style={{ font: `600 36px/1 ${fonts.body}`, color: lit ? t.ink : ghost(t.on(bg), 0.8), whiteSpace: "nowrap" }}>{e.name}</div>
              <div style={{ position: "absolute", right: -12, top: -18 }}><Check size={68} at={at + 1} bg={t.pop(bg)} fg={t.on(t.pop(bg))} /></div>
            </div>
          );
        })}
      </div>
      {chips.map((e, i) => <Burst key={e.name} at={46 + i * 8} x={60 + cw / 2 + i * (cw + 22)} y={930} seed={e.name} n={12} spread={280} size={18} life={18} />)}
    </>
  );
};

const CH = 440;
const Reel: React.FC<{ stop: number; land: number; x: number; cards: string[]; foot: string; bg: string }> = ({ stop, land, x, cards, foot, bg: ground }) => {
  const t = useTheme();
  const f = useCurrentFrame();
  const bgs = [t.accent, t.ink, ...t.grounds].filter((c) => c !== ground);
  const total = cards.length * 2 + land;
  const pos = interpolate(f, [0, stop], [0, total], { ...cl, easing: Easing.out(Easing.quad) });
  const k = f >= stop ? pop(f, stop, 7) : 0;
  return (
    <div style={{ position: "absolute", left: x, top: 350, width: 300, height: CH, borderRadius: 10 + 40 * t.round, overflow: "hidden", boxShadow: "0 22px 50px rgba(0,0,0,0.32)", transform: `scale(${f >= stop ? 1.1 - 0.1 * k : 1})`, background: t.ink }}>
      {[Math.floor(pos), Math.floor(pos) + 1].map((n) => {
        const i = n % cards.length, bg = bgs[i % bgs.length]!, fg = bg === t.ink ? t.accent : t.on(bg);
        return (
          <div key={n} style={{ position: "absolute", left: 0, top: (pos - n) * CH, width: 300, height: CH + 1, boxSizing: "border-box", background: bg, padding: 28, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            <Heading text={cards[i]!} w={248} h={290} max={56} align="left" color={fg} style={{ justifyContent: "flex-start" }} />
            <div style={{ alignSelf: "flex-start", background: fg, color: t.on(fg), borderRadius: 28 * t.round, padding: "13px 22px", font: `600 28px/1 ${fonts.body}`, whiteSpace: "nowrap" }}>{foot}</div>
          </div>
        );
      })}
    </div>
  );
};
const Cards: React.FC<{ s: Extract<SceneSpec, { kind: "cards" }>; bg: string; label: string }> = ({ s, bg, label }) => {
  const t = useTheme();
  const f = useCurrentFrame();
  return (
    <>
      <Caption text={s.caption} bg={bg} />
      {[15, 23, 30].map((stop, i) => <Reel key={stop} stop={stop} land={i} x={60 + i * 330} cards={s.cards} foot={s.foot ?? label} bg={bg} />)}
      <Button at={45} y={832} h={126} inset={60} text={s.button} done={s.done} rest="#ffffff" />
      <div style={{ position: "absolute", left: 60, right: 60, top: 986, display: "flex", gap: 20 }}>
        {(s.chips ?? []).slice(0, 4).map((n, i) => {
          const at = 49 + i * 5, on = f >= at, k = pop(f, at, 8);
          return (
            <div key={n} style={{ flex: 1, height: 98, borderRadius: 49 * t.round, background: on ? "#fff" : ghost(t.on(bg), 0.18), color: on ? t.ink : ghost(t.on(bg), 0.8), display: "flex", alignItems: "center", justifyContent: "center", gap: 14, font: heading(38), letterSpacing: `${t.track}em`, whiteSpace: "nowrap", transform: `scale(${on ? 0.8 + 0.2 * k : 0.94})` }}>
              <div style={{ width: 22, height: 22, borderRadius: 99, background: on ? t.accent : ghost(t.on(bg), 0.4) }} />{n}
            </div>
          );
        })}
      </div>
      <Tap at={43} x={760} y={900} />
      <Ring at={45} x={540} y={894} color="#fff" size={1500} />
      <Burst at={45} x={540} y={894} seed="ads" n={34} />
    </>
  );
};

/** The product's own screen, large, running off the bottom on a phone. The tap turns it into the next one. */
const ScreenScene: React.FC<{ s: Extract<SceneSpec, { kind: "screen" }>; bg: string; phone: boolean; label: string }> = ({ s, bg, phone, label }) => {
  const f = useCurrentFrame();
  const t = useTheme();
  const at = s.tap ? 34 : 20;
  const next = Boolean(s.then) && f >= at + 3;
  const W = phone ? 640 : 960, x0 = (1080 - W) / 2, y0 = 345;
  const inner = phone ? W * 0.93 : W;
  const file = next ? s.then! : s.image;
  const slide = next ? out(f, at + 3, at + 12, inner, 0) : 0;
  const img = (src: string) => <Img src={staticFile(src)} style={{ width: "100%", display: "block", marginTop: -(s.top ?? 0) * inner * (phone ? 2.17 : 0.62) }} />;
  const body = (
    <>
      <div style={{ position: "absolute", inset: 0 }}>{img(s.image)}</div>
      {next ? <div style={{ position: "absolute", inset: 0, background: "#fff", transform: `translateX(${slide}px)`, boxShadow: "-20px 0 60px rgba(0,0,0,0.25)" }}>{img(file)}</div> : null}
    </>
  );
  const px = s.tap ? x0 + (phone ? W * 0.035 : 0) + s.tap.x * inner : 0;
  const py = s.tap ? y0 + (phone ? W * 0.035 + s.tap.y * inner * 2.17 : 92 + s.tap.y * 600) : 0;
  const land = at + 14;
  const up = Math.max(0, 1 - pop(f, 2, 14));
  return (
    <>
      <Caption text={s.caption} bg={bg} />
      <div style={{ position: "absolute", left: x0, top: y0, transform: `translateY(${up * 420}px) rotate(${up * 6}deg)` }}>{phone ? <Phone w={W}>{body}</Phone> : <Browser w={W} h={700} url={s.url ?? label}>{body}</Browser>}</div>
      {s.tap ? <Tap at={at} x={px} y={py} /> : null}
      {s.tap ? <Ring at={at} x={px} y={py} color={t.accent} size={700} /> : null}
      {(s.stickers ?? []).slice(0, 2).map((text, i) => (
        <Sticker key={text} text={text} at={land + i * 15} x={i ? 30 : 566} y={i ? 900 : 560} w={480} h={134} bg={i ? "#ffffff" : t.pop(bg)} turn={i ? -5 : 5} max={76} />
      ))}
      {s.stickers?.length ? <Burst at={land} x={830} y={630} seed={s.name} n={24} spread={520} /> : null}
    </>
  );
};

// ─── 4. Six more, one every RUN_STEP frames, then all of it ─────

const RunCard: React.FC<{ r: ThenWhatSpec["run"][number]; i: number; bg: string; w: number; h: number }> = ({ r, i, bg, w, h }) => {
  const t = useTheme();
  const f = useCurrentFrame();
  const p = out(f, 0, 6, 1, 0);
  const dir = [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 0], [0, 1]][i % 6]!;
  return (
    <AbsoluteFill style={{ background: bg, color: t.on(bg), transform: `translate(${dir[0]! * p * w}px, ${dir[1]! * p * h}px)`, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: (w - STAGE_W) / 2, top: topOf(h), width: STAGE_W, height: 1130 }}>
        <div style={{ position: "absolute", left: 40, top: 110, transform: `scale(${1.3 - 0.3 * pop(f, 2, 9)})` }}><Heading text={r.name} w={1000} h={250} max={154} color={t.on(bg)} /></div>
        <div style={{ position: "absolute", left: 330, top: 430, transform: `scale(${pop(f, 2, 8)}) rotate(${-20 * (1 - pop(f, 2, 8))}deg)` }}><Icon name={r.icon} size={420} color={t.on(bg)} /></div>
        <div style={{ position: "absolute", left: 680, top: 770 }}><Check size={170} at={5} bg={t.pop(bg)} fg={t.on(t.pop(bg))} /></div>
        <Burst at={5} x={765} y={855} seed={r.name} n={16} spread={420} life={16} />
      </div>
    </AbsoluteFill>
  );
};

const All: React.FC<{ s: ThenWhatSpec; bg: string; grounds: string[] }> = ({ s, bg, grounds }) => {
  const t = useTheme();
  const f = useCurrentFrame();
  const tiles = [...s.scenes.map((x) => ({ name: x.name, icon: x.icon })), ...s.run];
  return (
    <>
      <Caption text={s.all} bg={bg} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 350, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 22 }}>
        {tiles.map((a, i) => {
          const k = pop(f, 4 + i * 2.5, 9);
          const tile = ICONS[a.icon] ? grounds[i]! : "#ffffff"; // a logo file keeps its own colors, on white
          return (
            <div key={a.name} style={{ height: 232, borderRadius: 10 + 42 * t.round, background: tile, display: "flex", flexDirection: "column", gap: 16, alignItems: "center", justifyContent: "center", transform: `scale(${k}) rotate(${(i % 2 ? 24 : -24) * (1 - k)}deg)` }}>
              <Icon name={a.icon} size={92} color={t.on(tile)} />
              <Heading text={a.name} w={280} h={54} max={41} color={t.on(tile)} />
            </div>
          );
        })}
      </div>
      <Burst at={30} x={540} y={700} seed="all" n={60} spread={1000} size={32} life={34} />
      <Burst at={36} x={540} y={700} seed="all2" n={40} spread={760} size={26} life={30} />
    </>
  );
};

// ─── 5. Where to get it ─────────────────────────────────

const End: React.FC<{ s: ThenWhatSpec; bg: string }> = ({ s, bg }) => {
  const t = useTheme();
  const f = useCurrentFrame();
  const beat = 1 + 0.035 * Math.max(0, Math.sin(((f - 30) / 30) * Math.PI * 2)) * (f > 30 ? 1 : 0);
  const dark = contrastTo(t.ink, bg, t.paper);
  const app = s.side === "app";
  const typed = s.label.slice(0, Math.floor(interpolate(f, [20, 40], [0, s.label.length], cl)));
  return (
    <>
      <Pop at={3} rot={-30} style={{ position: "absolute", left: 445, top: 100, borderRadius: 44, boxShadow: "0 22px 50px rgba(0,0,0,0.22)" }}><Mark size={190} name={s.product} /></Pop>
      <Pop at={6} from={0.6} style={{ position: "absolute", left: 70, top: 330 }}><Heading text={s.end.line} w={940} h={350} max={170} color={t.on(bg)} mark={dark} line={1} /></Pop>
      <Pop at={14} from={0.4} style={{ position: "absolute", left: 90, right: 90, top: 734 }}>
        {app ? (
          // The one step left: the app's name in the App Store's search, typed in.
          <div style={{ transform: `scale(${beat})`, height: 184, borderRadius: 92, background: "#fff", boxShadow: "0 26px 60px rgba(0,0,0,0.26)", display: "flex", alignItems: "center", gap: 30, padding: "0 54px", color: "#17181a" }}>
            <Icon name="search" size={82} color="#8a8d93" />
            <Heading text={typed || " "} w={650} h={150} max={fitWidth(s.label)} align="left" color="#17181a" />
          </div>
        ) : (
          <div style={{ position: "relative", overflow: "hidden", transform: `scale(${beat})`, background: dark, height: 184, borderRadius: 92 * t.round, display: "flex", justifyContent: "center" }}>
            <Heading text={s.end.button ?? s.label} w={820} h={184} max={86} color={t.on(dark)} />
            <div style={{ position: "absolute", top: -40, bottom: -40, width: 90, left: interpolate(f, [28, 46], [-200, 1100], cl), background: "rgba(255,255,255,0.28)", transform: "rotate(18deg)" }} />
          </div>
        )}
      </Pop>
      <Pop at={19} from={0.6} style={{ position: "absolute", left: 60, top: 950 }}><Heading text={s.end.small} w={960} h={84} max={64} color={t.on(bg)} /></Pop>
      <Burst at={60} x={540} y={796} seed="e1" n={44} spread={820} size={28} life={34} colors={[t.ink, "#ffffff", ...t.grounds.slice(0, 2)]} />
      <Burst at={105} x={540} y={1000} seed="e2" n={44} spread={820} size={28} life={29} colors={[t.ink, "#ffffff", ...t.grounds.slice(0, 2)]} />
    </>
  );
};
/** A size at which the whole name fits the search field, so the letters do not shrink as they are typed. */
const fitWidth = (label: string) => Math.min(86, Math.floor(650 / (label.length * 0.6)));

// ─── The whole ad ───────────────────────────────────────

/** Always on screen, first frame to last: the product, and a step filled with every finished part. */
const Bar: React.FC<{ s: ThenWhatSpec; w: number; h: number; hits: number[] }> = ({ s, w, h, hits }) => {
  const t = useTheme();
  const f = useCurrentFrame();
  const n = hits.filter((x) => f >= x).length;
  const last = hits[n - 1] ?? -99;
  const k = n ? pop(f, last, 8) : 1;
  return (
    <div style={{ position: "absolute", left: (w - STAGE_W) / 2 + 50, width: 980, boxSizing: "border-box", top: topOf(h) - 56, height: 98, display: "flex", alignItems: "center", gap: 18, padding: "0 30px 0 17px", borderRadius: 14 + 38 * t.round, background: t.ink, border: "3px solid rgba(255,255,255,0.28)", transform: `scale(${1.04 - 0.04 * k})`, boxShadow: "0 10px 26px rgba(0,0,0,0.22)" }}>
      <div style={{ borderRadius: 16, boxShadow: `0 0 0 3px ${ghost(t.on(t.ink), 0.3)}` }}><Mark size={62} name={s.product} /></div>
      <div style={{ marginRight: 14 }}><Heading text={s.label} w={Math.min(470, 60 + s.label.length * 30)} h={80} max={54} align="left" color={t.on(t.ink)} /></div>
      <div style={{ flex: 1, display: "flex", gap: 7 }}>
        {hits.map((_, i) => (
          <div key={i} style={{ flex: 1, height: 28, borderRadius: 14 * t.round, background: "rgba(255,255,255,0.22)", overflow: "hidden" }}>
            <div style={{ width: `${i < n - 1 ? 100 : i === n - 1 ? out(f, last, last + 5, 0, 100) : 0}%`, height: "100%", background: t.pop(t.ink) }} />
          </div>
        ))}
      </div>
    </div>
  );
};

/** The stage in any shape: 1080 wide on the tall ones, scaled to fit a square. */
const Fitted: React.FC<{ w: number; h: number; children: (w: number, h: number) => React.ReactNode }> = ({ w, h, children }) => {
  const k = Math.min(w / STAGE_W, h / 1260);
  return <div style={{ position: "absolute", left: 0, top: 0, width: w / k, height: h / k, transform: `scale(${k})`, transformOrigin: "0 0", overflow: "hidden" }}>{children(w / k, h / k)}</div>;
};

export interface LibraryProps {
  w: number;
  h: number;
  spec: ThenWhatSpec;
}

const OVER = 10; // a scene stays under the next one while its ground opens
const Film: React.FC<LibraryProps> = ({ w, h, spec }) => {
  const t = theme(spec.colors);
  const at = planOf(spec);
  const g = (i: number) => t.grounds[i % t.grounds.length]!;
  // The six: the brand's colors in turn, never the same ground twice in a row.
  const pool = [...new Set(["#ffffff", ...t.grounds, t.accent])];
  const six = spec.run.map((_, i) => pool[(i + (g(2) === pool[0] ? 1 : 0)) % pool.length]!);
  const scene = (from: number, frames: number, bg: string, el: React.ReactNode, hits: number[] = [], wipe = true) => (
    <Sequence key={from} from={from} durationInFrames={frames + OVER} layout="none"><Scene w={w} h={h} bg={bg} hits={hits} wipe={wipe} frames={frames + OVER}>{el}</Scene></Sequence>
  );
  return (
    <ThemeProvider value={t}>
      <AbsoluteFill style={{ background: t.ink, fontFamily: fonts.body }}>
        {scene(0, LENGTH.hook, t.ink, <Hook s={spec} />, [30], false)}
        {scene(at.open, LENGTH.open, t.paper, <Open s={spec} bg={t.paper} />, [15])}
        {spec.scenes.map((s, i) => {
          const from = at.scenes[i]!, frames = (at.scenes[i + 1] ?? at.run) - from, bg = g(i);
          if (s.kind === "feed") return scene(from, frames, bg, <Feed s={s} bg={bg} />, [30, 45, 60, ...(s.then ? [105] : [])]);
          if (s.kind === "ask") return scene(from, frames, bg, <Ask s={s} bg={bg} name={spec.label} />);
          if (s.kind === "cards") return scene(from, frames, bg, <Cards s={s} bg={bg} label={spec.label} />, [45]);
          return scene(from, frames, bg, <ScreenScene s={s} bg={bg} phone={(s.frame ?? (spec.side === "app" ? "phone" : "browser")) === "phone"} label={spec.label} />, [s.tap ? 34 : 20]);
        })}
        <Sequence from={at.run} durationInFrames={LENGTH.run + OVER} layout="none">
          {spec.run.map((r, i) => (
            <Sequence key={r.name} from={i * RUN_STEP} durationInFrames={RUN_STEP + (i === spec.run.length - 1 ? OVER : 8)} layout="none"><RunCard r={r} i={i} bg={six[i]!} w={w} h={h} /></Sequence>
          ))}
        </Sequence>
        {scene(at.all, LENGTH.all, t.ink, <All s={spec} bg={t.ink} grounds={[g(0) === t.ink ? "#ffffff" : g(0), g(1) === t.ink ? t.accent : g(1), g(2) === t.ink ? "#ffffff" : g(2), ...six.map((c) => (c === t.ink ? t.accent : c))]} />, [30])}
        {scene(at.end, LENGTH.end, t.accent, <End s={spec} bg={t.accent} />)}
        <Bar s={spec} w={w} h={h} hits={at.hits} />
      </AbsoluteFill>
    </ThemeProvider>
  );
};

export const ThenWhat: React.FC<LibraryProps> = ({ w, h, spec }) => (
  <FontsReady>
    <Fitted w={w} h={h}>{(vw, vh) => <Film w={vw} h={vh} spec={spec} />}</Fitted>
  </FontsReady>
);

/** The ad as one image: the first line, the question, nothing to show for it, and where to go. */
export const ThenWhatImage: React.FC<LibraryProps> = ({ w, h, spec }) => {
  const t = theme(spec.colors);
  const bg = t.accent, dark = contrastTo(t.ink, bg, t.paper);
  const tall = spec.hook.picture.kind !== "page";
  return (
    <FontsReady>
      <ThemeProvider value={t}>
        <Fitted w={w} h={h}>
          {(vw, vh) => (
            <AbsoluteFill style={{ background: bg, fontFamily: fonts.body, overflow: "hidden" }}>
              <div style={{ position: "absolute", left: (vw - STAGE_W) / 2, top: 0, width: STAGE_W, height: vh }}>
                <div style={{ position: "absolute", left: 50, top: 54 }}><Heading text={spec.hook.line.replace(/\n/g, " ").replace(/\*/g, "")} w={980} h={150} max={74} color={t.on(bg)} /></div>
                <div style={{ position: "absolute", left: 40, top: 196 }}><Heading text={spec.hook.turn} w={1000} h={230} max={210} color={t.on(bg)} /></div>
                <div style={{ position: "absolute", left: 60, width: 960, top: 456, transform: `scale(${vh < 1300 ? 0.84 : 0.92}) rotate(-2.5deg)`, transformOrigin: "50% 0" }}><PictureOf p={spec.hook.picture} still /></div>
                <Sticker text={spec.hook.nothing} at={-60} x={tall ? 190 : 60} y={vh < 1300 ? 820 : 880} w={tall ? 700 : 640} h={176} bg={dark} />
              </div>
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 170, background: dark, display: "flex", alignItems: "center", justifyContent: "center", gap: 30 }}>
                <Mark size={104} name={spec.product} />
                <div>
                  <Heading text={spec.side === "app" ? `Search ${spec.label}` : (spec.end.button ?? "Take a look")} w={760} h={70} max={62} align="left" color={t.on(dark)} />
                  <Heading text={spec.side === "app" ? "On the App Store" : spec.label} w={760} h={50} max={42} align="left" color={t.pop(dark)} />
                </div>
              </div>
            </AbsoluteFill>
          )}
        </Fitted>
      </ThemeProvider>
    </FontsReady>
  );
};
