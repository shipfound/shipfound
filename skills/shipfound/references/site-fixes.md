# Site fixes

`site_fixes` ($0.02, so say the price in the same line) runs the AEO audit plus on-page checks (titles and descriptions, internal links, share images) and returns fix specs grouped by theme:

```json
[{ "id": "structured_data:/", "theme": "structured-data", "page": "/", "issue": "No Organization or SoftwareApplication markup", "evidence": "No application/ld+json on the page", "fix": { "summary": "Add Organization and SoftwareApplication JSON-LD", "code": "<script type=\"application/ld+json\">...</script>", "language": "html" } }]
```

Fixes already shipped are left out by the server, so never re-apply one from an older run. Input is `{ url?, training? }`: omit `url` for the whole site, pass one URL to audit a single page; `training` is the founder's answer on training crawlers (below). Call it once per command, not once per page.

## Order

1. Tracking, if not installed (see [tracking.md](tracking.md)). It is the first PR so the baseline of crawler hits and AI visits is on record before anything else ships.
2. Crawlability: robots rules for AI crawlers, sitemap, canonicals.
3. Metadata: titles and meta descriptions.
4. Structured data: Organization, SoftwareApplication, FAQ, Article.
5. llms.txt.
6. Internal links.
7. OG images.
8. Core Web Vitals quick wins.
9. Pricing and FAQ blocks that answer engines can quote.

## One PR per theme

Group the specs by `theme`. One branch and one PR per theme, never one giant PR and never one PR per page. Keep each PR under about 15 files; split a theme into "part 1" and "part 2" if it is larger. Ship one or two themes per fix run and stop to report; the founder reviews before you go on. Branch names and PR bodies: [pr-conventions.md](pr-conventions.md).

Before you open a PR:

- Reproduce the evidence (read the page source or fetch the live URL). If you cannot reproduce it, skip that spec and say so.
- Apply the smallest change that fixes it, in the framework's own idiom.
- Do not add dependencies without asking the founder. If a fix needs one (a sitemap plugin), say which and why, and wait.
- Run the project's build (`npm run build`, `pnpm build`, `hugo`) and its lint, typecheck or tests if there are any; for a server in another language, its own check (`php -l` on the changed files, the test suite). Then start it locally if you can and fetch the changed page to see the new head. A PR that does not build is not opened.

## Per framework

A site builder (Webflow, Framer, WordPress, Wix, Shopify, Squarespace) has no PR: see [builders.md](builders.md) and the fix routine's "Site builders".

### Next.js

- Metadata: `export const metadata` or `generateMetadata` in the route's `page.tsx` / `layout.tsx` (app router); `next/head` (pages router). Set `alternates.canonical`.
- Sitemap: `app/sitemap.ts` returning `MetadataRoute.Sitemap`; pages router: a static `public/sitemap.xml` or the existing `next-sitemap` config.
- Robots: `app/robots.ts` or `public/robots.txt`.
- Structured data: a `<script type="application/ld+json">` with `dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}` in the page or layout.
- llms.txt: `public/llms.txt`.
- OG images: `opengraph-image.tsx` (app router) or a static image plus `openGraph.images`.

### Astro

- Metadata: the shared layout's `<head>`, fed by props from each page.
- Sitemap: `@astrojs/sitemap` (a dependency: ask first) or a static `public/sitemap.xml`.
- Robots and llms.txt: `public/robots.txt`, `public/llms.txt`.
- Structured data: `<script type="application/ld+json" set:html={JSON.stringify(data)} />`.

### Nuxt

- Metadata: `useSeoMeta` / `useHead` in the page, or `app.head` in `nuxt.config`.
- Sitemap and robots: the existing `@nuxtjs/sitemap` / `@nuxtjs/robots` modules if present, else `public/robots.txt` and a server route for the sitemap.
- Structured data: `useHead({ script: [{ type: "application/ld+json", innerHTML: JSON.stringify(data) }] })`.
- llms.txt: `public/llms.txt`.

### SvelteKit

- Metadata: `<svelte:head>` in the page or `+layout.svelte`.
- Sitemap: `src/routes/sitemap.xml/+server.ts` returning XML.
- Robots and llms.txt: `static/robots.txt`, `static/llms.txt`.
- Structured data: `{@html '<script type="application/ld+json">' + JSON.stringify(data) + '</script>'}` inside `<svelte:head>`.

### Hugo

- Metadata: the head partial (`layouts/partials/head.html` or the theme's, copied into `layouts/` to override, never edited inside `themes/`).
- Sitemap: built in; check `sitemap` settings in the config.
- Robots: `enableRobotsTXT = true` plus `layouts/robots.txt`.
- Structured data: a `layouts/partials/schema.html` partial included from the head.
- llms.txt: `static/llms.txt`.

### Plain HTML

- Edit each page's `<head>`. If there are more than 10 pages with a shared header pattern, say so and propose a small build step only if the founder wants one.
- `sitemap.xml`, `robots.txt` and `llms.txt` at the web root.

### Server-rendered (any language)

Express, Koa, Fastify, Hono, PHP, CodeIgniter, Laravel, Rails, Django, Flask, Go, a custom build script. Start from `repo.pagesAt`, the files the trace found.

- Metadata and structured data: where the server writes `<head>`: the shared layout or template (an EJS, Handlebars, Pug, Blade, ERB, Jinja or Go template, a CodeIgniter view, a template string in a render function). If each page builds its own head, add the per-page values (title, description, canonical) where the route passes data to the template, never hard-coded in the shared layout.
- robots.txt, sitemap.xml and llms.txt: if the server already answers one of them (a route, or a file in the folder it serves as static), change that. Else add a file to the static folder it serves, or one route each next to the existing routes. A sitemap the server builds from its own routes or database beats a static list that goes stale.
- Follow the server's own style: its router, its module system, its template engine, its naming. No new framework, no new template engine.
- A server that also serves a client-rendered app (the marketing pages from the server, the app as an SPA): change only the server-rendered pages, and say which pages that is in the PR body.

### Single-page app (Vite, Create React App, Lovable)

The live HTML is the `index.html` shell, plus prerendered pages if the build has a prerender step.

- First check what a crawler gets: `curl -sL <page>` and look for the page's text. If it is there, the build prerenders: fix the head where the prerender step or the page components set it (react-helmet, `react-helmet-async`, `@unhead`, a per-route meta map) and check the built HTML after `npm run build`.
- If the raw HTML is only the shell, every route shares the shell's head: fix `index.html` (title, description, Organization or SoftwareApplication JSON-LD, canonical for the home page), and say in the PR body that search and AI crawlers see the same shell on every route. Adding a prerender step is a separate change with a dependency: say which and why, and wait for the founder.
- robots.txt, sitemap.xml and llms.txt: in `public/` (Vite and CRA copy it to the build root).
- On Lovable, the repo syncs both ways with the Lovable project: the PR goes to the connected GitHub repo as for any other stack, and the founder merges it there.

## Content rules for fixes

- **Robots and AI crawlers**: the robots fix's `code` is the whole corrected robots.txt: replace the file with it, in the framework's idiom (a static file, or the framework's robots route returning the same rules). It lets in the search and user-fetch crawlers that decide whether the product gets cited (OAI-SearchBot, ChatGPT-User, PerplexityBot, Perplexity-User, Claude-SearchBot, Claude-User, Googlebot, Bingbot), keeps the private paths the `*` group closes, and leaves every other rule as it was. Put its `note` (one line per crawler it changes) in the PR description. Training crawlers (GPTBot, ClaudeBot, Google-Extended, Applebot-Extended, meta-externalagent, CCBot, Bytespider) are the founder's call. While they have not answered, the fix carries `choices` (the whole file for `allow`, `block` and `keep`): ask as routines/fix.md step 5 says, use the file for their answer, and record the PR with `meta.training` set to it, so later checks follow it.
- **Structured data**: only facts that are true and on the page. Never add `AggregateRating`, `Review` or review counts unless the founder has real ones on the page. Prices must match the pricing page.
- **Titles and descriptions**: titles under 60 characters, descriptions under 160, written from what the page says. No keyword stuffing.
- **llms.txt**: a short Markdown file: product name, one-line description, then links to the key pages (docs, pricing, comparisons) with one line each. Only real URLs.
- **FAQ blocks**: only questions the product's own docs, support or pricing pages answer. Never invent answers.
- **Core Web Vitals**: quick wins only (image sizes and `loading`, font `display: swap`, removing an unused script). No refactors.

## Preview links

After pushing, find the preview: `gh pr checks <n>` or `gh pr view <n> --comments` (Vercel and Netlify bots comment with the URL). Put it in the PR body and in the terminal summary. If the hosting area is not green, say there is no preview and give the local command to check the change (`npm run dev`, then the path).

## After each PR

`record_action` with `module` FIXES, `kind` PR, the PR URL as `url`, the main changed page as `liveUrl`, and `meta: { theme, fixIds: [...], files: [...] }`. The state is CLAIMED. Then see [verification.md](verification.md).
