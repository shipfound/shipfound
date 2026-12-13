# The access audit

The first command, free, about 3 minutes. You check what the founder actually has, store it with `record_access`, and the server builds the plan only from what is open. A founder with no X account never gets X plays.

Work through the twelve areas (thirteen in an app space, with Apple Ads) in this order (local first, then the browser, then live fetches), and keep each check light: read, do not change anything. The audit never edits files, never opens PRs and never submits anything.

For each area decide:

- **green**: usable now.
- **amber**: usable with a caveat (a verified GSC property with no sitemap, Gmail on @gmail.com).
- **red**: blocked or absent.

Write `detail` as one or two plain sentences of what you saw (max 600 characters), and `fix` as the one action that turns it green (max 300 characters, empty when green). Put numbers and flags in `facts` (strings, numbers, booleans, null, or arrays of strings).

If you could not check an area (no browser tools, the founder skipped a sign-in), mark it amber, say "Not checked: <reason>" in `detail`, and make the fix the step that lets you check it. For the four browser areas (gsc, bing, x, social) without browser tools, the reason is "your browser is not connected" and the fix is connecting it (SKILL.md, "Hosts", the Browser row).

## 1. Repo (`repo`)

Local reads only.

- **Framework**: see "find where the pages are made" in SKILL.md. The quick hints first (`package.json`, `next.config.*`, `astro.config.*`, `nuxt.config.*`, `svelte.config.*`, `hugo.toml` / `config.toml` with `layouts/`, bare `.html`), else the trace from the live page to the files that make it. Record those files as `pagesAt`.
- **Content location**: where posts or docs live: `content/`, `src/content/`, `app/blog/`, `src/pages/blog/`, `posts/`, MDX folders. Record the path as `contentDir`.
- **Sitemap**: `public/sitemap.xml`, `app/sitemap.ts`, `@astrojs/sitemap`, `@nuxtjs/sitemap`, `next-sitemap`, Hugo's built-in. Confirm live: `curl -s -o /dev/null -w "%{http_code}" https://<domain>/sitemap.xml`.
- **Robots**: `public/robots.txt`, `app/robots.ts`, `static/robots.txt`. Live: `curl -s https://<domain>/robots.txt`. Note any `Disallow` for GPTBot, OAI-SearchBot, ChatGPT-User, PerplexityBot, ClaudeBot, Claude-SearchBot.
- **Structured data**: `grep -rl "application/ld+json"` in the source, and on the live home page.
- **llms.txt**: `public/llms.txt` or live `https://<domain>/llms.txt`.
- **Write access**: `gh repo view --json viewerPermission,defaultBranchRef` (ADMIN, MAINTAIN or WRITE means you can push a branch).
- **Branch protection**: `gh api repos/{owner}/{repo}/branches/{default}/protection` (404 means none; 403 means you cannot tell).
- **Other analytics** (also used by Tracking): grep for `googletagmanager`, `gtag(`, `plausible`, `posthog`, `umami`, `fathom`, `@vercel/analytics`.

Status: green when the trace found the files that make the pages and you can push a branch. Amber when found but you cannot push, or there is no git remote, or when nothing matched (the fix says the way forward: the builder's dashboard, or which repo builds the site). Red only when there is no repo at all to read. With no repo, the fix is always the way to one: "Start git in the site's folder" (a folder with no git), "Open the site's repo here, or connect GitHub in Settings" (the code is elsewhere), or "Changes go in <builder>'s dashboard" (a site builder).

Fill the top-level `repo` object too:

```json
{ "framework": "nextjs", "pagesAt": ["src/app/layout.tsx", "src/app/page.tsx"], "contentDir": "content/blog", "hasSitemap": true, "hasRobots": true, "hasStructuredData": false, "hasLlmsTxt": false, "canPush": true, "branchProtected": true, "otherAnalytics": ["ga4"] }
```

`framework` is one of: nextjs, astro, nuxt, sveltekit, hugo, html, remix, gatsby, server, spa, webflow, framer, wordpress, wix, shopify, squarespace, other. For server and spa, add `renderer` in one word (express, codeigniter, laravel, rails, django, vite, cra). "other" means nothing matched.

## 2. Hosting (`hosting`)

- Files: `vercel.json`, `.vercel/project.json`, `netlify.toml`, `railway.json`, `railway.toml`, `wrangler.toml`, a `Dockerfile` with a deploy workflow.
- Preview deploys: `gh api "repos/{owner}/{repo}/deployments?per_page=10" --jq '.[].environment'` and look for `Preview`; or read the last merged PR's comments (`gh pr view <n> --comments`) for a Vercel or Netlify preview link.

Green: previews appear on PRs. Amber: a host is configured but no preview seen. Red: no host found. Facts: `{ host: "vercel", previews: true }`.

## 3. Google Search Console (`gsc`)

In the browser, open https://search.google.com/search-console. Read only.

- Is there a property for the domain (Domain property or the https URL prefix), and is it verified?
- Sitemaps page: submitted, and the last read status.
- Pages report: the count of not-indexed pages and the top two reasons.

Green: verified, sitemap read with Success. Amber: verified, no sitemap or errors. Red: no property. Facts: `{ verified: true, sitemapSubmitted: false, notIndexed: 14 }`.

## 4. Bing Webmaster Tools (`bing`)

In the browser, open https://www.bing.com/webmasters. Read only.

- Site added and verified, sitemap submitted.
- IndexNow: look for a key file in the repo (a 32-character hex `.txt` at the public root whose content is its own name) and confirm it is live.

Green: verified, sitemap and IndexNow key live. Amber: verified, one missing. Red: site not added. Bing's index feeds ChatGPT search, so say so when it is red.

Verified: offer once to connect Bing's API, so Shipfound reads daily which pages Bing has (routines/index.md, "Bing, connected"). The founder makes the key under Settings, API access and pastes it; `bing_connect` stores it. Facts: add `apiConnected: true` once it is.

## 5. Gmail (`gmail`)

Call `mail_setup`: it holds the address outreach goes from, which may not be the Gmail the connector reads. With none set and a Gmail connector connected, find the founder's sending address (for example from one recent sent message), read nothing else, and ask whether outreach should go from it or from another address on the product's domain; pass the answer to `mail_setup` as `address`.

Green: the sending address is on a custom domain and `mail_setup` says `ready`. Amber: a mailbox the founder uses, but on @gmail.com (many directories reject it) or not ready (no mailbox that can send, or SPF, DKIM or DMARC missing); the fix is "Set up your company address" (references/mail-setup.md). Red: no connector and no sending address; the fix is "Connect Gmail: a Gmail connector in Claude, or a Gmail plugin in Codex, or set a company address". Facts: `sender`, `provider`, `ready`.

## 6. Reddit (`reddit`)

One question to the founder, nothing else. Do not open Reddit, do not fetch it and do not ask for a username: Claude cannot open Reddit, in the browser or by fetch.

Ask: "Do you have a Reddit account you would post from? Yes or no." Then say in one line why it is a question and not a check: Shipfound writes the Reddit posts and replies, and the founder posts them by hand (SKILL.md, "Reddit: you post it").

Green: yes. Red: no; the fix is "Make a Reddit account if your buyers are there. Nothing else in the plan needs one." Facts: `{ hasAccount: true }`.

Never upvote, comment or post during the audit.

## 7. X (`x`)

In the browser, open https://x.com/home. If logged in, read the profile: joined date, followers, date of the last post. Then open https://x.com/compose/articles: the Articles editor (a Write button, or your drafts) means the account has X Premium, which Articles need; an offer to subscribe means it does not.

Green: logged in, account older than 30 days, posted in the last 30 days. Amber: new or quiet. Red: not logged in or no account. Facts: `{ handle, accountAgeDays, followers, daysSinceLastPost, premium }`, with `handle` without the @ (boost reads it) and `premium` true or false (the notes routine writes an X Article with it, a thread without; leave it out when the page did not say).

## 8. TikTok and Instagram (`social`)

In the browser. Read only: never sign up, follow, like or change a setting here. Ask once whose accounts the posts go out from: the product's, or the founder's own when they build in public.

- **Exists**: open https://www.tiktok.com and https://www.instagram.com. Logged in, open the profile and note the handle. Not logged in, ask the founder whether they have an account there and its handle, and open its public profile (`https://www.tiktok.com/@<handle>`, `https://www.instagram.com/<handle>/`). No account: say so and move on.
- **Business or Creator**: TikTok's Settings and privacy, Account (a Business account says so); Instagram's Settings, "Account type and tools" (a Professional account has the professional dashboard on its profile).
- **The profile**: a profile photo that is not the default, a bio, and a link in the bio. Open the link: does it go to the site or the App Store listing, and does it carry its tags (`utm_source` or `ct=sf-social-`)?
- **Ads**: Instagram connected to a Meta business portfolio or Page (Meta Business Suite settings, Instagram accounts), which the boost needs for Instagram ads; TikTok added to a TikTok Business Center (https://business.tiktok.com, Assets, TikTok accounts), which Spark Ads need. Not signed in there: leave the fact out.

Green: both accounts exist, each Business or Creator with a photo, a bio and a link to the product. Amber: one of them, or a profile not finished. Red: neither. The fix: "Start them with the Shipfound social setup: your agent opens each signup and fills the profile, you press create." Facts, each handle without the @ and null when there is no account, a fact left out when the page did not say: `{ whose: "product", tiktok: "acme.app", tiktokBusiness: true, tiktokPhoto: true, tiktokBio: true, tiktokLink: "https://acme.com/?utm_source=tiktok", tiktokLinkOk: true, tiktokBusinessCenter: false, instagram: null, instagramProfessional: false, instagramPhoto: false, instagramBio: false, instagramLink: null, instagramMeta: false }`. `tiktokLinkOk` and `instagramLinkOk` say whether the link opens the site or the App Store.

## 9. GitHub (`github`)

- `gh auth status`.
- Relevant awesome lists: `gh search repos "awesome <category>" --sort stars --limit 10`. For the top 3, check whether the product is already listed: `gh api repos/{owner}/{repo}/readme --jq .content | base64 -d | grep -i <domain>`. A list also counts as done when `shipped` (module LISTINGS) has it or the founder has an open or merged PR or issue there (`gh search prs --author @me --json repository,state`), including a sister list (awesome-remote-mcp-servers stands for awesome-mcp-servers). Leave those out of `lists`, and never carry a "not listed" line over from an older audit without checking again.

Green: authed and at least one relevant list where the product is not yet listed. Amber: authed, no fitting list. Red: `gh` missing or not authed. Facts: `{ authed: true, lists: ["owner/awesome-x"] }`.

## 10. Tracking (`tracking`)

- Repo: `t.shipfound.co/t.js`, `data-site="sf_`, `@shipfound/next`, `/t/crawler`, `x-shipfound-secret`.
- Live: `curl -s https://<domain>/ | grep -o 'data-site="sf_[^"]*"'`.
- If `workspace` shows a site, call `tracking_check` (free) for events and crawler hits seen.
- Other analytics found under Repo.

Green: script live, crawler beacon installed, and `tracking_check` has seen a real event, a crawler hit and a goal. Amber: partly installed. Red: nothing installed; the fix is "Run the Shipfound fix; tracking is the first PR". Facts: `{ script: false, beacon: false, otherAnalytics: ["ga4"] }`.

## 11. Product assets (`assets`)

Check the repo and the live site for: a logo (SVG or 512 px PNG), at least 2 screenshots, a description of 160 characters or fewer (the home page meta description is a start), a pricing page (`/pricing` returns 200), an OG image (`og:image` present and returns 200), and a privacy page (`/privacy` returns 200).

Green: all six. Amber: three to five. Red: fewer than three. Facts: `{ logo: true, screenshots: 0, description160: true, pricing: true, ogImage: false, privacy: true }`.

## 12. Marketplace fit (`marketplace`)

Repo scan for: a public API (`openapi.*`, documented `/api/` routes), an MCP server (`@modelcontextprotocol/sdk` or an `/mcp` route; "remote-mcp" when it is hosted at a URL users connect to), integrations (Slack, Zapier, HubSpot, Shopify (`shopify.app.toml`), WordPress (a plugin header `Plugin Name:`), Webflow, Framer, Notion (a public OAuth integration), Figma (`manifest.json` with `api` and `editorType`), Raycast (`package.json` with the Raycast schema), Atlassian (`manifest.yml` for Forge), n8n (an `n8n-nodes-*` package)), a Chrome extension (`manifest.json` with `manifest_version`), a VS Code extension (`engines.vscode` in a package.json).

Green: at least one fits; list which. Amber: none fit; the fix is "Nothing to do unless you ship an API, an MCP server or an extension", and the plan will skip marketplaces. Facts: `{ fits: ["mcp", "remote-mcp", "chrome", "shopify"] }`. Only what the repo really has: a store is listed where the integration exists.

## 13. Apple Ads (`apple_ads`), app spaces only

Only when `workspace` says the space is an app (`kind: "app"`); a website's audit never checks it. Call `ads_review` (free): `connected: true` means the API connection works. Without it, open ads.apple.com in the founder's Chrome: is there an account, does it run a campaign for this app, and does each one serve (a status "On hold" or "Campaign on hold" does not). Read only: never invite a user or press Save.

Green: connected, and every running campaign serves. Amber: an account without the connection (the fix: "Start Apple Ads: the connections first, about 5 minutes each, walked in your Chrome (/shipfound:aso ads connect)"), or a campaign on hold (the fix: the hold's reason and what lifts it). Red: no Apple Ads account; the fix is "Grow proposes the first campaign once you start an account at ads.apple.com." Facts: `{ connected: false, account: true, campaigns: 2, onHold: 1 }`.

## Calling record_access

One call with all twelve areas you checked (thirteen in an app space):

```json
{
  "areas": [
    { "id": "repo", "status": "green", "detail": "Next.js 15 app router. Posts in content/blog. Sitemap and robots live; no structured data, no llms.txt. You can push; main is protected.", "fix": "", "facts": { "framework": "nextjs" } },
    { "id": "gsc", "status": "amber", "detail": "Domain property verified. No sitemap submitted; 14 pages not indexed, mostly 'Discovered, currently not indexed'.", "fix": "Submit https://example.com/sitemap.xml in Search Console (the Shipfound index routine does it).", "facts": { "verified": true, "sitemapSubmitted": false, "notIndexed": 14 } }
  ],
  "repo": { "framework": "nextjs", "pagesAt": ["src/app/layout.tsx", "src/app/page.tsx"], "contentDir": "content/blog", "hasSitemap": true, "hasRobots": true, "hasStructuredData": false, "hasLlmsTxt": false, "canPush": true, "branchProtected": true, "otherAnalytics": [] },
  "client": "claude-code"
}
```

Area ids: repo, hosting, gsc, bing, gmail, reddit, x, social, github, tracking, assets, marketplace, and apple_ads in an app space only. Use `"client": "codex"` when running in Codex.

## The Access Card in the terminal

After `record_access`, print a short card: the headline ("7 of 12 open, 3 amber, 2 red"), one line per area as `[green] Repo: Next.js, can push`, and under each amber or red line its fix. Then the results app link.
