// Renders an ad from the library in every shape, in the product's branding,
// into a folder on the founder's Desktop (skills/shipfound/routines/video.md,
// "The ad library").
//
//   npm run library -- --check                 the contact sheet only: out/library-sheet.png
//   npm run library                            public/then-what.json, as ad 1
//   npm run library -- --spec public/b.json --ad 2
//   npm run library -- --sound mix.wav         puts a voice and music track under it
//   npm run library -- --images                the two images only
//   npm run library -- --times                 when each part plays, for a voice script
//
// The spec holds the ad's words and screens (library/then-what.web.json and
// library/then-what.app.json are examples; src/library/plan.ts says what each
// field is). Colors, fonts, corners and the mark come from public/brand/.
// Per ad n: ad<n>-video-vertical.mp4, -portrait.mp4, -square.mp4 and
// ad<n>-image-portrait.png, -square.png, the names a boost uploads.

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";

const arg = (name) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : undefined;
};
const has = (name) => process.argv.includes(`--${name}`);

const file = arg("spec") ?? "public/then-what.json";
if (!existsSync(file)) {
  console.error(`${file} is not there. Copy library/then-what.web.json (a site) or library/then-what.app.json (an iOS app) and fill it with the product's own words and screens.`);
  process.exit(1);
}
const spec = JSON.parse(readFileSync(file, "utf8"));
const catalog = JSON.parse(readFileSync("library/library.json", "utf8"));

// ─── The checks ─────────────────────────────────────────

const words = (s) => String(s ?? "").replace(/\*/g, "").split(/\s+/).filter(Boolean).length;
const problems = [];
const need = (v, what) => {
  if (!v) problems.push(`${what} is missing.`);
};
const short = (v, max, what) => {
  need(v, what);
  if (words(v) > max) problems.push(`${what} is ${words(v)} words; ${max} is the most: "${v}"`);
};
const entry = catalog.ads.find((a) => a.id === spec.ad);
if (!entry || entry.made !== "library.mjs") problems.push(`No ad "${spec.ad}" that this script makes (library/library.json).`);
if (!["web", "app"].includes(spec.side)) problems.push('side is "web" (ends on the site) or "app" (ends on the App Store).');
for (const [k, what] of [["buyer", "who sees it"], ["moment", "the ordinary scene it opens on"], ["cost", "what that moment does to them"], ["change", "what is different with the product"], ["from", "where you read it"]]) {
  if (words(spec.context?.[k]) < 2) problems.push(`context.${k} is missing: ${what}. Write the buyer's moment before the ad's words (routines/video.md, "The moment first").`);
}
short(spec.hook?.line, 8, "hook.line");
short(spec.hook?.turn, 4, "hook.turn");
short(spec.hook?.nothing, 3, "hook.nothing");
if (spec.hook?.cheer) short(spec.hook.cheer, 3, "hook.cheer");
short(spec.open?.line, 7, "open.line");
short(spec.open?.tile, 4, "open.tile");
if (spec.scenes?.length !== 3) problems.push(`scenes: exactly three, not ${spec.scenes?.length ?? 0}.`);
const kinds = ["feed", "ask", "cards", "screen"];
const images = [];
for (const [i, s] of (spec.scenes ?? []).entries()) {
  const at = `scene ${i + 1}`;
  if (!kinds.includes(s.kind)) problems.push(`${at}: no kind "${s.kind}" (${kinds.join(", ")}).`);
  short(s.caption, 7, `${at} caption`);
  short(s.name, 2, `${at} name`);
  images.push([s.icon, `${at} icon`]);
  if (s.kind === "feed") {
    const hits = (s.rows ?? []).filter((r) => r.hit).length;
    if (hits < 1 || hits > 3) problems.push(`${at}: 1 to 3 rows with "hit", not ${hits}.`);
    if ((s.rows?.length ?? 0) < 3) problems.push(`${at}: at least 3 rows.`);
    short(s.tag, 2, `${at} tag`);
    if (s.then) short(s.then.caption, 7, `${at} then.caption`);
    for (const r of s.rows ?? []) images.push([r.icon, `${at} row icon`]);
    images.push([s.then?.icon, `${at} then.icon`]);
  }
  if (s.kind === "ask") {
    short(s.question, 7, `${at} question`);
    for (const c of s.chips ?? []) images.push([c.icon, `${at} chip icon`]);
  }
  if (s.kind === "cards" && (s.cards?.length ?? 0) < 3) problems.push(`${at}: at least 3 cards.`);
  if (s.kind === "screen") {
    need(s.image, `${at} image`);
    images.push([s.image, `${at} image`], [s.then, `${at} then`]);
    for (const x of s.stickers ?? []) short(x, 4, `${at} sticker`);
  }
}
if (spec.run?.length !== 6) problems.push(`run: exactly six, not ${spec.run?.length ?? 0}.`);
for (const r of spec.run ?? []) {
  short(r.name, 2, "run name");
  images.push([r.icon, `run "${r.name}" icon`]);
}
const names = [...(spec.scenes ?? []), ...(spec.run ?? [])].map((x) => x.name);
if (new Set(names).size !== names.length) problems.push("Two of the nine names (scenes and run) are the same.");
short(spec.all, 7, "all");
short(spec.end?.line, 5, "end.line");
short(spec.end?.small, 9, "end.small");
if (spec.hook?.picture?.kind === "image") images.push([spec.hook.picture.image, "hook picture"]);
// Named pictures live in src/library/parts.tsx; the rest are files.
const known = new Set([...readFileSync("src/library/parts.tsx", "utf8").matchAll(/^ {2}(\w+): \[(?:line|solid), "/gm)].map((m) => m[1]));
for (const [f, what] of images) if (f && !known.has(f) && !existsSync(join("public", f))) problems.push(`${what}: public/${f} is not there${f.includes(".") ? "" : `, and no picture is called "${f}" (${[...known].join(", ")})`}.`);
// One ad, one side: an app ad never sends people to a site, a web ad never to the store.
const said = JSON.stringify({ ...spec, colors: undefined });
if (spec.side === "app" && /\bhttps?:|\bwww\./i.test(said)) problems.push("An app ad names a site. It ends on the App Store search; make a second spec for the site.");
if (spec.side === "web" && /app store/i.test(said)) problems.push('A web ad names the App Store. Make a second spec with side "app" for the app.');
if (/https?:|^www\./i.test(spec.label ?? "")) problems.push("label is the bare domain (acme.com) or the app's name.");
need(spec.label, "label");
if (!existsSync("public/brand/brand.json")) problems.push("public/brand/brand.json is not there: run node capture.mjs first.");
if (problems.length) {
  console.error(problems.map((p) => `- ${p}`).join("\n"));
  process.exit(1);
}

// ─── When each part plays (the same sums as src/library/plan.ts) ─────

const frames = (s) => (s.kind === "feed" ? (s.then ? 120 : 75) : s.kind === "cards" ? 75 : 90);
const parts = [["hook", 0, spec.hook.line], ["turn", 60, spec.hook.turn], ["open", 105, spec.open.line]];
let at = 165;
for (const [i, s] of spec.scenes.entries()) {
  parts.push([`scene ${i + 1}`, at, s.caption]);
  if (s.then?.caption) parts.push([`scene ${i + 1}, then`, at + 75, s.then.caption]);
  at += frames(s);
}
for (const [i, r] of spec.run.entries()) parts.push([`run ${i + 1}`, at + i * 20, r.name]);
parts.push(["all", at + 120, spec.all], ["end", at + 195, spec.end.line]);
const total = (at + 330) / 30;
const timing = { seconds: total, bpm: 120, parts: parts.map(([part, f, text]) => ({ part, at: Number((f / 30).toFixed(2)), text: String(text).replace(/\*/g, "").replace(/\n/g, " ") })) };
if (has("times")) {
  console.log(JSON.stringify(timing, null, 2));
  process.exit(0);
}

// ─── The renders ────────────────────────────────────────

mkdirSync("out", { recursive: true });
const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { stdio: "inherit" });
  if (r.error) console.error(`${cmd} could not run (${r.error.message}).${cmd === "ffmpeg" ? " Install it first (brew install ffmpeg)." : ""}`);
  if (r.status !== 0) process.exit(r.status ?? 1);
};
const props = (name, p) => {
  const f = resolve("out", `library-${name}.json`);
  writeFileSync(f, JSON.stringify(p));
  return `--props=${f}`;
};

run("npx", ["remotion", "still", `${spec.ad}-sheet`, "out/library-sheet.png", props("sheet", { id: spec.ad, spec })]);
if (has("check")) {
  // The moment beside the words made from it: each pair has to say the same thing.
  const flat = (v) => String(v).replace(/\*/g, "").replace(/\n/g, " ");
  console.log(`
moment  ${spec.context.moment}
  hook    ${flat(spec.hook.line)} ${flat(spec.hook.turn)}
cost    ${spec.context.cost}
  shown   ${flat(spec.hook.nothing)}
change  ${spec.context.change}
  scenes  ${spec.scenes.map((s) => flat(s.caption)).join(" / ")}
  end     ${flat(spec.all)} ${flat(spec.end.line)}`);
  console.log(`\nLook at out/library-sheet.png (a frame every half second, ${total} seconds) before rendering.`);
  process.exit(0);
}

const n = Number(arg("ad") ?? 1);
const slug = String(spec.product).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "product";
const desktop = join(homedir(), "Desktop");
const out = resolve(arg("out") ?? (existsSync(desktop) ? join(desktop, `${slug}-ads-${new Date().toISOString().slice(0, 10)}`) : "out/ads"));
mkdirSync(out, { recursive: true });
const sound = arg("sound");
if (sound && !existsSync(sound)) {
  console.error(`${sound} is not there.`);
  process.exit(1);
}

const made = [];
for (const [name, w, h] of [["vertical", 1080, 1920], ["portrait", 1080, 1350], ["square", 1200, 1200]]) {
  const p = props(name, { w, h, spec });
  const mp4 = join(out, `ad${n}-video-${name}.mp4`);
  const silent = sound ? resolve("out", `library-${name}.mp4`) : mp4;
  if (!has("images")) run("npx", ["remotion", "render", `${spec.ad}-${name}`, silent, p, "--codec=h264", "--crf=18", "--enforce-audio-track"]);
  if (sound && !has("images")) run("ffmpeg", ["-v", "error", "-y", "-i", silent, "-i", sound, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-t", String(total), "-movflags", "+faststart", mp4]);
  if (!has("images")) made.push(mp4);
  if (name === "vertical") continue;
  const png = join(out, `ad${n}-image-${name}.png`);
  run("npx", ["remotion", "still", `${spec.ad}-image-${name}`, png, p]);
  made.push(png);
}
console.log(`\nThe ad is in ${out}:\n${made.map((f) => `  ${f.slice(out.length + 1)}`).join("\n")}`);
