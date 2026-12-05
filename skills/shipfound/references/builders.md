# Site builders

On Webflow, Framer, WordPress, Wix, Shopify and Squarespace the pages are made in the builder's dashboard, so there is no pull request. The fix routine ("Site builders") makes each change there, in the founder's own logged-in browser, and stops before Publish or Save: the founder presses it. Then it is recorded as a site fix made without a PR and verified from the live site.

Where each change goes, checked against each builder's help pages in December 2026. Menus move: if a path is not where it says, search the builder's help for the setting, never guess, and say what you found. Where a builder cannot do something, say so plainly with the nearest thing it can (each section's **Cannot**).

Rules for every builder:

- Change only what the fix needs. Never touch theme, design, navigation or billing settings.
- Never install a plugin, app or integration without the founder's yes: name it, say why, wait.
- The tracking script's site key is public and goes in the head code. The site secret never goes into a builder: it is for server code, and a builder runs none.
- AI crawler hits need a Cloudflare Worker in front of the site (tracking.md, "Anything behind Cloudflare"), only when the domain's DNS is on Cloudflare. Without it, the script tag alone: visits, channels and goals all work.
- Paid plan gates are noted below. If the founder's plan lacks one, say which plan adds it and give the nearest free option; never upgrade for them.

## Wix

| Change | Where |
|---|---|
| Title and meta description | Pages & Menu, the page's ⋯, SEO basics (Studio: Pages, SEO Basics). Blog posts, products and events have their own SEO panels |
| Canonical | Same panel, Advanced SEO, Additional Tags, canonical, Edit |
| Head code (tracking script, site-wide JSON-LD) | Dashboard, Settings, Custom Code, + Add Custom Code, place in Head, all pages or chosen pages. Needs a Premium plan and a connected domain; the snippets are removed if the domain changes |
| Structured data per page | Page SEO, Advanced SEO, Structured Data Markup, + Add New Markup: JSON-LD under 7,000 characters. Wix already adds markup for blog posts, products, bookings, events, and LocalBusiness on the home page: add only what is missing |
| robots.txt | SEO settings, Tools and settings, Robots.txt Editor (the whole file) |
| Sitemap | Automatic at /sitemap.xml |
| llms.txt | SEO settings, Tools and settings, llms.txt: switch it on, then More Actions, Edit file. Paid plan and custom domain |
| Search Console or Bing verification | SEO settings, Tools and settings, Site Verification |
| Share image | The page's SEO panel, social share settings |

**Cannot:** edit the sitemap; serve other files at the root (an IndexNow key file: use sitemap submission in Search Console and Bing instead). Free plan: no site-wide head code, only per-page meta tags through Additional Tags.

## WordPress (self-hosted)

First check which SEO plugin is active (Plugins, Installed plugins): Yoast SEO, Rank Math, or neither. Work in the one that is there. With neither, the fix that needs one names Yoast or Rank Math (both free, both do titles, descriptions, robots.txt, sitemap and llms.txt) and waits for the founder's yes before installing.

| Change | Yoast SEO | Rank Math | Neither |
|---|---|---|---|
| Title and meta description | The post or page editor, Yoast box or sidebar: SEO title, Meta description. Defaults per type: Yoast SEO, Settings, Content types | The post editor, Rank Math meta box, General, Edit Snippet | Title from the theme; no description field: needs a plugin |
| Canonical | Automatic; override in the Yoast box, Advanced | Rank Math meta box, Advanced, Canonical URL (Advanced Mode) | Core prints a self canonical on posts and pages |
| Head code (tracking script, site-wide JSON-LD) | Not in Yoast: a snippet plugin (WPCode) with the founder's yes, or the theme's head if it has a field for it | Same | Same |
| Structured data | Automatic graph; the type per post in the Yoast box, Schema tab. Extra JSON-LD through head code | Schema tab, preset types (custom schema is Pro). Extra JSON-LD through head code | Head code |
| robots.txt | Yoast SEO, Tools, File editor (the whole file) | Rank Math, General Settings, Edit robots.txt (Advanced Mode) | A virtual file: a physical robots.txt at the root replaces it (host's file manager) |
| Sitemap | /sitemap_index.xml, on in Settings, Site features | /sitemap_index.xml, Sitemap Settings | /wp-sitemap.xml, built in |
| llms.txt | Settings, Site features, AI tools, llms.txt: switch on (refreshed weekly; a physical llms.txt stops it) | Dashboard, switch on the LLMS Txt module, General Settings, Edit llms.txt | Upload the file to the site root through the host's file manager |
| Verification | Settings, Site connections | General Settings, Webmaster Tools | A file at the root through the host, or a meta tag in head code |
| Share image | Yoast box, Social | Rank Math meta box, Social | Needs a plugin |

**Note:** A WordPress site whose theme or child theme is in a git repo is a code site: the trace finds it, and its theme changes ship as PRs.

## Webflow

| Change | Where |
|---|---|
| Title and meta description | Pages panel, the page's settings (gear), SEO settings. CMS template pages bind collection fields |
| Canonical | Page settings, SEO, Page canonical URL; the site-wide one in Site settings, SEO |
| Head code | Site-wide: Site settings, Custom code, Head code. Per page: Page settings, Inside head tag. 50,000 characters per field. Paid site plan or paid workspace |
| Structured data | Page settings, Schema markup (can bind CMS fields). Paid plan. Site-wide JSON-LD in head code |
| robots.txt | Site settings, SEO, Indexing (the whole file). Paid plan |
| Sitemap | Automatic at /sitemap.xml; Site settings, SEO, Sitemap. A page or CMS item is left out with its Sitemap indexing toggle |
| llms.txt | Site settings, SEO, LLMs.txt, Upload file (UTF-8, under 100 KB, served at the root) |
| Verification | Google: Site settings, SEO, Google site verification. Bing: its meta tag in head code |
| Share image | Page settings, Open Graph settings |

**Cannot:** serve other files at the root (an IndexNow key file: use sitemap submission instead).

## Framer

| Change | Where |
|---|---|
| Title and meta description | Site-wide: Site Settings, title and description. Per page: Page Settings, Title, Page Description. CMS pages take `{{Field}}` variables |
| Canonical | Automatic. The site's canonical URL is in Settings, Domains |
| Head code | Project Settings, Custom Code, Add Script: placement in the head, all pages or chosen pages |
| Structured data | JSON-LD through custom code (CMS variables such as `{{Title \| json}}`). Framer generates none itself |
| robots.txt | Automatic, every crawler allowed. A custom file: Site Settings, Hosting, Files, path `/` (Pro or Enterprise) |
| Sitemap | Automatic at /sitemap.xml; a page is left out with "Show page in search engines" off |
| llms.txt | Site Settings, Hosting, Files, upload llms.txt (Pro or Enterprise) |
| Root files (IndexNow key, verification file) | Site Settings, Hosting, Files, at `/` or `/.well-known/` (Pro or Enterprise) |
| Verification | Meta tag through custom code, or a root file as above |
| Share image | Page Settings, Page images, Social preview |

**Cannot:** a per-page canonical; a custom robots.txt or llms.txt below Pro.

## Shopify

Most head changes live in the theme code. Edit a copy first: Online Store, Themes, the live theme's ⋯, Duplicate; make the changes in the copy and have the founder preview it, then Publish it. That keeps the live store safe.

| Change | Where |
|---|---|
| Title and meta description | Online Store, Pages (or Products, Collections, Blog posts), the item, Search engine listing, Edit |
| Canonical | Theme code: `layout/theme.liquid` prints the canonical_url object |
| Head code | Themes, ⋯, Edit code, `layout/theme.liquid`, inside `<head>` |
| Structured data | Themes output Product and Article through the structured_data filter. Anything else as JSON-LD in the theme |
| robots.txt | Edit code, add the template `templates/robots.txt.liquid` |
| Sitemap | Automatic at /sitemap.xml |
| llms.txt | Served automatically. Customise with the template `templates/llms.txt.liquid` |
| Verification | Meta tag in `layout/theme.liquid`, or a DNS record |
| Share image | Products, collections and articles use their featured image; the store-wide one is Online Store, Preferences, Social sharing image |

**Cannot:** edit the sitemap; serve other files at the root; a share image per plain page without theme work.

## Squarespace

| Change | Where |
|---|---|
| Title and meta description | Pages, the page's gear, SEO: SEO Title, SEO Description |
| Head code | Site-wide: Website tools, Code Injection, Header. Per page: the page's gear, Advanced, Page Header Code Injection. Core, Plus or Advanced plan |
| Structured data | Built in for Organization, Website, LocalBusiness, blog posts, events and products (cannot be changed). More as JSON-LD through code injection |
| robots.txt | A toggle only: Crawlers, to block AI crawlers. Make sure it lets them in |
| Sitemap | Automatic at /sitemap.xml; "Hide page from search results" leaves a page out |
| llms.txt | Version 7.1: SEO settings, LLMS.txt tab; switch it on and write the text |
| Verification | Google: the Search Console connection in Analytics. Bing: its meta tag through code injection. Or a DNS record |
| Share image | The page's gear, Social, Alternate social sharing image |

**Cannot:** a canonical field; a custom robots.txt; edit the sitemap; serve files at the root.
