# Routine: aso

The founder's iOS app on the App Store:
- each week, one set grow offers first: the listing fixes, the name, subtitle and keyword field aimed at the searches it can win in every language it has, the next language to open, and a finding from the study of apps a step ahead (research routine) with its link;
- find the App Store searches it can win, country by country, and follow its rank for them week by week;
- open it in another country's language, aimed at what people there search;
- audit the listing and ship the fixes, aimed at those searches;
- turn the reviews into a to-do list;
- write the app's own site on shipfound.site;
- with App Store Connect connected, stage fixes in the next version and set up screenshot A/B tests and custom product pages as drafts;
- with Apple Ads connected, propose changes the founder approves;
- find where people stop between the download and a trial, and ship one change to that step.

Verify every change once it is live.

Follow [../references/aso.md](../references/aso.md) and [../references/pr-conventions.md](../references/pr-conventions.md).

Input, optional:
- An App Store link adds that app.
- A two-letter country code (`de`, `gb`) checks that storefront.
- One word picks the part: `set` (the week's set, from grow), `rating`, `purchases`, `featuring`, `prices`, `preview`, `strings` (optionally with a locale: `strings pt-BR`), `keywords`, `ranks`, `countries` (optionally with a country code: `countries br`), `screenshots` (optionally with a locale: `screenshots pt-BR`), `reviews`, `site`, `connect`, `test`, `cpp`, `ads` (`ads connect` connects Apple Ads), `trial`, `need`, `page`, `tags`, `update`, `accessibility`, `creative`, `promote`, `bundle`, `heard` or `first-country`.
- Without a word, run the listing (steps 4 to 9).

## Procedure

1. Call `workspace` with `repo` for the balance.
2. The app. If `workspace` says `product.kind` "app", this product is the app: go on. Otherwise this product is a website, and an app is either part of it or its own product (SKILL.md, "Sites and apps"):
   - Find its App Store link: the founder gave it, or look in the repo (README, the site's footer, `fastlane/metadata`); if there is none, ask the founder for it.
   - The first time, ask once, with choices: "Is <app> the same product as <site>, or its own product?" Same product (the site is the app's home page): call `app_add` with the link. Its own product: the founder adds it in the results app (Add a product, with the App Store link), and the work happens from that product: in the app's repo, `workspace` moves the session to the app once that repo is confirmed for it (SKILL.md, "The repo"); no second sign-in. If this repo is the app's, `repo_confirm` it for the app now (`product`) and carry on there. Otherwise stop here and say so in one line.
3. Go to the part the input names: `set` step 27, `rating` step 21, `purchases` step 22, `featuring` step 23, `prices` step 25, `preview` step 26, `strings` step 24, `keywords` step 17, `ranks` step 18, `countries` step 19, `screenshots` step 20, `reviews` step 10, `site` step 11, `connect` step 12, `test` step 13, `cpp` step 14, `ads` step 15, `ads` step 15 (`ads connect`: step 15, "Connecting"), `trial` step 16, `need` step 28, `page` step 29, `tags` step 30, `update` step 31, `accessibility` step 32, `creative` step 33, `promote` step 34, `bundle` step 35, `heard` step 36, `first-country` step 37.

### The listing

4. Read the metadata:
   - If App Store Connect is connected, `app_audit` reads it itself, every locale and the keyword field included; call it without `locales`.
   - Otherwise read the repo's `fastlane/metadata/<locale>/` (`name.txt`, `subtitle.txt`, `keywords.txt`, `promotional_text.txt`, `description.txt`) and the screenshot captions where the repo keeps them, and pass them as `locales`.
   - With neither, say so: the audit checks the public listing only. Offer `connect`.
5. Call `app_audit`. Show the findings, high first, one line each.
6. The audit and the review to-do list are free, and every account has the fixes: carry on.
7. Aim the fixes at the searches the app can win: the latest `app_keywords` check for this storefront. When there is none from the last 30 days, run step 17 first. Then write the fixes by the rules in the reference: limits first, then the keyword field, the subtitle, the description for AI answers, screenshot captions, and the locales the storefront also indexes. Never put a competitor's name or a trademark in any field. Call `app_audit` again with the new text and fix until no high finding is left.
8. Ship them one of two ways:
   - **App Store Connect connected.** Show the founder every field changed (before, after, characters), then call `app_metadata_stage`. It writes into the version they will submit and never touches what is live. If it answers that no version is open, the founder creates the next version in App Store Connect first; grow's listing set says so until they do. Promotional text is the exception: Apple lets it change on the live listing without a new version, so with the founder's yes to the exact text, call `app_metadata_stage` with `livePromo: true` and it is public at once (record it as step 9 says, `meta.step` "promo").
   - **Through the repo.** Branch `shipfound/aso-<theme>` and open the PR with that table. Call `record_action` with `module` ASO, `kind` PR, `meta: { appStoreId }`.
9. The founder submits the version for review; only they do. When they say Apple has released it:
   - call `record_action` with `module` ASO and `kind` STORE_LISTING;
   - `url` is the App Store link plus `#` and today's date;
   - `meta` holds `appStoreId` and one `expect.<field>.<locale>` per field changed. That is the keyword field and promotional text too when App Store Connect is connected; for the description, its first 300 characters.

   Then `verify` (free), or leave it to the daily re-check. Two weeks after the release, read the ranks for the searches the change aimed at (step 18) before changing the same words again.

### Reviews

10. Call `app_reviews`. Group the 1 and 2 star reviews into themes, the most costly first (how many, how recent, which version). For each theme, give what to fix in the app, plus one reply to a representative review for the founder to post in App Store Connect. If the app never asks for ratings, offer the rating prompt (step 21).

### The app's own site

11. `app_site` without content shows the draft, if there is one.
    1. Pick the pages: the home page, then one page per search people make. Start from the searches the latest `app_keywords` check found worth aiming at (its `targets`) and the reviews' own words; `keyword_research` for more (price it first). Three or four pages are enough to start: grow adds one a week from then on (step 29).
    2. Write each page from the listing, the repo and the reviews (see the reference). Never invent numbers, quotes or features.
    3. Save the whole site with `app_site` and fix every issue it returns.
    4. Tell the founder the draft is ready: they preview it and press Publish on the App Store page of the results app. Never say it is live before they do.
    5. Once they publish it, it is recorded as shipped work; `verify` checks it is live.
    6. Shipfound tells Google and Bing about the site each time it is published. shipfound.site is Shipfound's domain, so the founder cannot verify it in Search Console or Bing Webmaster Tools: never offer to submit its sitemap or request indexing for its pages.

### Connecting App Store Connect

12. Connecting is the founder's to do, on the App Store page of the results app.
    - Walk them through it: App Store Connect, Users and Access, Integrations, App Store Connect API, Team Keys. Make a key with the App Manager role (Admin also gives downloads by source), download the .p8, and paste it with the issuer id and key id.
    - Never ask for the key in chat.
    - Once connected, `app_metadata` reads everything and `app_downloads` gives downloads by source.
    - For trial and subscription starts, the founder also pastes the account's vendor number on the same page (App Store Connect shows it on Payments and Financial Reports). Then `app_downloads` says how many people started a free trial or a subscription after the download, and how many became paid, whatever the app uses for subscriptions.
    - For downloads by link, the founder pastes the provider token in the app's site settings in the results app: the number after `pt=` in any campaign link App Store Connect makes (the app's App Analytics, Acquisition, Campaigns, Generate Campaign Link). Open that page in their Chrome and read the number with them when they want; they paste and save it. From then on every App Store link on the app's page, its posts and its listings carries its own campaign, and `app_downloads` gives the downloads per campaign (`byCampaign`). Without it they all read as one "web referrer".

### A screenshot A/B test

13. Apple tests screenshots, the icon and previews, never text. Every change to the screenshots everyone sees goes through a test first.
    1. Read the current screenshots: open the images `app_add` lists and read their captions. Call `app_downloads` for `productPage` (seen, opened, Get): it says whether the page is where people stop.
    2. Take the raw screens from the repo (simulator captures or the screenshot generator's input), never screenshots that already carry captions.
    3. Write 1 to 3 treatments, each a new set of captions (the reference, "Screenshot captions"):
       - the first three captions each carry one open or gap search from the latest `app_keywords` check for this storefront, as a benefit;
       - `proof: "rating"` on the first one when the rating is strong enough (4.5 stars from 20 ratings; the tool refuses otherwise). Never another proof: no made-up awards, numbers or quotes;
       - one idea per treatment, so the result says something.
    4. Render them with `app_screenshots` and show the founder.
    5. On a yes, call `app_experiment_create`. Most tests send 50% of visitors.
    6. The founder starts it on the App Store page of the results app. Never say it is running before then.
    7. The results. Apple's reports do not split a test's treatments, so read them in App Store Connect (the app, Product Page Optimization) in the founder's Chrome: each treatment's conversion and Apple's confidence. Never call a winner Apple does not.
    8. A winner goes to everyone with `app_screenshots_apply` (`why` test_winner, the test's locale and size, the winning set in order) into the next version. Then `record_action` with `module` ASO, kind STORE_LISTING once released, `meta` `{ appStoreId, step: "screenshots", locale }`.

### A custom product page

14. One page per audience or search.
    1. Pick the search, and the words from the app's approved keyword field it should show for.
    2. Write the promotional text and new captioned screenshots for it.
    3. On the founder's yes, call `app_cpp_create`.
    4. The founder submits it for review in App Store Connect.
    5. Then link it: the matching shipfound.site page takes its `ppid` (`app_site`), and so can an Apple Ads ad group.

### Apple Ads

15. Downloads come first (founder, Dec 13): no trials yet is never a reason to pause, hold or skip Apple Ads; only spend that brings not one download pauses a campaign. The trial step is its own move (step 16).
    - **Starting** (`ads connect`, or grow's "Start Apple Ads" move): Apple Ads is offered to every app from the start, and the connections come first (founder, Dec 13). App Store Connect first when `workspace` shows it is not connected (step 12, walked in their Chrome): it counts the downloads each search brings. Then Apple Ads, below. Then propose the first campaign (`ads_propose` with `campaign`, the rules under the numbered steps); it waits for the founder's Approve.
    - **Connecting** Apple Ads, walked in the founder's Chrome; they press each Save and Create. About 5 minutes:
      1. Open the App Store page of the results app (its link is in `workspace`), Apple Ads, and press "Make the key" when no key is there yet. It shows a public key: copy it with them.
      2. In a new tab, ads.apple.com, signed in as an account admin: the account menu, Account Settings, User Management. Invite a user for the API (their own second Apple ID, or one they make) with the API Account Manager role (API Account Read Only gives reviews, never proposals). The founder sends the invite and accepts it from that Apple ID's email; you never type a password.
      3. Signed in as that API user: Account Settings, API. Paste the public key into Public Key and press Save; Apple then shows the client id, team id and key id. Read the three back with them.
      4. Back on the results app, fill the three ids into the form; the founder presses Save. Shipfound finds the account's orgId itself. Say it is connected only once `ads_review` reads the campaigns.
      5. When the founder says no to the connection, pass it to `grow_answer` on `ASO:ads:connect`: grow never asks again, and the weekly read in their Chrome carries on.
    - Connecting stays the founder's in Apple Ads: never accept an invite, sign in or press Save for them.
    1. Ask the founder for their target cost per trial (or per subscription, when the app has no trial) if they have one, and pass it as `targetCostPerStart`; a target cost per install goes in `targetCpi`.
    2. Call `ads_review`.
       - **No campaign for this app yet** (it lists none, and grow offered "Start Apple Ads"): propose the first one with `ads_propose` and `campaign`. One country, the app's own storefront. The searches are ones people make: 3 to 20 that are what the app is, from the latest `app_keywords` check (run step 17 first when there is none from the last 30 days) and Apple's own suggestions; never another app's name unless the founder asks for it. A listing target is often a search few people type, which is why the listing can win it: Apple rates each search 0 to 100 for popularity, and the tool refuses one under 20 and lists Apple's suggestions to pick from instead. It is made as two ad groups: the exact searches, and a discovery ad group with Search Match on that finds more (the exact ones are negatives there). The daily cap is 5 in the account's currency unless the founder names another. The bid is the founder's to set: ask what a download is worth to them, say what the most paid for a tap means (with a cap of 5 and a bid of 1, at most five taps a day), and never pick one for them without saying it. Then tell them what waits and where, as the tool says: their Approve creates the campaign and it starts running; nothing exists or spends before. If they want other numbers or searches, propose again: it replaces the one waiting. Downloads come first: propose it whether or not downloads start a trial yet.
       - After they approve: say it is created, not that it works. Read it with `ads_review` after three days (impressions), a week (installs, cost per install) and two (trial starts).
       - **On hold** (`delivery` kind `on_hold`), before everything else: Apple stopped serving a campaign or an ad group (its end date passed, a budget order or the payment ran out, the app is not eligible, no keyword left). Say each in one line, the reason and the fix as `note` gives them; the fix is the founder's in Apple Ads, walked in their Chrome. A campaign the founder paused is never on hold.
       - **Ads that show to no one** (`delivery`), always first after holds: say each finding in one line with each keyword's popularity. A campaign at 0 impressions buys nothing and spends nothing, so nothing else in the review would say it. Then swap the rare searches: `ads_propose` items, add_keyword EXACT, from `suggestions` that are what the app is (popularity 20 or more), in that ad group at its bid. When a finding asks for a Search Match ad group, it is the founder's to add in Apple Ads: Search Match on, no keywords, new users only, the campaign's exact keywords as exact negatives; offer to walk them through it in their Chrome, and never say it is there until they say so.
       - A search Search Match found that installs comes back as an exact keyword in the exact ad group, with an exact negative in the Search Match one: say both together, as one move.
       - **Without the connection** (`ads_review` says `connected: false`): read Apple Ads in the founder's Chrome (ads.apple.com, Advanced), the app's campaigns only, and apply the same rules the connected review applies. Say it is a read from their browser, and never cite a Shipfound rule or number the read did not show.
         1. The campaigns list over the last 30 days: each campaign's status, impressions, taps, installs and spend. For each one that runs or ran lately: its start and end date (Edit Campaign Settings), its ad groups with their status, the Search Match column (on or off) and any ad group end date, and its keywords with their impressions.
         2. **On hold, first.** A campaign or ad group whose status says "On hold" (or an ad group "Campaign on hold") serves to no one. Hover the status for Apple's reason and say it in plain words with the fix: an end date that passed (remove it or set a later one), a budget order or the lifetime budget spent (add one), a payment problem (Account Settings, Payments), the app not eligible in that country, no keyword left. A campaign the founder paused is not on hold.
         3. **Shows to no one, next.** A running campaign at 0 impressions for 3 days or more since its start is the first finding: "it has run N days and shown to no one: 0 impressions, nothing spent". It costs nothing and says nothing, so it is never "fine to leave".
         4. **Search Match before more keywords.** For that campaign, when none of its ad groups has Search Match on, the fix is an ad group with Search Match on, no keywords, new users only, and the campaign's exact keywords as exact negatives in that ad group. When another of the app's campaigns ran Search Match and served, give its numbers as the proof (impressions, taps, installs at what cost a tap). Swapping in other exact keywords comes after, never instead: an exact keyword shows only on that very search, and even a 3-dot one can get nothing.
         5. **Popularity, from Apple's planner.** In that ad group, Add Keywords: type the campaign's keywords into the box, press Add, read the dots, then Cancel. Never Save. One dot is under 20 of 100: too rare to bid on alone. Swap each 1-dot keyword for a search of 2 dots or more (3 or more first) that is what the app is, from the planner's Recommendation list or the searches Search Match found; never another app's name unless the founder asks.
         6. Exact keywords at 0 impressions for 7 days or more in a campaign that does serve: list them with their dots, and swap the same way.
         7. In each Search Match ad group, Search Terms: a search with 2 or more installs becomes an exact keyword in the exact ad group, with an exact negative in the Search Match ad group. Say both as one move. Searches in another language than the storefront's, and other apps' names that bring no installs, are exact negatives there.
         8. **Pause only what brings no download.** A campaign that spent 10 or more in the account's currency (or three times the founder's target cost per install) over the days read and brought not one install: propose pausing it, and putting the money on the searches that install. No trials yet is never a reason to pause or hold back a raise: give `afterInstall` as a number to watch, and name step 16 as its own move.
         9. Every change is the founder's in Apple Ads: offer to walk them through each one in their Chrome, the Search Match ad group first; they press Save. Never say a change is made until they say so. Then offer the connection once, unless they said no to it (`next` leaves it out then): with it grow watches the ads every day, says the day a campaign stops serving, and each change becomes a proposal they approve.
    3. Give the share of downloads that start a trial and the estimated cost per start when there are starts, and say it is an estimate: Apple does not tie a trial to an ad. With downloads and no starts yet, say the ads bring downloads and offer step 16 as its own move; the ads keep running.
       - A pause proposal is for a campaign that spends and brings not one download: say what it spent and over how many days.
       - A resume proposal comes for a campaign Shipfound's pause stopped, once it is worth running again: say the daily budget it brings back.
       - **Brand holdout** (`brand_holdout`): people who search the app's own name mostly find it anyway, so the brand keywords may buy downloads that came for free. The proposal pauses them for 14 days; then App Store search downloads during the pause are read against the days before. Say what they brought and cost, that it saves that spend while it runs, and that nothing pauses before the founder's Approve. When `holdout` comes back with a read: `keep_paused` says the ads added little, so they stay paused and the money goes elsewhere; `resume` comes with a `resume_keywords` proposal to approve; `too_few` reads again next time.
       - A countries proposal names the countries where the campaign bought installs and not one trial started while the app's own rate expected some: say each country with its installs and spend. Apple ties starts to a country, not to an ad, so this compares each country's downloads with the app's rate.
    4. Say each new proposal in one line: the change, the numbers behind it, and what it can add to daily spend.
    5. Add your own keyword ideas with `ads_propose`, each with why.
    6. **How the account is built** (`structure`), after the proposals, one line per finding: new users only, Search Match kept to one discovery ad group with no keywords, exact keywords apart from broad ones, a discovery campaign with the other campaigns' exact keywords as its exact negatives, iPad apart when the app is used there. These are Apple's own campaign structure; the founder changes ad groups and campaigns in Apple Ads (ads.apple.com) themselves. Offer to walk them through one at a time, the costliest first (customer type, then Search Match). Never as a proposal, and never say one is done until they say so.
    7. Every change waits for the founder's Approve on the App Store page. Nothing is spent before that, so never say a change is made until they approve it.

### From download to trial

16. Downloads only pay once someone starts a trial or a subscription. This part finds where a new user stops before that, in the app's own code, and ships one change to that step.
    1. Call `app_downloads`. If `trials` is not ready (no vendor number saved), walk the founder through step 12's vendor number and stop. Otherwise say the numbers in one line: first-time downloads and starts over the days both reports cover (`startRateOver`).
    2. This needs the app's code: the repo confirmed for this app (SKILL.md, "The repo"). Without it, say so and stop.
    3. Walk the first session in the code as a new user meets it, from the first launch: onboarding, any sign-in or setup, the first screens, and every place the subscription offer can appear (a paywall, a lock on content, a settings screen). For each, the condition that must be true before it shows. Follow the code; never guess. Write the path as numbered lines, one per screen, each with its file and line. If the app builds and runs in the simulator, check the path there too.
    4. Read `app_reviews` for what people say about their first minutes.
    5. Name where the offer is lost, with file and line: an offer most new users never reach (only after a lock they may never hit, behind a step they skip), a plan shown without its trial, a trial whose length or price is never said, a paywall with no way back to the app, a gate the person who pays never sees. Apple reports no screens, so never put a number on a screen.
    6. Pick one change for this app, by the case: the one that puts the trial in front of the person who decides, sooner or more clearly. Say it in one line with why, and wait for the founder's yes.
       - `app_downloads` gives `plays`: changes other apps made at this step, each with its result and the posts behind it, not run here yet. Prefer the one that fixes where the walk found the offer lost, and say its result and source in the line ("8.1% to 27.5% in one app, from its founder's post"). A play's `kidsApp` "only" is for an app made for children (in the Kids category, or one whose name or subtitle says who it is for), "never" not for one. When the walk shows a loss no play covers (an offer the parent never reaches, a trial never named), that change comes first; no play is forced.
       - Started as `trial play:<id>`, the founder picked that play in grow: the change is that play (find it by its id in `plays`). Still walk steps 3 to 5 first, so it lands where this app shows its offer. If the walk shows the app already does it, or it cannot apply here, say so in one line and offer the change the walk points to instead.
       - A Kids category app: the offer is for the parent, behind a parental gate; no purchase screen the child can act on, and no third-party analytics or ads SDK (Apple's Kids rules).
    7. Ship it as a split against today's flow, never as a straight swap:
       - Through the app's subscription service when it runs experiments (RevenueCat Experiments, Superwall, Adapty placements): the new flow is the treatment there.
       - Otherwise, a split the app makes at first launch, kept on the device, with each half reported where starts can be told apart: a subscriber attribute in the subscription service, or a separate introductory offer per half so Apple's report counts them apart.
       - With neither possible, say so: the change goes to everyone and is read before and after.
       Branch `shipfound/aso-trial-<theme>`, open the PR with the walk (step 3), the change and how it is split.
    8. Call `record_action` with `module` ASO, `kind` PR, `url` the PR, and `meta` `{ appStoreId, step: "trial", change, split, plays: [<play id>] }` (`plays` only when the change is one of them). Grow holds the next change to this step while this one is read, and then names the plays not run yet.
    9. The founder merges, builds and submits the release; only they do. Once Apple releases it, `app_downloads` reads the starts against the downloads again after two weeks.
       - Paywall views: when the subscription service counts them (RevenueCat Paywalls, Superwall, Adapty), read paywall views and starts per half in its dashboard in the founder's Chrome, so the read says whether people saw the offer or saw it and left. Apple reports no screens; without such a service, starts per download is the read.

### The searches to target

17. Which App Store searches the app can win, in one country: the app's storefront, unless the founder names another.
    1. Pick 5 to 10 searches people would type, in that country's language:
       - what the app does, in plain words ("robot game", "coding for kids"), from the listing and the repo;
       - the reviews' own words (`app_reviews`);
       - with Apple Ads connected, the search terms that brought installs (`ads_review`).
       Never another app's name.
    2. Call `app_keywords` with them. Apple's longer suggestions for each are added, up to 20 in all.
    3. Show a table, open searches first: the search, its verdict, the app's rank, where Apple suggests it, how many of the top 10 name it, and the top apps' ratings.
    4. Say which searches to aim at and where:
       - the main open search in the name or subtitle;
       - its other words, and the next searches, in the keyword field (the reference, "Which searches to target");
       - a search the app already ranks for keeps its words where they are.
    5. Another country is a new check in its own language. Research the searches again there; never translate them.
    6. Unless the founder asked only for the check, go on with the listing (step 7), aimed at these searches.

### Ranks

18. Where the app ranks for the searches its keyword checks track (open, gap, weak, and the ones it holds), per country. Shipfound reads them every Monday from the check onwards.
    1. Call `app_ranks`. Pass `refresh` only when the founder wants today's ranks and the last read is a day old or more.
    2. Show a table per country, best rank first: the search, the rank now, at the first read and the best so far. A rank past the first page (about 11 apps) shows as "not on the first page".
    3. Say what moved and what it means:
       - A search the app came onto the first page for is one to build on: a custom product page for it (step 14), and its words stay where they are.
       - A listing change with two weeks since its release and no move says the next change should aim at other searches (step 17), not repeat the words.
    4. Never put a rank on a search outside the first page, and never call a move caused by one change when several shipped together.

### Another country

19. Open the app in another country's language: a listing there is its own name, subtitle and keyword field, so a new set of searches to rank for.
    1. Call `app_countries`. When App Store Connect is not connected, pass `locales` from the repo's `fastlane/metadata/` folder names. Show the options as a table: country, language, and why (first-time downloads from there without that language, open searches found there, or a large store to check first). With a country code after `countries`, go straight to that country.
    2. The founder picks one or two.
    3. The searches, in that language. Write 5 to 10 searches people there type, in their words; never translate the English ones word for word. Check them with `app_keywords` for that country: Apple's suggestions show what people there actually type, so prefer them.
    4. Write the locale's name, subtitle, keyword field, promotional text and description, aimed at that check's open and gap searches, by the rules in the reference. Keep the brand name as it is.
    5. Show the founder every field with an English translation beside it, and say the agent wrote it. If they do not read the language, a native speaker checks it before it ships. Nothing ships before their yes.
    6. Ship it as in step 8: `app_metadata_stage` with the new locale (App Store Connect connected), or `fastlane/metadata/<locale>/` in a PR. Call `record_action` with `module` ASO and `meta` `{ appStoreId, step: "country", country, locale }`: kind PR for the PR, or STORE_LISTING with `expect.<field>.<locale>` once Apple has released it. Grow stops offering that country.
    7. The check in sub-step 3 started that country's ranks (step 18). Read them two weeks after the release.
    8. Screenshot captions in that language and the app's own text are separate changes, each offered on its own.

### A language's own screenshots

20. A language opened in step 19 shows the English screenshots until it has its own. This gives it its own, in its words and script.
    1. The locale is the one named, or the first opened language without screenshots of its own.
    2. The captions: the open and gap searches from that country's `app_keywords` check, as benefits in that language. The same raw screens as the main set, unless the app's screens are localized too.
    3. Render them with `app_screenshots`; any script renders (Japanese, Korean, Arabic...). Show the founder every caption with its English translation; a native speaker checks it when they do not read the language.
    4. On their yes, `app_screenshots_apply` with `why` new_language puts them in the next version for that locale. The language's text must be staged first (step 19).
    5. Once Apple releases it, `record_action` with `module` ASO, kind STORE_LISTING, `meta` `{ appStoreId, step: "screenshots", locale }`.
    6. A later change to these screenshots is tested like any other (step 13).

### Asking for a rating

21. A rating shows beside the app in every search result, and from 4.5 stars and 20 ratings it can go on the screenshots. This adds Apple's rating prompt right after the app's third win, as a PR to the app: by then the person has come back to the app's core job and liked it (one app asked after a key action was done 3 times and got 80 ratings at 4.8). It needs the app's repo (SKILL.md, "The repo"); without it, say so and stop.
    1. Read the rating now (`app_add` or `app_audit`) and say it in one line. Under 4 stars, the low reviews come first (step 10): a prompt then asks unhappy people.
    2. Find what the app does today: search the code for `requestReview`, `SKStoreReviewController`, `AppStore.requestReview`, `StoreReview`, `InAppReview`, `in_app_review`. If it already asks, say where and when, and stop unless the moment is wrong (first launch, onboarding, after an error).
    3. Find the win in the code: each time the app's core job succeeds for the person (a lesson finished, a task done, a result shown, a streak kept). Name it with file and line. Never during onboarding, on first launch, right after an error, or on the paywall: Apple rejects prompts in onboarding.
    4. Count the wins on the device (the stack's own storage: `UserDefaults`/`@AppStorage`, `AsyncStorage`, `shared_preferences`...), and ask right after the third, with the stack's own API:
       - SwiftUI: `@Environment(\.requestReview)`, then `requestReview()`.
       - UIKit: `AppStore.requestReview(in: windowScene)` (iOS 16+), else `SKStoreReviewController.requestReview(in:)`.
       - Expo: `expo-store-review` (`StoreReview.isAvailableAsync()`, then `StoreReview.requestReview()`).
       - React Native: `react-native-in-app-review`. Flutter: `in_app_review`. Capacitor: `@capacitor-community/in-app-review`.
       - The same call asks on Google Play when the app ships there too.
       Keep a flag on the device so it asks at most once per app version; Apple shows it at most three times a year anyway.
    5. A Kids category app asks only in the parent area, after the parental gate (after the parent sees the child's progress), never where the child plays.
    6. Never ask only happy users, never offer anything for a rating, never put a custom "rate us" or "Enjoying it?" screen before Apple's prompt: sending unhappy people elsewhere first is review gating, which Google Play bans and Apple's own prompt is built to replace.
    7. Ratings cannot be told apart by who saw the prompt, so this is read before and after: say so in the PR. Branch `shipfound/aso-rating-prompt`, open the PR with the moment (file and line) and why.
    8. Call `record_action` with `module` ASO, kind PR, `url` the PR, and `meta` `{ appStoreId, step: "rating_prompt", ratingsAt: <rating count now>, moment, after: 3 }`. Grow holds the move while the ratings are read.
    9. The founder merges, builds and submits the release; only they do. Two weeks after Apple releases it, compare the rating count with `ratingsAt`.

### In-app purchase names

22. Each in-app purchase and subscription has a display name per language. It shows on the product page, and ASO tools see App Store search read it. "Premium" or "Pro Yearly" says nothing people search for. Needs App Store Connect connected.
    1. Call `app_purchases`. Show each purchase with its names per language and the findings, plan-word names first.
    2. Write new names: what the purchase gives, in the words people search (the latest `app_keywords` check), then the plan: "Robot Coding Games: Full Year". At most 30 characters, description at most 45. Never another app's name. Keep the price and period clear: a person must still know what they buy.
    3. For a language the listing has and a purchase does not, write its name and description in that language (step 19's rules: written, not translated word for word, shown with an English translation).
    4. Show the founder every name before and after. On their yes, `app_purchases_stage`.
    5. Apple reviews them with the next version the founder submits. Once released, `record_action` with `module` ASO, kind STORE_LISTING, `meta` `{ appStoreId, step: "purchases" }`.

### Featuring and events

23. Two ways to be seen beyond search, both drafted in App Store Connect for the founder to submit. Both need something real and new in the app: read the repo's recent commits and the release being prepared. With nothing new, say so and stop.
    - Asked how to apply for App of the Day, Apps We Love, App Store Awards or Apple Design Awards: say plainly that none takes applications. Apple's editors choose. A featuring nomination is the one way to put the app in front of them, so this step is the answer.
    1. **A featuring nomination** asks Apple's editors to consider the app around a date: a launch (APP_LAUNCH), an update (APP_ENHANCEMENTS) or new content (NEW_CONTENT).
       1. Call `app_featuring`. It returns Apple's own factors, each with what the listing shows and what to check; the moments ahead that suit the app's category; and the nominations and events already in App Store Connect.
       2. Read the app against each factor: run each `check` in the repo and the listing, and `app_audit` for the product page. Tell the founder the two strongest and the one gap worth closing before nominating (often accessibility or the product page), in a short list. A gap is a fix to offer, not a reason to wait, unless it breaks the app for someone.
       3. Choose what to nominate, and propose it; never hand the choice back as an open question:
          - What is new: the release being prepared, new content, or an event. Name it from the repo, with when it can ship.
          - The moment: one of `moments` that the new thing fits, soonest first. A moment marked `needs` counts only when the app has what it names. With no moment that fits, the release date is the date.
          - When nothing is new yet, propose the smallest true thing that fits the next moment and can ship two weeks before it (one lesson, a challenge from content that exists, the iPad layout already planned), and say what it takes.
       4. Write the nomination to an editor, not to a buyer:
          - What is new, for whom, and why it matters to them, in two or three sentences.
          - The story: who made it and why, in the founder's own words (`notes_context`, or ask in one line).
          - Which of Apple's factors it shows, with the proof (the accessibility work, the languages, the Apple features used).
          - Plain words, no superlatives, no claims about other apps, nothing that is not in the app on the date.
       5. Fill every field: the date (the moment's first day or the release date; Apple asks for at least two weeks' notice and up to three months for wider consideration), the device families the app runs well on, the locales, the territories when it is for one country, the event's id when there is one (`inAppEventIds`), and the app's site or a short video as supplemental material.
       6. Show the founder the text and the fields. On their yes, `app_nomination_create` drafts it. The founder submits it (App Store Connect, Featuring, Nominations), then `record_action` with `module` ASO, kind STORE_LISTING, `meta` `{ appStoreId, step: "nomination", nominationId }`.
          - Without App Store Connect connected (grow offers the nomination either way), on the same plan `app_nomination_create` needs: open App Store Connect, Featuring, Nominations in the founder's Chrome, start a nomination and fill every field from sub-step 5 with the text they said yes to. They press Submit. Then `record_action` as above, `meta.nominationId` left out. Offer the connection once (step 12) for next time; never wait on it.
       7. Apple may email the account's Admin, App Manager or Marketing people for promotional artwork. Tell the founder to watch for it and answer fast.
    2. **An in-app event** is a card in search results and on the product page, for at most 31 days, shown from up to 14 days before it starts. It is for something time-bound that people can do in the app: a challenge, a new season, a big update. Never an ad for the app itself.
       - Call `app_events` for what ran before.
       - Pick the badge and purpose that fit (a challenge to bring new people: CHALLENGE, ATTRACT_NEW_USERS).
       - Write the name (30), short description (50) and long description (120) for the primary language, and for each language the listing has, in that language.
       - Give the deep link that opens the event in the app, when the app has one.
       - An event for a moment is drafted before its nomination, so the nomination can name it.
       - Show the founder. On their yes, `app_event_create` drafts it. The founder adds the card image (1920x1080) and page image (1080x1920) in App Store Connect and submits it, then `record_action` with `module` ASO, kind STORE_LISTING, `meta` `{ appStoreId, step: "event", eventId }`.
       - A Kids category app's event says nothing that sends the child out of the app or to a purchase.

### The app's own text in another language

24. A listing in a language (step 19) brings people who read that language into an app that may only speak English. This translates the app's own text, as a PR to the app. It needs the app's repo (SKILL.md, "The repo").
    1. The locale is the one named, or the first opened language whose app text is not translated.
    2. Find where the app keeps its text, by stack:
       - iOS: a String Catalog (`Localizable.xcstrings`), or `Localizable.strings` per `.lproj`; `InfoPlist.strings` for permission prompts and the app's name on the home screen.
       - Expo and React Native: an i18n library (`i18next`, `react-intl`, `expo-localization` with JSON files).
       - Flutter: ARB files (`lib/l10n/app_<locale>.arb`).
       - Android, when the app ships there: `res/values-<locale>/strings.xml`.
    3. If the text is written into the code, not in string files, say so with how many screens it touches. Moving it into the stack's string files comes first, as its own PR, with no wording changed. Offer it, and wait for the founder's yes: it touches many files.
    4. Translate every string into that language:
       - Keep the app's own names (the app, its characters, features with names) as they are, unless the founder has names for that language.
       - Keep placeholders, plurals and formatting exactly; use the stack's plural rules for that language.
       - Keep it short where the English is short: buttons and labels have no room to grow.
       - Use the same words as that language's listing (step 19), so the app says what the store promised.
       - A Kids category app: words a child of the app's age reads.
    5. Build the app and, where the simulator runs, open it in that language. Check that no text is cut off or left in English. Screens from that run are the raw screens for that language's screenshots (step 20).
    6. Show the founder a table of the main strings with an English translation beside each. If they do not read the language, a native speaker checks it before it ships. Branch `shipfound/aso-strings-<locale>`, open the PR.
    7. Call `record_action` with `module` ASO, kind PR, `url` the PR, `meta` `{ appStoreId, step: "app_strings", locale }`.
    8. The founder merges, builds and submits the release; only they do. The App Store then lists that language under the app's languages.

### Prices by country

25. At Apple's exchange-rate prices, the same subscription weighs about twice as much in Brazil as in the US. This proposes a lower price per country; the founder approves each.
    1. First `app_downloads`: with no trial or subscription started anywhere, the step after the download comes first (step 16), not prices.
    2. Call `app_prices`. It proposes for each subscription, in the countries first-time downloads come from and those whose listing opened:
       - today's price times the World Bank's price level there (local prices against US prices for the same things);
       - never below 40% of today's price, only decreases, snapped to Apple's price points;
       - never where the price is already under the US price at the exchange rate.
    3. Show a table: country, subscription, today's price, the proposal, the price level, the downloads from there. Say plainly: a lower price means less per subscriber there, worth it only if more people pay.
    4. The founder approves or rejects each on the App Store page of the results app (Prices by country). Never say a price changed before they approve it. An approved price is recorded as shipped work and `verify` reads it back from App Store Connect.
    5. Apple has no price A/B test, so each change is read per country before and after: two to four weeks later, `app_downloads` for that country's first-time downloads and the starts, against the weeks before.

### An app preview video

26. A preview autoplays muted at the top of the product page, before any screenshot. Apple requires it to be captured from the app itself: never the boost video (routines/video.md), whose screens are recreated, and never AI footage. It needs the app's repo and a Mac with Xcode.
    1. Pick the moment: the app's win (step 21) and the one or two things the open searches promise. 15 to 30 seconds in all; the first 3 seconds carry it.
    2. Set up the kit as the video routine does (step 2 there), in `.shipfound/video/`.
    3. Boot the largest iPhone simulator (6.9 inch) with the app, clean the status bar (`xcrun simctl status_bar booted override --time 9:41 --batteryLevel 100 --cellularBars 4 --wifiBars 3`), and record: `xcrun simctl io booted recordVideo --codec=h264 .shipfound/video/public/rec1.mp4`. The founder taps through the moment while it records; stop it with Ctrl-C. One recording per part is fine.
    4. Write `public/preview.json`: `product`, and the clips, each a recording with `from` and `to` in seconds and a caption: what the viewer gets, in the words of the searches the app aims at, 7 words or fewer, in the listing's language.
    5. `npm run preview` (add `-- --ipad` when the app runs on iPad). It checks Apple's 15 to 30 seconds and renders 886x1920 at 30 fps with a silent audio track into `~/Desktop/<product>-preview-<date>/`.
    6. Show the founder the file. It is a change everyone sees, so it is tested first: the founder adds it to a treatment of a product page test in App Store Connect (step 13), or makes one there with the current screenshots plus the preview. Once Apple calls a winner, it goes into the next version.
    7. `record_action` with `module` ASO, kind STORE_LISTING once it is live, `meta` `{ appStoreId, step: "preview" }`.
    8. A Kids category app's preview shows no purchase screen and nothing that sends the child out of the app.

### This week's set

27. The week's listing work, as grow offers it first until it ships (founder, Oct 28): call `aso_set`.
    0. Benchmarks first, when App Store Connect is connected: call `app_downloads`. When it returns `benchmarksNext` (never read, or older than five weeks), Apple gives its peer group benchmarks no API, so read them in the founder's Chrome: App Store Connect, Apps, this app, Analytics, Benchmarks. Read the peer group's name and, for each rate the page shows (conversion rate, download to paid, day 1, 7 and 28 retention), the 25th, 50th and 75th percentile and the app's own, as shares (3.4% is 0.034). Call `app_downloads` again with `benchmarks`: only what the page showed, nothing estimated. The analysis then measures the listing against similar apps instead of a typical one. When Chrome cannot open App Store Connect, go on without them and say so in one line.
    1. On Free, only the listing check and the search check run here; the fixes, the aimed words and a new language are open to every account (step 6).
    2. Say the set in a few lines: each action and why, with its numbers. Then `held`, one line each (a language whose listing changed in the last three weeks waits: search visibility dips after every update and takes two to four weeks to show a keyword change in full), and `reads` (what moved in App Store search).
    3. Do the actions in order. Skip one only when it cannot be done here, and say why.
       - `release`: a listing change is staged and the next step is the founder's (its `title` says which: create the next version, submit it, release it once Apple approved it, or answer App Review). Say it first, in its words, with what is staged. Then call `app_metadata` to read where the version stands now; when the founder says it is done, call it again and say what changed. Creating, submitting, releasing and answering App Review are the founder's, in App Store Connect; open the page in their Chrome when they ask, never press the button. When it is the set's only action, that is the whole week's listing work: the set closes once Apple releases the version.
       - `undo`: a released change cost search downloads (its `why` has the numbers, 14 days each side). Put back the name, subtitle and keyword field as they were: from `restore` when the change recorded them, else from the repo's `fastlane/metadata` history or the previous version in App Store Connect (in the founder's Chrome). Say the numbers first, then show the fields (step 4); `meta` gets `step: "undo"`, `country` and `released` from the action's `record`.
       - `audit` or `fixes`: steps 4 to 7, the fixes aimed at the latest search checks.
       - `keywords`: step 17 for that country. Then aim the listing at what it found (the next bullet) in the same sitting.
       - `need`: step 28. The listing has nothing within reach to aim at, so the need comes before any aim.
       - `aim`: for that country's language (`locale`, or the main listing when there is none), write the name, subtitle and keyword field for the action's `searches` by the rules in the reference ("Which searches to target"): the main open search in the name or subtitle, its other words and the next searches in the keyword field, a search the app already ranks for kept where it is. Never put a competitor's name or a trademark in any field. Call `app_audit` with the new text and fix until no high finding is left.
       - `text`: the description and What's New as answers (reference, "The description, for AI answers"), in the main language. App Store search does not read them; Google lists the App Store page (apps.apple.com has full web browse and search) and AI answers quote it. Open with what the app is and who it is for, then answer the questions people ask, built on the action's `searches` and the reviews' own words, one short paragraph or list each. What's New says what the release lets people do, in the words they search, never "bug fixes and improvements" alone. Never touch the name, subtitle or keyword field for it. With App Store Connect connected both ride in `app_metadata_stage` (`description`, `whatsNew`); through the repo, `fastlane/metadata/<locale>/description.txt` and `release_notes.txt`. `meta` gets the action's `record`.
       - `countries`: step 19, sub-step 1, and the founder picks. `country`: step 19 from sub-step 3, for that country. When the action has `keep`, the app ranks there today for those searches from its current listing: say so, and put their words in the new keyword field as well, in the language's own spelling where people type it that way, so the new listing does not lose them. Add them to the ranks tracked there (`app_ranks`).
       - `study`: a finding from the study of apps a step ahead (its `key` starts with `RESEARCH:`). Say it in a line with its `link`, so the founder can read the whole study ("Kodable and Tynker each offer a 7 day trial on the yearly plan. All of it: <link>."). On a yes, `grow_answer` yes on its `key`, then run the part of this routine its `command` names (`set`: fold it into the `aim` above; `trial`, `test`, `purchases`, `prices`, `rating` or `featuring`: that step), with what the apps do as its starting point; every `record_action` for it carries `meta.research` with the key (routines/research.md, step 6). It is not listing work, so it never holds the set back.
    4. Show the founder every field changed in one table: locale, field, before, after, characters, and an English translation beside another language's lines. Say the agent wrote them. Nothing ships before their yes.
    5. Ship it as one change, as step 8 says: `app_metadata_stage` with every locale changed (App Store Connect connected), or one PR on `shipfound/aso-<week>`.
    6. `record_action` once for each action shipped, `module` ASO, `kind` PR (or STORE_LISTING once Apple released it), `meta` the action's `record` plus `appStoreId` and `before`: every field you changed as it was, `{ "<field>.<locale>": "<old text>" }` (a new language keeps `step` "country", `country` and `locale`, and has no `before`). Staged work then leaves only the founder's step: grow's set shows it as a `release` action until Apple releases the version, then counts as done and offers the next set on Monday.
    7. The founder submits the version; only they do. Three weeks after Apple releases it, read the ranks (step 18) before the same words change again; the set holds that language until then by itself. Never call a keyword change a win in its first three weeks; only a clear loss is acted on sooner. The set also reads the change on App Store search, 14 days before the release against 14 after: if search downloads a day fell by 30% or more it opens with an `undo`, otherwise it says the change was kept in `reads`. The release counts from a STORE_LISTING record, or from the day `verify` saw the change live, so call `verify` once Apple releases a PR'd change.

### The one need the listing can win

28. A new app does not pass apps with thousands of ratings on the searches everyone names. It can be the answer to one need people search for while small apps hold it. This part finds that need and moves the whole listing to it. It runs when the last check found no search within reach, or the searches the listing aims at still do not show the app two weeks on (the week's set says which).
    1. List 4 to 6 needs the app really serves and its listing does not name yet. A need is what someone wants done, in their words ("times tables practice", "split rent with roommates"), never a feature name. Take them from:
       - the app's code and content: what each part lets a person do, who it is for, the level or age it is made for;
       - `app_reviews`, in the reviewers' own words;
       - the study of apps a step ahead (`research`), when there is one: the needs their names and subtitles say.
       Leave out a need the app only half serves: the listing would promise what the app does not do. Follow the founder's rules (grow's notes): a need they closed is not listed.
    2. For each need write 2 or 3 ways people would type it in that store's language, and call `app_keywords` with `needs`. Never another app's name.
    3. Show the table it returns, in its order (the needs the listing can win first): the need, its best search, whether Apple suggests it, how many of the top 10 name it, the top apps' ratings, and its reach in plain words (references/aso.md, "Which searches to target"). Say in one line which you would pick and why. A need with no target is not one to aim at today; say why.
    4. The founder picks one. Call `app_keywords` with `need` alone to save it. When no need has a target, say so plainly and stop: try other needs another day, or another country (step 19), never the least bad one.
    5. Move the listing to it, in one sitting, and show everything before anything ships:
       - the name or subtitle says the need's main search whole, and the keyword field carries its other words (step 27's `aim`, by the reference). An app outside the Kids category never says "for kids" or the like in its name, subtitle or screenshots (Apple's guideline 2.3.8): say who it is for by the need, the level or the school year.
       - the first three screenshots' captions say the need, as a test against today's (step 13). The first three are what search results show.
       - the app's own page gets a page for the need (step 11).
       Never put a competitor's name or a trademark in any field. Call `app_audit` with the new text and fix until no high finding is left.
    6. Ship the listing as step 8 says. `record_action` with `module` ASO, `kind` PR (or STORE_LISTING once Apple released it), `meta` `{ appStoreId, step: "need", need: "<its name>", searches: [<its searches>], country, plays: ["app-one-need-listing"], before: { "<field>.<locale>": "<old text>" } }`. In the week's set, add the action's `record` too.
    7. The founder submits the version; only they do. Two weeks after Apple releases it, read the ranks for the need's searches (step 18) and the first-time downloads (`app_downloads`). The set holds the next need for four weeks, so this one is read first.

### A page a week on the app's site

29. Once the site is live, grow offers one new page a week (founder, Nov 29): people who search on Google or ask an AI never see the App Store first, and each page is one more search the app can be found for.
    1. Call `app_site` for the draft and its pages' searches. If pages are written and not published yet, say so and stop there: publishing is the founder's (step 11).
    2. Pick the search: the one the move names, when it names one. Otherwise the first of the latest `app_keywords` check's `targets` that no page answers yet; with none, a search from the reviews' own words or the need the listing aims at. Never a search the app does not answer, and never one a page already covers.
    3. Write the page by the reference ("The app's own site"): the search in the title and headline, at least 300 words that answer it, a few FAQs.
    4. Give it something to use when the app has content of that kind (`try`, the reference): a short set taken from the app's own content in the repo, never written for the page. Say in a section how the app goes further than the page.
    5. Save it with `app_site` and `page` (the rest of the site stays as it is). Fix every issue it returns.
    6. Tell the founder the page is ready: they preview it on the App Store page of the results app and press Publish. Never say it is live before they do.
       - Started as `page compare`, the page compares the apps people choose between for one need, the founder's app among them. People ask Google and AI assistants which app to use, and the answer is put together from pages like this.
         - The need is the one the move names; otherwise the listing's picked need or the first of the latest check's `targets`. The page's `keyword` is "best <need> apps", and that goes in the title and headline.
         - Pick 3 to 5 other apps: the ones on top of the App Store search for that need (the check's `top` lists, or the study of apps a step ahead). Read each one's public App Store page and take only what it shows: its name, what it says it does, its price and in-app purchases, its rating and how many ratings, the devices it runs on. Never a claim about another app that its own page does not show, and never a judgement of its quality.
         - Say plainly who each app is the better pick for, the founder's app included, and where another app is the better pick than theirs. A page that only praises its maker is not cited and is not believed.
         - Write it as sections (one per app, then how to choose) and a few FAQs. Other apps' names are plain facts here; they never go in the App Store listing's own fields.
         - Show the founder every line about another app and wait for their yes before saving. Then steps 5 to 7 as for any page, with `keyword` the "best <need> apps" search and `plays: ["app-site-best-and-versus"]`.
       - Started as `page versus`, the page is for people weighing one other app: the one the move names, an app ahead in the app's own searches. Its `keyword` is "<that app's name> alternatives" (its brand name as people type it), in the title and headline.
         - Read that app's public App Store page and take only what it shows, as for `page compare`. Say plainly what it does well and who it suits, then 2 to 4 alternatives, the founder's app among them, each with who it suits better. Never a claim its own page does not show, never a judgement of its quality, never "better than" without the reason.
         - Show the founder every line about the other app and wait for their yes before saving. Then steps 5 to 7, with `plays: ["app-site-best-and-versus"]`. Its name stays on the site; it never goes in the App Store listing's own fields.
    7. `record_action` with `module` ASO, `kind` PAGE, `url` the page's address, `meta` `{ appStoreId, step: "site_page", keyword: "<the search>", plays: ["app-site-page-to-use"] }`. After 28 days read its views and App Store taps on the App Store page of the results app (and `app_downloads` `byCampaign` once the provider token is saved, step 12).

### Apple's tags

30. Apple shows tags under the app in US search results and on its product page ("Math", "Sleep"), made from the en-US metadata with AI and human review; a tap on one lists apps with it. Grow offers this once a quarter with App Store Connect connected.
    1. Call `app_tags`. With no tags yet, say what makes them (the en-US subtitle, the description's first lines, the captions) and stop.
    2. Read each tag against what the app does, from its code and the US listing. Keep every tag the app lives up to. Propose to hide only a tag it does not: a tap on it brings people who do not want the app.
    3. Check the hide list with `app_tags` and `hide`. Never hide every tag: Apple says that may cost discoverability.
    4. Show the founder two lists, keep and hide, one line of why for each hide. On their yes, open App Store Connect in their Chrome (the app, App Information, App Store Tags, Edit) and untick the agreed tags; they press Save. Shipfound never changes tags itself.
    5. A tag the app should have and lacks comes from the metadata: name that category plainly in the en-US subtitle, the description's first lines or the captions in the next version (the week's set). Never stuff words to chase a tag.
    6. `record_action` with `module` ASO, `kind` STORE_LISTING, `meta` `{ appStoreId, step: "tags", hidden: [<names>] }`, also when nothing was hidden (`hidden: []`), so the review counts for the quarter.

### An update

31. How recently an app came out or was updated is one of the things Apple says it ranks search on, and since June 2026 Apple may remove apps in crowded categories that are not kept up to date (guideline 4.3(b)). Grow offers this once the current version is six weeks old.
    1. Read what changed in the app's code since the current version came out (the move's date): `git log --since=<date> --oneline` in the app's repo, and the release notes of the current version (step 4).
    2. Pick what is worth shipping now: fixes people would notice, a small improvement, new content. When nothing has changed, say so and propose the smallest real improvement the code allows (a fix from the 1 and 2 star reviews, step 10, comes first); never an empty version.
    3. Write the What's New in plain words for the people who download the app, the first line the one change they would care about, in the words they search with (the latest `app_keywords` check); no "bug fixes and improvements" alone.
    4. Fold in what waits for a version: the week's set staged (step 27), a language opened (step 19), in-app purchase names (step 22). Say each in one line.
    5. Ship the version bump and the What's New as a PR (or stage the What's New with `app_metadata_stage` once a version is open in App Store Connect). The founder builds, uploads and submits it; only they do.
    6. `record_action` with `module` ASO, `kind` PR, `meta` `{ appStoreId, step: "update", version: "<new version>" }`. Grow does not ask for another until this one is six weeks old.

### Accessibility Nutrition Labels

32. The App Store page says, per device, which accessibility features work for the app's common tasks, and Apple counts an app that declares a feature as more relevant when someone searches with it. It needs App Store Connect and the app's repo.
    1. Call `app_accessibility`: what is declared per device, draft or published. A device that already has published labels is read like the rest; its claims stay on the page.
    2. List the app's common tasks from its code: the main things a person opens it to do (for a learning app: pick a lesson, answer the questions, see the result), and the devices it runs on.
    3. For each feature Apple offers on each device, read the code by the reference ("Accessibility Nutrition Labels") for every common task. Say per feature, in plain words:
       - **can be claimed**: every common task works with it, with the file that shows it;
       - **a small fix away**: what is missing and the fix (a missing label on three buttons, a font that does not grow);
       - **not yet**: too much work for now, or the app has no content it applies to (Captions and Audio Descriptions need video or audio).
       Never mark a feature claimable from a guess: when the code cannot show it, say what the founder checks on a device with the setting on.
    4. Offer the small fixes as one PR in the app's repo (branch `shipfound/accessibility`, any stack), so more can be claimed once it ships. Claims wait for the version that has the fixes.
    5. Ask the founder to confirm each claim, feature by feature and device by device, with the warning first: once published, the labels stay on the App Store page (Apple deletes only drafts). Only what they confirm goes in.
    6. `app_accessibility_stage` per device with the confirmed features and `confirmed: true`. It writes a draft and never publishes.
    7. The founder publishes it in App Store Connect (the app, App Accessibility). Then `record_action` with `module` ASO, `kind` STORE_LISTING, `meta` `{ appStoreId, step: "accessibility", deviceFamily, features: [...] }`. When labels were already published before this, record them the same way, so grow stops offering it.

### A search results creative

33. Since iOS 27 an app can show one wide image (3:2) in App Store search results in place of its first screenshots: the first thing a searcher sees, before they open the page. It is made from the app's real screens and tested before everyone sees it.
    1. Call `app_creative_asset`. If a creative is already in search results, `record_action` it as its `next` says and stop: grow moves on.
    2. Take 1 to 3 raw portrait screens that show the app's main result (the same sources as step 13.2: the repo's simulator captures or the listing's own images, never screens that already carry captions).
    3. Write the caption, up to 30 characters: the benefit, in the words of the first open or gap search from the latest `app_keywords` check for the US. A second line (`sub`, up to 60) may say who it is for. Positive and plain, the founder's own words where they have them; no made-up numbers, awards or quotes.
    4. Call `app_creative_asset` with `preview` (1 to 3 ideas, one idea each) and show the founder the links. Everything sits inside Apple's safe area, so no crop cuts the caption or a screen.
    5. On a yes, `app_creative_asset_test` with a treatment per idea. It reads Apple's catalog for the size, renders each image without alpha, uploads it to the app's asset library and places it on its treatment of a draft test. Most tests send 50% of visitors.
    6. The founder starts it on the App Store page of the results app. Never say it is running before then. Then `record_action` with `module` ASO, kind STORE_LISTING, `url` the app's App Store page, `meta` `{ appStoreId, step: "creative_asset", experimentId }`.
    7. The results as step 13.7, in App Store Connect. A winner goes to everyone with the next version: the founder places it on the version's listing in App Store Connect (Creative Assets) and submits.
    8. A Kids category app's creative shows no purchase screen and nothing that sends the child out of the app.

### Promoted in-app purchases

34. Apple shows up to 20 promoted purchases on the product page, and they "can display in search results" (Apple, Promoting your Apple In-App Purchases): more rows for the app when people search, and a person who taps one without the app is asked to download it first. Consumables never show in search. Needs App Store Connect connected.
    1. Call `app_purchases`. Its `promoted` lists what is promoted now and `promotable` what could be, with Apple's limit.
    2. Names first: a promoted purchase shows its display name, so step 22's rules apply. Fix plan-word names in the same pass.
    3. The app must finish a purchase started on the App Store. Read the repo: StoreKit 2 listens to `PurchaseIntent.intents`; StoreKit 1 implements `paymentQueue(_:shouldAddStorePayment:for:)`; a purchase library (RevenueCat, Adapty, Superwall, expo-iap and others) says in its own docs how it handles promoted purchases; read that page for the version in the repo. When it is missing, open a PR that adds it (branch `shipfound/aso-promoted-purchases`) and say the purchases go live only with that build. A Kids category app shows the purchase sheet only after the parental gate.
    4. One promotional image per purchase, each its own: 1024 x 1024, PNG or JPEG, not a screenshot and not the app icon, no text on it, nothing that matters in the lower left (Apple puts the app icon there in search results). Make it from the app's own art in the repo. Save it to the founder's Desktop folder and with `assets_save` (source `aso`, kind `image`); its asset id goes to the next call.
    5. Show the founder each purchase with its name and image. On their yes, `app_purchases_promote` with each purchase's `kind`, `id` and `assetId`. They are added switched off.
    6. Tell the founder: turn each on in App Store Connect (Monetization, In-App Purchases or Subscriptions, Promote), in the order they want; a purchase Apple has not approved yet goes live with its review.
    7. Once they are on, `record_action` with `module` ASO, kind STORE_LISTING, `meta` `{ appStoreId, step: "promote", purchases: [<ids>] }`. Read first-time downloads (`app_downloads`) two weeks before and after.

### A subscription Bundle with other indie apps

35. Since iOS 27 a subscription can be sold as a Bundle with up to five developers, and the App Store shows every app in the Bundle while it is bought, so each sale brings a download to every partner (Apple, Bundles and Suites). Only for an app with a subscription; the partners are apps the same people use for another job, never a rival.
    1. Pick 3 to 6 neighbouring needs: what the app's buyers also look for that the app does not do (for a kids' math app: reading, spelling, coding for the same ages; for a budget app: meal planning, bill reminders). Read the product (product_read, the listing, the reviews) to know where its job ends. Never the app's own searches.
    2. Call `app_bundle_partners` with one App Store search per need, in the storefront's language.
    3. Show the founder the partners as a table: the app, its seller, its ratings, its subscription, the searches it tops. They pick 2 to 4. Apple's requirements go with it in one line: StoreKit 2, iOS 27 or later, the same subscription duration for each app.
    4. For each pick, find the developer's own address on its support or seller site (the listing's `sellerUrl`, its support page, its privacy policy). Never a guessed address; none found means skip it and say so.
    5. Write one short personal email to each, in the founder's voice ([outbound](outbound.md) rules: one to one, plain, no pitch deck): which of their app's strengths fits the founder's, why the same people use both, the idea in one line (one Bundle, each app shown at purchase), and that each developer sends Apple's interest form (`apple.form`). At most 120 words. Never a promise of numbers.
    6. Make each a draft in the sending address's mailbox, exactly as outbound's "Drafting" says, after `mail_setup` says ready; no more than `draftsLeftToday` (20 inbox drafts a day in all). The founder reads and sends; never you.
    7. `record_action` with `module` INBOX, kind DRAFT, `title` "Wrote to <app> about a Bundle", `url` its App Store page, `meta` `{ type: "bundle", appStoreId, partner: "<their App Store id>", email: "<address>" }`, one per draft. Grow stops offering the move then.

### Where people heard about the app

36. Most people a post or a friend sends type the app's name into the App Store, so Apple counts them as a search and the post gets no credit. One question in the app says what sent them. It ships as a PR to the app and needs the app's repo (SKILL.md, "The repo"); without it, say so and stop.
    1. Search the code for a question like it (`hear about`, `heard`, `how did you find`, `attribution`). If the app asks already, read the answers with the founder and stop.
    2. Find the moment: the first time the app has done its job for the person, after they saw the result. Never on first launch, during onboarding, before the paywall, or beside Apple's rating prompt (step 21).
    3. Find where the answer is counted, with what the app already has: its own server, its analytics, or a subscriber attribute in its subscription service (RevenueCat, Superwall, Adapty). Never add an SDK for this. With none of them, say so in one line and stop: answers nobody can read are not worth asking for.
    4. Write it: "Where did you first hear about us?", then five or six answers in a shuffled order (the places the founder really posts or advertises, "A friend or family", "App Store search"), then "Somewhere else" and "Skip", always last. One tap, no typing, asked once per person whatever they answer. The answer is stored on its own: no name, email or device id beside it, and nothing about other apps. If it is kept next to a user's record, say so to the founder: App Store Connect's privacy answers may need it.
    5. A Kids category app, or one made for children, asks the parent only, in the parent area behind the parental gate, and never the child. No third-party analytics there (Apple's Kids rules): the app's own server, as a count, or not at all.
    6. Show the founder the moment, the words and the answers; change what they say. Branch `shipfound/aso-heard-from`, open the PR with the moment (file and line) and where the answers are counted.
    7. `record_action` with `module` ASO, kind PR, `url` the PR, and `meta` `{ appStoreId, step: "heard_from", where: <where the answers are counted>, plays: ["app-heard-from"] }`. The founder merges, builds and submits the release.
    8. Four weeks after the release, read the answers there. Say them as counts, largest first, with how many answered. Under 30 answers, say it is too early. Then name the largest one the founder controls, and do more of that next week. It is what people remember, not a measurement: never add it up with Apple's numbers.

### One country first

37. A few hundred downloads a day move an app in a small App Store's charts, and more people see it there; in the US the same number changes nothing. For four weeks, the listing, the posts and any Apple Ads speak to one country.
    1. Call `app_countries` and `app_downloads`. Pick one country: a small store, a language the app is in and the founder can write in, and some downloads already if there are any. The founder's own country is often the one: short video apps tend to show a new account's posts to people near it first. Say the pick with its reason and one other choice, and wait for the founder's yes.
    2. The listing there comes first: search the app's name in that store. If the app is not first for its own name, or its name, subtitle or first screenshots are not in that country's language, that is this week's work (step 19, then step 20).
    3. The posts: call `social_set` with `country` and that country's time zone as `tz`. Each app post is then written for people there: their language, their examples, their prices. One account per platform, the founder's own.
    4. Apple Ads, only when they already run: propose the budget's move to that country with `ads_propose`; never a higher budget.
    5. `record_action` with `module` ASO, kind OTHER, `title` "One country first: <country>", and `meta` `{ appStoreId, step: "first_country", country, downloadsAt: <its first-time downloads in the last 28 days>, plays: ["app-one-country-first"] }`.
    6. After four weeks, read `app_downloads` for that country against `downloadsAt`, and its category chart in the App Store. More downloads there: stay, or add the next country. No change: say so, and go back to every country (`social_set` with the founder's own `tz`). Never promise a chart position: how many downloads it takes changes by day and category.

### Close

38. Summarise:
    - findings fixed and left;
    - the searches aimed at, with their verdicts, and any country opened;
    - what was staged or opened as a PR (claimed);
    - what the founder submits, publishes, starts or approves;
    - the review themes;
    - what was spent from the balance.

    Then the hand-over (SKILL.md): offer the next move.

Never write, buy or incentivise reviews. Never reply to reviews, submit to App Review, publish the site, start a test or approve ad spend for the founder. Never call a change done before `verify` says VERIFIED.
