#!/usr/bin/env node
// What the agent recreates the video from, read by Playwright: the brand from
// the landing page, and reference shots of the real product. The video never
// shows these shots: each scene is the screen rebuilt in HTML and animated
// (src/scenes/). The shots and their text are what the rebuild copies.
//
//   node capture.mjs [shots.json]
//
// shots.json lists the screens to copy, each reached by a few steps in one
// browser session (so a login in the first shot holds for the rest):
//
//   {
//     "base": "https://app.example.com",
//     "brand": { "url": "https://example.com" },
//     "login": { "url": "/login", "until": "text=Projects" },
//     "shots": [{ "name": "1", "steps": [{ "goto": "/projects/new" }] }]
//   }
//
// `login`: a browser window opens on that page, the founder signs in by hand
// (up to 5 minutes), and the shots run once `until` is on screen. Their
// password never passes through the agent or a file. A local app with seed
// data can use fill steps instead, a value starting with $ read from the
// environment.
//
// Steps: goto, click, fill [selector, value], press [selector, key], hover,
// scroll (a selector to bring to the middle of the screen), waitFor (a
// selector), wait (ms). `hide` removes banners from every shot.
//
// The brand comes from the landing page (`brand.url`, default the site root
// of `base`): the logo as the site header shows it (a transparent PNG;
// "logo": "<selector>" when it picks the wrong element), the font files its
// headings and body text use, and its background, text, muted and accent
// colors. Also the square mark (the touch icon), the other strong colors its
// pages use, its buttons' corners and its headings' letter spacing: what the
// ad library (src/library/) dresses an ad in.
//
// An iOS app: "brand": { "app": "<App Store id>" } reads its icon and the
// icon's colors from the App Store (add "country" when it is not sold in the
// US). With a landing page too ("url"), the page gives the fonts and colors
// and the store the icon. With no page, fonts are not in the store: take them
// from the app's own source, into public/brand/ and brand.json.
//
// Writes public/brand/ (brand.json, logo.png and the fonts), which the video
// uses, and ref/<name>.png and ref/<name>.txt (the screen's text), which the
// agent reads. With no shots (a CLI, an agent in a terminal), only the brand.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { chromium } from "playwright";

const file = process.argv[2] ?? "shots.json";
const spec = JSON.parse(readFileSync(file, "utf8"));
const viewport = spec.viewport ?? { width: 1160, height: 900 };
const OUT = "ref";
const BRAND = "public/brand";
mkdirSync(OUT, { recursive: true });
mkdirSync(BRAND, { recursive: true });

const value = (v) => {
  if (typeof v !== "string" || !v.startsWith("$")) return v;
  const env = process.env[v.slice(1)];
  if (env === undefined) throw new Error(`${v} is not set in the environment`);
  return env;
};
const url = (u) => new URL(u, spec.base).toString();

const browser = await chromium.launch({ headless: !spec.login });

/** Whether a CSS unicode-range ("u+0000-00ff", "u+00??", "U+0041") includes a code point. */
const covers = (range, cp) =>
  range.split(",").some((part) => {
    const m = /u\+([0-9a-f?]+)(?:-([0-9a-f]+))?/i.exec(part.trim());
    if (!m) return false;
    const lo = parseInt(m[1].replace(/\?/g, "0"), 16);
    const hi = m[2] ? parseInt(m[2], 16) : parseInt(m[1].replace(/\?/g, "f"), 16);
    return cp >= lo && cp <= hi;
  });

const channels = (c) => (c.startsWith("#") ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) : c.match(/\d+/g).slice(0, 3).map(Number));
/** Colors in order, without near doubles, at most six. */
const distinct = (list) => {
  const out = [];
  for (const c of list) if (out.every((o) => Math.hypot(...channels(o).map((v, i) => v - channels(c)[i])) > 60)) out.push(c);
  return out.slice(0, 6);
};

/** The square mark as public/brand/mark.png, and its strong colors by how much of it they cover. */
async function saveMark(p, brand, href) {
  const r = await p.request.get(href).catch(() => null);
  if (!r?.ok()) return;
  const type = (r.headers()["content-type"] ?? "image/png").split(";")[0];
  const q = await p.context().newPage();
  try {
    const got = await q.evaluate(async (src) => {
      const img = new Image();
      img.src = src;
      await img.decode();
      const c = document.createElement("canvas");
      c.width = c.height = 512;
      const x = c.getContext("2d");
      x.drawImage(img, 0, 0, 512, 512);
      const d = x.getImageData(0, 0, 512, 512).data;
      const seen = new Map();
      for (let i = 0; i < d.length; i += 16) {
        const [r, g, b, a] = [d[i], d[i + 1], d[i + 2], d[i + 3]];
        const hi = Math.max(r, g, b);
        if (a < 200 || hi < 60 || (hi - Math.min(r, g, b)) / hi < 0.35) continue;
        const key = [r, g, b].map((v) => v >> 5).join();
        const s = seen.get(key) ?? [0, 0, 0, 0];
        s[0] += r; s[1] += g; s[2] += b; s[3] += 1;
        seen.set(key, s);
      }
      const total = (512 * 512) / 4;
      // A mark with see-through ground (letters, a symbol) goes on white with room around it: on a dark scene it would vanish.
      let solid = 0;
      for (let i = 3; i < d.length; i += 16) solid += d[i] > 200 ? 1 : 0;
      if (solid < total * 0.75) {
        x.fillStyle = "#ffffff";
        x.fillRect(0, 0, 512, 512);
        x.drawImage(img, 56, 56, 400, 400);
      }
      return { png: c.toDataURL("image/png"), square: Math.abs(img.naturalWidth - img.naturalHeight) <= 2, colors: [...seen.values()].filter((s) => s[3] > total * 0.015).sort((m, n) => n[3] - m[3]).map((s) => "#" + s.slice(0, 3).map((v) => Math.round(v / s[3]).toString(16).padStart(2, "0")).join("")) };
    }, `data:${type};base64,${(await r.body()).toString("base64")}`);
    if (!got.square) return;
    writeFileSync(`${BRAND}/mark.png`, Buffer.from(got.png.split(",")[1], "base64"));
    brand.mark = "brand/mark.png";
    brand.palette = distinct([...brand.palette, ...got.colors]);
  } catch {
    // An icon the browser cannot draw: the ad shows the product's first letter instead.
  } finally {
    await q.close();
  }
}

/** An iOS app's icon and name from the App Store. `whole`: also its colors, when there is no landing page to read them from. */
async function readStore(p, brand, whole = true) {
  const r = await p.request.get(`https://itunes.apple.com/lookup?id=${encodeURIComponent(spec.brand.app)}&country=${encodeURIComponent(spec.brand.country ?? "us")}`);
  const app = r.ok() ? (await r.json()).results?.[0] : null;
  if (!app) throw new Error(`No app ${spec.brand.app} on the App Store${spec.brand.country ? ` in ${spec.brand.country}` : " in the US; set brand.country"}`);
  brand.app = { id: String(spec.brand.app), name: app.trackName };
  await saveMark(p, brand, app.artworkUrl512 ?? app.artworkUrl100);
  if (!whole) return;
  const [accent] = brand.palette;
  if (accent) brand.colors = { bg: "#ffffff", fg: "#17181a", accent, accentFg: "#ffffff" };
  // iOS buttons are round, and the store shows no font.
  brand.round = 0.8;
}

/** The landing page's logo, fonts and colors, into public/brand/. */
async function readBrand() {
  const appOnly = Boolean(spec.brand?.app && !spec.brand.url);
  const site = appOnly ? `https://apps.apple.com/app/id${spec.brand.app}` : (spec.brand?.url ?? new URL("/", spec.base).toString());
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 4, colorScheme: spec.colorScheme ?? "light" });
  const p = await ctx.newPage();
  const brand = { site, colors: {}, fonts: {}, logo: null, mark: null, palette: [] };
  try {
    if (appOnly) {
      await readStore(p, brand);
      return;
    }
    await p.goto(site, { waitUntil: "networkidle", timeout: 45_000 });
    await p.evaluate(() => document.fonts.ready);

    const found = await p.evaluate(() => {
      const visible = (e) => {
        const r = e.getBoundingClientRect();
        const cs = getComputedStyle(e);
        return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none" && r.top < innerHeight;
      };
      const clear = (c) => !c || c === "transparent" || /rgba\(.*,\s*0\)$/.test(c);
      const bg = [document.body, document.documentElement].map((e) => getComputedStyle(e).backgroundColor).find((c) => !clear(c)) ?? "rgb(255, 255, 255)";
      const h1 = document.querySelector("h1");
      const para = [...document.querySelectorAll("main p, p")].find(visible);
      const cta = [...document.querySelectorAll("main a, main button, header a, a, button")].find((e) => visible(e) && !clear(getComputedStyle(e).backgroundColor) && getComputedStyle(e).backgroundColor !== bg);
      // The strong colors of the page's own blocks, by the area they cover: grounds, buttons and bands, never a photo's.
      const area = new Map();
      for (const e of document.querySelectorAll("body *")) {
        const c = getComputedStyle(e).backgroundColor;
        const m = /rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)/.exec(c);
        if (!m || (m[4] !== undefined && Number(m[4]) < 0.9)) continue;
        const v = [1, 2, 3].map((i) => Number(m[i]));
        const hi = Math.max(...v);
        if (hi < 60 || (hi - Math.min(...v)) / hi < 0.35) continue;
        const r = e.getBoundingClientRect();
        const key = `rgb(${v.join(", ")})`;
        area.set(key, (area.get(key) ?? 0) + r.width * r.height);
      }
      const spacing = h1 ? parseFloat(getComputedStyle(h1).letterSpacing) / parseFloat(getComputedStyle(h1).fontSize) : NaN;
      const corner = cta ? parseFloat(getComputedStyle(cta).borderTopLeftRadius) / (cta.getBoundingClientRect().height / 2) : NaN;
      const icons = [...document.querySelectorAll('link[rel="apple-touch-icon"], link[rel="apple-touch-icon-precomposed"], link[rel~="icon"]')].map((l) => ({ href: l.href, touch: l.rel.startsWith("apple"), size: parseInt(l.getAttribute("sizes") ?? "", 10) || (/svg/.test(l.type + l.href) ? 512 : 0) }));
      const family = (e) => (e ? getComputedStyle(e).fontFamily.split(",")[0].trim().replace(/^["']|["']$/g, "") : null);
      return {
        colors: {
          bg,
          fg: h1 ? getComputedStyle(h1).color : getComputedStyle(document.body).color,
          muted: para ? getComputedStyle(para).color : null,
          accent: cta ? getComputedStyle(cta).backgroundColor : null,
          accentFg: cta ? getComputedStyle(cta).color : null,
        },
        heading: family(h1),
        body: family(para ?? document.body),
        weights: { heading: h1 ? getComputedStyle(h1).fontWeight : "700", body: para ? getComputedStyle(para).fontWeight : "400" },
        sheets: [...document.querySelectorAll('link[rel="stylesheet"]')].map((l) => l.href),
        inline: [...document.querySelectorAll("style")].map((s) => s.textContent ?? ""),
        palette: [...area].filter(([, a]) => a > 1500).sort((a, b) => b[1] - a[1]).map(([c]) => c),
        track: Number.isFinite(spacing) ? Math.round(spacing * 1000) / 1000 : 0,
        round: Number.isFinite(corner) ? Math.round(Math.min(1, corner) * 100) / 100 : null,
        icon: icons.sort((a, b) => Number(b.touch) - Number(a.touch) || b.size - a.size)[0]?.href ?? null,
      };
    });
    brand.colors = Object.fromEntries(Object.entries(found.colors).filter(([, v]) => v));
    brand.track = found.track;
    if (found.round !== null) brand.round = found.round;
    if (spec.brand?.app) await readStore(p, brand, false);
    else if (found.icon) await saveMark(p, brand, found.icon);
    // The mark's colors lead: they are the brand even when the page is mostly black on white.
    brand.palette = distinct([...brand.palette, ...found.palette]);

    // Every @font-face the page loads, from its stylesheets and inline styles.
    const css = [...found.inline.map((text) => ({ text, base: site }))];
    for (const href of found.sheets) {
      const r = await p.request.get(href).catch(() => null);
      if (r?.ok()) css.push({ text: await r.text(), base: href });
    }
    const faces = [];
    for (const { text, base } of css) {
      for (const block of text.match(/@font-face\s*{[^}]*}/g) ?? []) {
        const prop = (name) => new RegExp(`${name}\\s*:\\s*([^;}]+)`).exec(block)?.[1]?.trim();
        const fam = prop("font-family")?.replace(/^["']|["']$/g, "");
        const src = prop("src") ?? "";
        const urls = [...src.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)\s*format\(\s*["']?([\w-]+)/g)].map((m) => ({ url: m[1], format: m[2] }));
        const plain = urls.length ? urls : [...src.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)].map((m) => ({ url: m[1], format: "" }));
        const pick = plain.find((u) => /woff2/.test(u.format) || /\.woff2/.test(u.url)) ?? plain[0];
        if (!fam || !pick || pick.url.startsWith("data:")) continue;
        const range = prop("unicode-range")?.replace(/}$/, "");
        // Latin only: a family split by unicode-range keeps the block with basic letters.
        if (range && !covers(range, 0x41)) continue;
        faces.push({ family: fam, weight: prop("font-weight") ?? "400", style: prop("font-style") ?? "normal", url: new URL(pick.url, base).toString() });
      }
    }
    for (const role of ["heading", "body"]) {
      const fam = found[role];
      const mine = faces.filter((f) => f.family === fam && f.style === "normal");
      if (!fam || !mine.length) continue;
      const files = [];
      for (const [i, f] of mine.entries()) {
        const r = await p.request.get(f.url).catch(() => null);
        if (!r?.ok()) continue;
        const ext = /\.(woff2?|ttf|otf)(\?|$)/.exec(f.url)?.[1] ?? "woff2";
        const name = `brand/${role}-${i}.${ext}`;
        writeFileSync(`public/${name}`, await r.body());
        files.push({ file: name, weight: f.weight });
      }
      if (files.length) brand.fonts[role] = { family: fam, weight: found.weights[role], files };
    }

    // The logo as the header shows it: the link home, else the first image or svg in the header.
    const sel = spec.brand?.logo ?? 'header a[href="/"], nav a[href="/"], header [class*="logo" i], header svg, header img, a[href="/"] img, a[href="/"] svg';
    const logo = p.locator(sel).first();
    if (await logo.count()) {
      const box = await logo.boundingBox();
      if (box && box.width > 8 && box.height > 8 && box.height < 200) {
        await logo.screenshot({ path: `${BRAND}/logo.png`, omitBackground: true });
        brand.logo = { file: "brand/logo.png", width: box.width, height: box.height };
      }
    }
  } finally {
    await ctx.close();
    writeFileSync(`${BRAND}/brand.json`, JSON.stringify(brand, null, 2));
  }
  const f = brand.fonts;
  console.log(`brand from ${site}: logo ${brand.logo ? `${Math.round(brand.logo.width)}x${Math.round(brand.logo.height)}` : "not found"}, heading font ${f.heading?.family ?? "not found"} (${f.heading?.files.length ?? 0} files), body font ${f.body?.family ?? "not found"}, colors ${JSON.stringify(brand.colors)}, mark ${brand.mark ?? "not found"}, other colors ${brand.palette.join(", ") || "none"}`);
}

const context = await browser.newContext({ viewport, deviceScaleFactor: 2, colorScheme: spec.colorScheme ?? "light", reducedMotion: "reduce" });
const page = await context.newPage();

try {
  await readBrand();
  if (spec.login) {
    await page.goto(url(spec.login.url), { waitUntil: "domcontentloaded" });
    console.log("Sign in in the browser window that just opened. The shots start once you are in.");
    await page.locator(spec.login.until).first().waitFor({ timeout: 300_000 });
  }
  for (const shot of spec.shots ?? []) {
    for (const step of shot.steps ?? []) {
      if (step.goto) await page.goto(url(step.goto), { waitUntil: "networkidle", timeout: 45_000 });
      else if (step.click) await page.locator(step.click).first().click();
      else if (step.fill) await page.locator(step.fill[0]).first().fill(value(step.fill[1]));
      else if (step.press) await page.locator(step.press[0]).first().press(step.press[1]);
      else if (step.hover) await page.locator(step.hover).first().hover();
      else if (step.scroll) await page.locator(step.scroll).first().evaluate((e) => e.scrollIntoView({ block: "center" }));
      else if (step.waitFor) await page.locator(step.waitFor).first().waitFor({ timeout: 30_000 });
      else if (step.wait) await page.waitForTimeout(step.wait);
    }
    await page.waitForLoadState("networkidle").catch(() => {});
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(600);
    const css = (spec.hide ?? []).map((sel) => `${sel} { display: none !important; }`).join("\n");
    await page.screenshot({ path: `${OUT}/${shot.name}.png`, style: css, animations: "disabled" });
    writeFileSync(`${OUT}/${shot.name}.txt`, await page.evaluate(() => document.body.innerText));
    console.log(`ref ${shot.name}: ${page.url()}`);
  }
} finally {
  await browser.close();
}

console.log(`${(spec.shots ?? []).length} reference shots in ${OUT}/`);
