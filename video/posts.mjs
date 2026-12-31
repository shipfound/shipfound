// Renders the week's social posts in public/posts.json into one folder on the
// founder's Desktop (skills/shipfound/routines/posts.md): the slides for a
// photo post or carousel, and the same post as a 9:16 MP4 for TikTok on the
// web, Reels and Shorts.
//
//   npm run posts                  every post
//   npm run posts -- --post 3      only post 3
//   npm run posts -- --out <dir>   somewhere else
//
// public/posts.json: { "product": "Shipfound", "week": "2026-w47", "posts": [{ "n": 1, "format": "notes", "caption": "...", "frames": [...] }] }
// Per post n: post<n>-slide<k>.png for each frame, post<n>.mp4, and
// post<n>-caption.txt. Frames are built in the kit (src/Posts.tsx), no stock.

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";

const arg = (name) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : undefined;
};

const FPS = 30;
const BEAT = 2.5;
// The same seconds as src/Posts.tsx.
const SECONDS = { list: 5, swipe: 7, tip: 3, shot: 3, search: 3, notes: 4, chat: 4, versus: 4, tier: 5, beforeafter: 4, lockscreen: 3.5, calendar: 4, guess: 3.5, xpost: 3.5, answer: 5, sheet: 4, walloftext: 7, impossible: 3, game: 8, countdown: 10 };
const KINDS = ["title", "screen", "inbox", ...Object.keys(SECONDS)];
// The ad library's pictures, by the names src/library/parts.tsx gives them.
const ICONS = new Set([...readFileSync("src/library/parts.tsx", "utf8").matchAll(/^  (\w+): \[(?:line|solid), "/gm)].map((m) => m[1]));
const USEFUL = ["title", "tip", "tip", "shot", "tip", "tip", "search"];
const count = (s) => String(s ?? "").split(/\s+/).filter(Boolean).length;
// Slides of words stay as long as they take to read, as in src/Posts.tsx.
const readFor = (f) => (f.kind === "tip" ? Math.max(3, 1 + count(`${f.text} ${f.line ?? ""}`) / 3.5) : f.kind === "title" && f.picture ? Math.max(3, 1 + count(`${f.text} ${f.sub ?? ""}`) / 3.5) : null);
const secondsOf = (f) => f.seconds ?? readFor(f) ?? SECONDS[f.kind] ?? BEAT;
const frames = (f) => Math.round(secondsOf(f) * FPS);

const spec = JSON.parse(readFileSync("public/posts.json", "utf8"));
const posts = spec.posts ?? [];
if (!posts.length) throw new Error("public/posts.json has no posts: write them first (routines/posts.md, step 4)");
const only = arg("post");
const picked = only ? posts.filter((p) => p.n === Number(only)) : posts;
if (!picked.length) throw new Error(`No post ${only} in public/posts.json`);

const problems = [];
for (const p of picked) {
  for (const [i, f] of (p.frames ?? []).entries()) {
    if (!KINDS.includes(f.kind)) problems.push(`post ${p.n} frame ${i + 1}: no frame kind "${f.kind}" (${KINDS.join(", ")})`);
  }
  if (!p.caption) problems.push(`post ${p.n}: no caption`);
  // An app's seven slides: the same checks as src/Posts.tsx, said before anything renders.
  if (p.format === "useful" && !p.topic) problems.push(`post ${p.n}: no topic, the situation in a few words for the top of every tip`);
  if (p.format === "useful" && (p.frames ?? []).map((f) => f.kind).join() !== USEFUL.join()) problems.push(`post ${p.n}: seven slides are ${USEFUL.join(", ")}, in that order`);
  for (const [i, f] of (p.frames ?? []).entries()) {
    if (f.kind === "tip" && (count(f.text) > 8 || count(f.line) > 8)) problems.push(`post ${p.n} frame ${i + 1}: a tip and its line have 8 words each at most`);
    // What a slide shows: a picture under the hook and an icon on each tip, so it is not seven slides of words.
    if (p.format === "useful" && f.kind === "title" && !f.picture) problems.push(`post ${p.n} frame ${i + 1}: the hook needs a picture under it, the reader's own moment`);
    if (p.format === "useful" && f.kind === "tip" && !f.icon) problems.push(`post ${p.n} frame ${i + 1}: a tip needs an icon (${[...ICONS].join(", ")}, or a file in public/)`);
    for (const [name, what] of [[f.icon, "icon"], [f.picture?.image, "picture"]]) if (name && !ICONS.has(name) && !existsSync(join("public", name))) problems.push(`post ${p.n} frame ${i + 1}: no ${what} called "${name}" (${[...ICONS].join(", ")}, or a file in public/)`);
    if (f.kind === "shot" && count(f.text) > 8) problems.push(`post ${p.n} frame ${i + 1}: the line over the screen has 8 words at most`);
    if (f.kind === "shot" && !existsSync(join("public", String(f.image)))) problems.push(`post ${p.n} frame ${i + 1}: public/${f.image} is not there`);
  }
}
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}

const slug = String(spec.product ?? "product").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "product";
const desktop = join(homedir(), "Desktop");
const out = resolve(arg("out") ?? (existsSync(desktop) ? join(desktop, `${slug}-posts-${spec.week ?? new Date().toISOString().slice(0, 10)}`) : "out/posts"));
mkdirSync(out, { recursive: true });
mkdirSync("out", { recursive: true });

const run = (args) => {
  const r = spawnSync("npx", ["remotion", ...args], { stdio: "inherit" });
  if (r.status !== 0) process.exit(r.status ?? 1);
};

const made = [];
for (const p of picked) {
  const props = resolve("out", `post-${p.n}.json`);
  writeFileSync(props, JSON.stringify({ post: p }));
  let at = 0;
  p.frames.forEach((f, k) => {
    const file = join(out, `post${p.n}-slide${k + 1}.png`);
    run(["still", "Post", file, `--props=${props}`, `--frame=${at + Math.floor(frames(f) * 0.75)}`]);
    made.push(file);
    at += frames(f);
  });
  const mp4 = join(out, `post${p.n}.mp4`);
  run(["render", "Post", mp4, `--props=${props}`, "--codec=h264", "--crf=18", "--enforce-audio-track"]);
  made.push(mp4);
  const caption = join(out, `post${p.n}-caption.txt`);
  writeFileSync(caption, `${p.caption}\n`);
  made.push(caption);
}
console.log(`\n${made.length} files in ${out}`);
