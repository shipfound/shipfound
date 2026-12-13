# App Store Optimization (ASO)

What the `app_audit` findings mean and how to write the fixes. `app_audit` checks the rules below; this is how to act on them.

## What Apple's search reads

| Field | Limit | Read by App Store search | Notes |
|---|---|---|---|
| Name | 30 | Yes, weighted most | Brand plus the main thing it does: "Habitly: Habit Tracker" |
| Subtitle | 30 | Yes | The line under the name in every search result. Words not already in the name |
| Keyword field | 100 | Yes | Private. Comma-separated single words, no spaces |
| Promotional text | 170 | No | Changes without App Review: the place to test wording |
| Description | 4,000 | No | Read by AI engines on the public page (below) |

## Which searches to target

Apple publishes no search volumes. `app_keywords` reads App Store search in one country as the App Store shows it:
- where the app ranks on the first page;
- whether Apple suggests the search as people type it (a suggested search is one people make; first suggested is the most searched of those);
- how many of the top 10 put the search's words in their name or subtitle;
- how many ratings the top 5 have.

Each search gets a verdict:

| Verdict | Means | What to do |
|---|---|---|
| open | Few of the top 10 name it, and the top apps are small | Aim here first |
| gap | Few name it, but the top apps are big | Next: naming it still beats apps that do not |
| weak | Many name it, but the top apps are small | A target when Apple suggests it; otherwise worth a place in the keyword field |
| yours | The app is in the top 10 already | Keep its words where they are |
| crowded | Many name it, big apps hold it | Leave it, unless it is the app's whole category |
| thin | Under 5 apps answer it | Few people search it |
| brand | One app's name | Never target it |

On top of its verdict, each search has its `reach` for this app today, and only `target` is one to aim the listing at:

| Reach | Means | What to do |
|---|---|---|
| target | Apple suggests it as people type and it is within reach: open, or weak (many name it, all small), or a gap once the app is no longer small itself | Aim here: open first, then weak |
| quiet | Open or a gap, but Apple suggests it to nobody | Leave it: few people type it, however empty it looks |
| big | A gap held by apps with far more ratings, while the app has under 1,000 itself | Leave it for now: naming it does not pass them yet |

- A check with no target has nothing to aim the listing at. Find the need the app can win instead (the routine's `need` part), never the least bad search.
- `named` on a search: the app's own name and subtitle already carry its words and it is not on the first page. More of the same words will not fix that. Say it, and search the app by its exact name in that store: if it does not show for its own name either, the founder writes to Apple Developer Support about its place in search.
- Put the main open search whole in the name or subtitle. Apple weighs those most.
- Spread the next searches' words through the keyword field. Apple combines the words, so `robot` in the subtitle plus `game` in the keyword field matches "robot game".
- The same search is popular in one country and not another. Check each storefront the app sells in on its own.
- Never translate keywords. Research them again in the language people search with: Germans search "Pflanzen bestimmen", not "Pflanzen Identifikator".
- Smaller storefronts often have the same searches with smaller apps on top. Check them when the app speaks that language, or will.

## The keyword field

- Commas only, no spaces: `adhd,planner,routine`. Every space is a wasted character.
- Single words, each once. Apple combines them with each other and with the name and subtitle, so `habit` in the name plus `tracker` in the keywords matches "habit tracker".
- Nothing already in the name or subtitle; no `app`, `free`, `iphone`, `best`.
- Fill all 100 characters.
- Never a competitor's name or another trademark: App Review rejects it, and it is the founder's name on the listing.

## In-app purchase names

Each in-app purchase and subscription has a display name (2 to 30 characters) and a description (up to 45) per language. They show on the product page, and ASO tools see App Store search read the names (Apple has not documented it).

- Name a purchase for what it gives, then the plan: "Robot Coding Games: Full Year", not "Premium Yearly".
- Use the words of a search the app aims at when they fit; never another app's name.
- The person must still know what they buy and for how long.
- Give every language the listing has its own names.

## Featuring and in-app events

- **Nobody applies for featuring or awards.** App of the Day, Apps We Love, App Store Awards and Apple Design Awards are all chosen by Apple's editors. A nomination (App Store Connect, Featuring) is the only way to put an app in front of them.
- **What the editors weigh** (developer.apple.com/app-store/getting-featured): user experience, UI design, innovation (new Apple technologies used for a real problem), uniqueness, accessibility, localization, and the product page (screenshots, previews, ratings and reviews). For games, also gameplay, art, controls, story, replayability, sound, performance and value. "We're always looking to highlight new apps, games, significant updates, In-App Events, great stories, and more."
- **Notice:** at least two weeks; up to three months ahead for wider consideration.
- **A nomination worth reading:** something new on a date, tied to a moment the editors are planning for (a season, a holiday, an awareness day the app has content for), written to an editor: what is new, for whom, why it matters, who made it and why, and which factors it shows. Plain words, no superlatives.
- **Every field:** the type (launch, update, new content), the date, device families, locales, territories, the in-app events it is about, and supplemental material (the app's site, a video, a press kit).
- **In-app events:** a card in search results and on the product page, for something time-bound in the app. Name 30 characters, short description 50, long description 120. It runs at most 31 days and shows from up to 14 days before. It needs a card image (1920x1080) and a page image (1080x1920). Events can be found in search by their own words, so write the name in the words people search.

## App preview video

- Up to 3 per language, autoplaying muted at the top of the product page, before the screenshots.
- Captured from the app itself (Apple rejects recreated or AI footage). 15 to 30 seconds, 886x1920 for iPhone (1200x1600 iPad), 30 fps.
- Captions carry it, because it plays muted: what the viewer gets, in the words of the searches the app aims at.
- A change everyone sees: tested in a product page test first.

## Prices by country

- Apple sets each country's price from its price points, at exchange rates; it does not adjust for what people earn.
- `app_prices` proposes lower subscription prices from the World Bank's price level (the PPP conversion factor over the exchange rate): only decreases, at least 40% of today's price, only where people already come from or a listing opened, never where the price is already localized.
- The founder approves each in the results app; the agent never sets a price.
- Read each change before and after in that country: downloads and starts. A cut that brings no more paying people is reversed the same way.

## Locales a storefront reads

Each storefront reads keywords from its main locale and some others, and words are not combined across locales. The US store reads English (US) plus Spanish (Mexico), Russian, Chinese (Simplified and Traditional), Arabic, French, Portuguese (Brazil), Vietnamese and Korean. The UK reads English (Australia), Canada reads French (Canada), Germany, France, Mexico and Brazil read English (UK), Japan reads English (US). `app_audit` names the locales for the storefront it checks.

- Add those locales as new `fastlane/metadata/<locale>/` folders with keyword fields of new words, not repeats.
- Put a whole phrase in one locale ("metro bus" needs both words in the same locale).
- Translate the name, subtitle and description properly where the founder wants that language's users; never ship machine translation the founder has not seen.
- The app's own text follows the listing into each language it opens (the aso routine, "The app's own text in another language"): the same words as that listing, the app's own names kept, read by the founder or a native speaker. The App Store lists the languages the app itself supports beside the listing.

## The description, for AI answers

App Store search ignores it; ChatGPT, Perplexity and Google's AI read it on the public page, and App Store pages are a large share of what they cite for "best app for X". Write it so an answer can quote it:

- The first sentence names the app, what it does and for whom: "Habitly is a habit tracker for people with ADHD."
- Then the main uses, one per line, in the words people ask with ("works offline", "no account needed", "for shift workers").
- What makes it different, plainly. No superlatives without a fact, no claims about competitors.
- Then the questions people ask, each answered in a line or two in their own words ("Can my 8 year old use it alone?", "Does it work offline?"): built on the searches the listing aims at and the reviews.
- At least 1,000 characters, short paragraphs and lists.
- Google reads it too: apps.apple.com has full web browse and search (since November 3, 2025), and the App Store page can rank for those questions.
- What's New is read the same way: say what the release lets people do, in the words they search, not "bug fixes and improvements" alone.
- None of it is a reason to change the name, subtitle or keyword field: App Store search reads those, not the description.

## Screenshot captions

The first three screenshots show in search results. Since mid-2025, ASO tools have seen caption text on screenshots affect App Store search ranking (Apple has not documented it).
- The first three captions each carry one search to win (the open and gap searches from `app_keywords`), as a benefit.
- Each caption says one benefit in the words people search with, in at most 40 characters.
- The first caption matches the subtitle's promise.
- The optional second line adds the proof.

Edit captions where the repo generates screenshots (fastlane frameit `title.strings`, or the generator's config). Otherwise `app_screenshots` renders new ones: each caption over a raw screen, at the size App Store Connect takes (1290 x 2796 for iPhone).
- Use raw screens, not screenshots that already carry captions.
- Use the app's colours.
- Proof: `proof: "rating"` puts the app's own App Store rating under a caption ("★★★★★ 4.8 · 1.2K ratings"), read from the listing. It is refused under 4.5 stars or 20 ratings. Never any other proof on a screenshot: no made-up awards, laurels, user counts or quotes.
- Captions render in any script (Japanese, Korean, Chinese, Arabic, Hebrew, Thai). A language's own set is written in its words, not translated from the English captions.
- Changes to the screenshots everyone sees are tested first (A/B tests, below). A language with no screenshots of its own gets its set directly, with `app_screenshots_apply`.

## Accessibility Nutrition Labels

A section on the App Store page, per device, saying which accessibility features a person can use to finish the app's common tasks. Apple counts an app that declares a feature as more relevant when someone searches with it ("math games with VoiceOver"), and a device with nothing declared shows that support is not indicated yet (Apple, "Overview of Accessibility Nutrition Labels"). Labels are declared per device in App Store Connect; a draft can change or be deleted, a published one stays. Claim a feature only when every common task works with it. What to read in the code, by stack:

| Feature | Claimable when | In the code |
|---|---|---|
| VoiceOver | Every control and meaningful image has a spoken name, the order makes sense, custom gestures have another way | SwiftUI `.accessibilityLabel`, `.accessibilityHidden` on decoration; UIKit `accessibilityLabel`, `isAccessibilityElement`; React Native `accessibilityLabel`, `accessible`, `accessibilityRole`; Flutter `Semantics`, `semanticsLabel`. Icon-only buttons with none fail |
| Voice Control | Everything tappable can be named and reached by voice | The same labels, matching the visible text; no tap-only custom views without an accessibility action |
| Larger Text | Text grows to 200% or more with the system size and the layout still works | SwiftUI text styles (`.font(.body)`), UIKit `preferredFont` with `adjustsFontForContentSizeCategory`; React Native not `allowFontScaling={false}` and no `maxFontSizeMultiplier` under 2; Flutter `textScaler` not clamped. Fixed heights that cut text fail |
| Dark Interface | Screens, menus and controls follow dark mode | No `UIUserInterfaceStyle` Light in Info.plist, no `userInterfaceStyle: "light"` in app.json; colours from the asset catalog, `useColorScheme` or the theme's dark variant |
| Differentiate Without Color Alone | Right, wrong, selected and errors show by shape, icon or text too | Answer feedback, progress and form errors that change only a colour fail |
| Sufficient Contrast | Text and icons meet about 4.5:1 against their background (3:1 for large text) | Compute it from the theme's colours |
| Reduced Motion | Big motion is reduced or replaced when the setting is on | SwiftUI `accessibilityReduceMotion`, UIKit `UIAccessibility.isReduceMotionEnabled`, React Native `AccessibilityInfo.isReduceMotionEnabled`, Flutter `MediaQuery.disableAnimations` |
| Captions | Every video and audio-only piece has time-synchronized text | Caption tracks (WebVTT, `AVMediaSelectionGroup`) or on-screen transcripts; no media means not applicable |
| Audio Descriptions | Video has narration of what happens on screen | A described audio track; no video means not applicable |

Apple publishes evaluation criteria for each feature in App Store Connect Help ("Manage app accessibility"). Read the one for a feature before calling it claimable.

## Apple's AI tags

Apple generates tags for apps from their metadata and screenshots, people at Apple review them, and the developer chooses which to keep. Make the categories you want obvious: say them in the subtitle, the description's first lines and the captions. Never stuff words to chase a tag.

Tags show in the United States only, under the app in search results and on its product page, from the en-US metadata. In App Store Connect (App Information, App Store Tags, Edit) the developer deselects the ones that do not fit; deselecting all of them may cost discoverability (Apple, "Manage app tags"). `app_tags` reads them; the change is the founder's Save (the aso routine, "Apple's tags").

## The app's own site (shipfound.site)

Most apps have no website, so a search on Google, and an AI answer, has nothing of theirs to find. `app_site` writes the app a small site on `<name>.shipfound.site`. Shipfound renders it from what you write, with the app's icon, rating and screenshots from the listing. Each page carries:
- the App Store button with a campaign token, so App Analytics shows the downloads it brought;
- structured data for the app and the FAQs;
- the sitemap and llms.txt.

Shipfound submits the sitemap to Google and pings Bing (IndexNow) each time the founder publishes. The domain is Shipfound's, so the founder cannot add it to Search Console or Bing Webmaster Tools: never offer that for a shipfound.site address.

**The home page** (`path: ""`): what the app does and for whom in the headline, the intro, then sections on the main uses and an FAQ from what reviewers ask.

**One page per search**:
- The `keyword` is the search, and it goes in the title and headline.
- At least 300 words that answer it: who it is for, how the app does it step by step, and what it does not do.
- A few FAQs.
- Never two pages for the same search, and never a page for a search the app does not answer.
- If there is a custom product page for that search, put its `ppid` on the page: the button then opens that page.

**Something to use on the page** (`try`): a short set from the app's own content, shown right under the intro. Each item is a question or prompt with its answer a tap away; printed, the page becomes a clean sheet with the answers on their own page and the app's name at the foot.
- 5 to 20 items is the usual size (3 at least, 40 at most). A `title` that says what it is and how many ("20 times tables questions to try"), a `note` on how to use it, and `reveal` for what the tap says when "Answer" does not fit ("Recipe", "Translation").
- Take the items from the app itself: its question bank, its lessons, its templates, its recipes. Never write new ones for the page, and never more than a taste of what the app has.
- Leave it out when the app has no content of that kind (a tracker, a utility): a page is still a page without it.
- A page with `try` should say in a section how the app goes further than the page does.

Rules:
- Write from the listing, the repo and the reviews' own words. Never invent numbers, testimonials or awards.
- Name competitors only as plain facts the founder confirms.
- Sections are plain text: blank lines between paragraphs, `- ` for lists.
- The site holds 40 pages. Add one page at a time with `page` (it leaves the rest alone; the same path replaces that page); pass the whole site as `content` only the first time or when everything changes. The founder publishes each version.

## Custom product pages

Up to 70 per app. Each has its own promotional text, screenshots and deep link, and since 2025 its own search keywords: Apple shows it in App Store search for those words once it is approved.
- Only words already in the app's approved keyword field can be assigned. `app_cpp_create` reports the others, and they go into the next version's keyword field first.
- Give each page a distinct set of keywords and screenshots made for that search.
- Link to it from the matching shipfound.site page (`ppid`) and from Apple Ads ad groups.

## A/B tests (product page optimization)

- Apple tests the icon, screenshots and app previews against the current page, never text.
- Up to 3 treatments, up to 90 days, on a share of visitors.
- Test one idea per treatment, for example "the outcome first" against "the feature first", so the result says something.
- Results take weeks at small traffic; Apple shows the confidence in App Store Connect. Never call a winner Apple does not.
- Apple's reports do not split a test's treatments: read the results in App Store Connect, Product Page Optimization, in the founder's Chrome.
- When a treatment wins, `app_screenshots_apply` puts it in the next version, in order; the founder submits it.

## The search results creative

- Since iOS 27 an app can show one wide creative in App Store search results in place of its first screenshots, and the same asset can head the product page. Apple's specs: 3:2, 1920x1280 to 3840x2560, .png or .jpeg, no alpha; the key art inside the safe area (2168x1030 at x 836, y 765 at full size), as the rest may be cropped. A muted looping video (5 to 30 seconds) is also allowed; Shipfound makes the image.
- It is set by API (Apple's App Asset Library): the asset is uploaded once to the app's library and placed on a surface. Apple's catalog (reference data) says the sizes and placement groups; `app_creative_asset_test` reads it each time, never a copy.
- It works with product page tests and custom product pages, so it is tested against today's result first, like a screenshot change.
- Make it from the app's real screens, 1 to 3 side by side, with the benefit in the words people search. One idea per treatment.

## Apple Ads

`ads_review` reads 30 days and proposes:
- exact keywords for search terms that brought installs;
- negatives for terms with 15 or more taps, or spend over 1.5 times the target cost per install, and no installs;
- a pause for keywords that spent twice the target with no installs;
- 15% higher bids where cost per install is under 60% of target;
- 20% lower bids where it is over 1.5 times target;
- 20% more daily budget where a campaign uses 90% or more of its budget at or under target.

The target is the founder's, else the account's average. Every change waits for the founder's Approve in the results app.

Say each proposal in one line with its numbers and what it can add to daily spend. Never add spend the founder has not approved. Never bid on a competitor's brand name unless the founder asks.

## Reviews

- `app_reviews` gives the latest reviews from Apple's public feed. Group the 1 and 2 star ones into themes and rank by how many, how recent and which version.
- Replies: draft one per theme for the founder to post in App Store Connect. Thank, say what changed or when it will, never argue.
- Asking for ratings: a PR that calls the stack's rating prompt (StoreKit `requestReview`, `expo-store-review`, `in_app_review`...) right after the app's third win (a lesson finished, a task done, a streak kept, counted on the device), never in onboarding, on first launch, after an error or on the paywall. Apple shows it at most three times a year and rejects prompts in onboarding. Kids category apps ask only in the parent area, behind the parental gate.
- Never write reviews, offer anything for a review, or ask only happy users to review.

## Verifying

A listing change is Claimed until Apple has released the version and the public App Store shows it. `record_action` kind STORE_LISTING with `meta.appStoreId` and `expect.<field>.<locale>` (name, subtitle, the first 300 characters of the description); `verify` reads the public listing for each locale. Keyword and promotional text changes cannot be seen from outside. With App Store Connect connected, `verify` reads them from the live version; without it they stay Claimed.
