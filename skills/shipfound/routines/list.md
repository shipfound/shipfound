# Routine: list

Listings on directories, marketplaces and, when the founder asks, review sites, filled in the founder's browser for them to submit, one after another.

Follow [../references/verification.md](../references/verification.md).

Input: an optional site the founder named, "marketplaces", or "badge" (go straight to "The Shipfound badge" below).

## Procedure

1. Call `workspace` with `repo` and `access`. Read the assets and marketplace areas. If the assets area is red (no logo, no 160-character description, no screenshots), fix that first: list what is missing and stop.
2. Targets: the site the founder named; for marketplaces (the input says so, or the founder picked the marketplaces move), call `listing_targets` with `marketplaces: true` (free): the MCP registries, plugin lists, extension stores and awesome lists the product fits, minus what is recorded; else call `listing_targets` (free) for the next directories, free to list, open to this kind of product, not already listed, ranked first by how often the AI answers to this product's own buyer questions cite them (`citedForYou`; say it on the line when it is above 0), then by how often AI answers cite them in general. Offer only what it returns, never a site or list from memory, and never ask the founder whether they already did one of them: what is recorded is already left out (SKILL.md, "Done is done"). Review profiles (G2, Capterra) only when the founder asks: pass `include: ["review"]`, and say why they are different (they need real customer reviews). Launch boards (Product Hunt, DevHunt, Show HN, Indie Hackers) are not listings: a launch is a post with a day attached, so it is the launch routine. Show the list with each one's note, and its link when known: "dofollow, live in about 3 days, DR 71" from `dofollow`, `liveDays` and `dr`. Where `pricing` is `conditional`, say what the free plan asks for on the founder's site (a link or badge in the footer) before they pick. Ask which to do, or all of them in order. If the founder says one is already done, `record_action` it now (step 5) and move on.
3. For each chosen site, in the founder's browser: open the claim or submit page, fill every field from the founder's own site and assets (name, URL, 160-character description, category, pricing, logo, screenshots). If a login is needed, ask the founder to sign in. Never create an account for them.
   - A marketplace target with a `tip`: write the listing by it. Store search reads the name first, so the name starts with the search people type, then the product's name. The first line says what it does and for whom, plainly, because store assistants (Shopify's Sidekick, ChatGPT, Claude) repeat it.
   - An iOS app with no website of its own: the targets are places that take an app (directories, review sites, lists kept for one kind of app), picked for its App Store category and its country. Fill each from the App Store listing and the app's page on shipfound.site: the app's name, its App Store link (the tagged one from `app_site` when the provider token is saved), the page's description, the category, the price, the icon and the screenshots. Where a field asks for a website, give the shipfound.site address. A target's `note` says what it takes, the way in and any catch, as read on the date it gives: read the page again before acting, since a queue, a price or an address changes. Skip a target whose note rules the app out (a kind of app it is not, a country it is not sold in), and say why. Where the way in is an address to write to, read it off the page, draft a short personal note in the founder's Gmail and leave it for them to send. Where it is a contact form, give the founder the message to paste and send themselves: never fill a contact form with their name and email on someone else's site. Never pay to be listed sooner. Never pay for a review, never agree to a review in exchange for a badge or a rating, and say so if a form turns out to ask for either.
   - An integration store or an agent directory lists what exists: never submit an integration, app or connector the product does not have. When the founder wants one built, that is the build routine.
   - An agent directory (the Claude connectors directory, the ChatGPT apps directory): its note names what the review asks for (a privacy policy URL, test prompts, a demo video, one-click OAuth). Check each is ready before filling the form; say what is missing first.
4. **Stop before submit.** Tell the founder which button to press. They submit.
5. When the founder says it is submitted, call `record_action` with `module` LISTINGS, `kind` LISTING, `url` the listing page (or the submission confirmation URL until the listing exists), `liveUrl` the product URL it should link to, `meta: { site }` (the directory's host, or the target's `key`; for a GitHub list `github.com/owner/repo`). `verify` comes later, once the listing is live.
6. Go straight to the next one on the list: "Next: SaaSHub. Fill it now?" Keep going one after another until the list is done or the founder stops; when it is done, offer `listing_targets` again for the next batch.
7. Awesome lists (the `github: true` targets): prepare the fork, branch and one-line entry, and give the founder the `gh pr create` command to run (or the issue link, when the target's note says the list takes suggestions by issue). Record it once they have opened it, with `url` the PR or issue. Opening a PR on someone else's repository is posting in public, so the founder runs it.
8. When the batch is done or the founder stops, the hand-over (SKILL.md): offer the next move.

## The Shipfound badge

Every product on Shipfound has a free page on shipfound.co/startups. The badge on the founder's site moves it to the top for as long as it is up.

1. Call `startup_page`. If its `next` says the page is off, not listed yet, or the badge is already live, say that in one line and stop.
2. Pick the badge that fits the footer's background: `badge.light` on a light one, `badge.dark` on a dark one. Use the HTML as it is; only change its syntax to the site's (JSX, Vue, a template). Keep the link address and the image address. The founder may add `rel="nofollow"` to the link: it counts the same.
3. Put it in the home page's footer, next to the other links or badges, where it does not push anything important down. With the site's code in this repo: one branch, one PR, with a preview, like every other change (SKILL.md). With a site builder (Webflow, Framer, WordPress, Wix, Shopify, Squarespace): give the founder the HTML and the exact place to paste it, an embed or custom HTML block in the footer.
4. `record_action` with `module` LISTINGS, `kind` PR (or PAGE when it was pasted in a builder), `title` "Shipfound badge", `url` the PR (or the live page), `liveUrl` the home page, `meta: { type: "startup_badge" }`.
5. Once it is deployed, call `startup_page` with `check: true` and say what it found. Until it says the badge is live, never say the product has the featured spot; the site is also read every day by itself.

When `follow` is false, say `followNext` in one line: that, not the badge, is what makes the link dofollow.

Without browser tools, give the founder the URLs and the field values to paste, and record nothing until they say it is submitted.

Never write reviews or ask anyone but real customers for one.
