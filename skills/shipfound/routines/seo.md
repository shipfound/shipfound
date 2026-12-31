# Routine: seo

SEO and AI search as one set a week. Grow picks it from what Google and Bing already show for the site, a crawl of every page, the AI answers the product loses, and the week's studies (what people ask for, what products a step ahead do); the founder does not choose item by item. Grow offers it first until the week's set ships. You do the set in order, one pull request per theme, and every change is read again at 28 and 56 days against the whole site.

Follow [../references/pr-conventions.md](../references/pr-conventions.md) for branches and PRs, and [../references/content.md](../references/content.md) for any page you write.

Input, optional: `read` (step 2 only), `crawl` (step 3 only), `programmatic` (step 15).

## Procedure

1. Call `workspace` with `repo` for the plan and the site. This needs the site's repo for every change except reading.

### Reading what search shows

2. Read Search Console in the founder's browser, where they are already signed in, once a week: the changes shipped before are read against it at 28 and 56 days. When the last read is under 6 days old, skip to step 3. When `seo_read` with nothing answers with `source` "api", Shipfound reads it itself: only the questions (4) still need the browser.
   1. Search Console, the site's property, Performance, Search results, last 28 days, Pages.
   2. For each of the top 15 pages by impressions, open it and read its Queries: each search with its clicks, impressions, CTR and position.
   3. Compare with the previous period for each page's clicks.
   4. The questions, which 28 days mostly miss: Performance, date range **Last 16 months**, Queries, a Query filter **Custom (regex)** with the pattern in `seo_read`'s `questions` description (a question word first, or 8 words and more), and Pages for each. Up to 300, most impressions first.
   5. Call `seo_read` with them as `rows`, `prev` and `questions`.
   - When the site has no Search Console property, or the founder's Google account has no access to it, say so and carry on with steps 3 and 4: the crawl and the AI answers still make a set.
   - **Google's AI answers**: `seo_read` returns `googleAi` when Shipfound can read the site's Search Console: how often Google's AI answers showed the site's pages, and the clicks. Tell the founder in one line, with the most shown page. It is already part of Google's totals, so never add the two, and Google gives no searches or positions for it. When `seo_read` returns `askAccess` instead, ask the founder once to add its `email`, with its `why` and `steps`; they press Add themselves. Carry on with the set whatever they answer.
   - **Bing**: read with the key when Bing is connected. When it is not connected, offer `bing_connect` once (Bing Webmaster Tools, Settings, API access): Copilot answers from Bing's index, and ChatGPT search may use other engines' results.
   - **Bing AI Performance**: in the founder's Chrome, open Bing Webmaster Tools, the site, AI Performance, and read the searches that bring AI assistants (Copilot and others) to the site, with the pages they cite. Use them in this week's work: a cited page gets its search in the rewrite (step 5), and a search with no page of its own is a new page (step 8).
3. Call `seo_crawl`. It reads every page in the sitemap, the most shown first.

### This week's set

4. Call `seo_set`. Say the set in a few lines: each action, and why, with its numbers. Then do them in the order it gives, the best proven first; the steps below say how each is done, by its `step`. Skip an action only when it cannot be done here (say why); never pick and choose by taste.
   - **`proof`**: what speaks for the action, strongest first: this site's own pages at 28 days, then what Google, OpenAI, a controlled test or a study says, with the link. Say the first line in a few words, with its link. Never make it stronger than it is: a test on one shop is a test on one shop.
   - A line that starts "Against it": say it as that. The action stands last in the set, so the founder can drop it.
   - An action with no `proof` has none either way: say its own numbers only.
   - `others`: what the same change did for other founders. Say it when it is there.
   **The right type of page** (`page_types`): a search asks for one type of page (a price, a comparison, a guide) and Google shows another, while the site has the right one (`detail.have`). No title mends that. In one PR with step 5's:
   - on the right page, put the search in the title, the H1 and the first lines, and make sure it is what `detail.pageIs` says;
   - on the page Google shows (`detail.shown`), add one link to the right page in a sentence, anchored in the search, and take out a section that answers the same thing;
   - never redirect the page Google shows, or change a URL.
5. **Rewrites and lifts** (`rewrites`). For each page, in its source:
   - the title starts with the search, word for word, then what the page gives; 60 characters at most; the brand last, if it fits;
   - the meta description promises the answer in the search's words;
   - the first paragraph answers the search in 60 words or fewer;
   - the H1 says the same thing as the title;
   - never change the URL.
   One PR for all of them, `shipfound/seo-titles-<week>`, with a table: page, search, position, impressions, click rate now, the old title and the new one.
   - **Answers** (`answer`, in the same PR): a question Google already shows the page for. Answer it in the page's first two sentences, in the question's own words, then a short section with the question as its H2. Keep the title unless the question is the page's best search. Add it to the table.
6. **Internal links** (`links`). For each target, add 3 to 5 links from the source pages `seo_set` gives, in a sentence where the anchor (the target's own best search) reads naturally. At most one link to a target per page, never in the navigation or footer. The PR's table, source → anchor → target, is what the founder approves.
7. **Refresh** (`refresh`). For the page that lost clicks, read the searches it ranks for (the Google read), then:
   - update what is out of date (facts, dates, screenshots, prices);
   - answer the searches it lost, in sections of their own;
   - keep the URL and what still works.
8. **New page** (`new_page`). Write it with the write routine (routines/write.md): the search, or the problem buyers named, is the keyword, the type is the one the search asks for (`detail`'s `want`, with `brief` as `content_brief`'s type and `pageIs` what makes it one), or with no `want`, the one the top results are (an answer, a comparison, a glossary term). One page a subject: never one for each way of wording a search, which Google counts as spam. The set picked it by its score of 12 (answer shape, AI answers that leave the product out, how many buyers said it, how close to choosing they are; volume only breaks a tie): say the score line. `detail` lists the next four, in case the founder asks for another.
   A comparison page's title starts with the competitor: "<rival> vs <product>", the way people search.
   **Help page** (step `help_doc`): a "how to" search about using the product. Write it as `help_doc`, titled as the question, with the steps read from the code.
9. **Site fixes** (`site_fixes`). Fix what the crawl found, in the code: a noindex or canonical that is a mistake, titles (too long, shared, the best search not at the start), missing or doubled H1s, links that lead nowhere. For a thin page: expand it, merge it into the page on the same subject, or noindex it; ask the founder which. For slow pages: the largest image, fonts and scripts on the first screen. For the pricing page: render the prices into the HTML on the server, and add JSON-LD with an Offer for each plan (and a FAQPage when it has a FAQ), so AI assistants can quote the price.
10. **Pages AI answers lean on** (`aeo_pages`).
    - A "what is <product>" page: what it is, for whom, what it does and costs, in plain sentences an assistant can quote.
    - An AI info page for assistants: the same facts, the limits, and an honest comparison. Link it from the footer and from llms.txt.
    - A category page (`category_page`), when no page's H1 names what buyers call the product: the action's `topic` is the title, the price and the trial are on it, and the footer links to it.
    - Facts only from the site and the repo; every number linked to where it comes from.
11. **AI answers lost** (`lost_prompts`). When `detail.page` is set, the site has the type of page the question asks for: answer the question there in one passage that stands by itself, with no new page. Else by the gap `seo_set` names:
    - decision: a comparison or proof page for that question (routines/write.md, comparison);
    - distribution: the cited lists and directories: `outreach_targets` (routines/reach.md) and `listing_targets` (routines/list.md);
    - evidence: an answer page with the product's own facts for that question;
    - entity: the pages in step 10, and the entity checks in `site_fixes`.
12. **Comparison titles** (`comparison_titles`): each page in `detail` puts the product first ("<product> vs <rival>"). Change its title, meta title and H1 to start with the rival ("<rival> vs <product>: ..."), 60 characters at most; never the URL. Add them to the step 5 PR, in its table, so they are read at 28 and 56 days like a rewrite.
    **Glossary pages** (`glossary`), only when the set has it: the terms in `detail`, each with its `proof` that people ask what it means. A week with no such term has no batch; never add a term without a proof (founder, Dec 24).
    1. Drop each term the site already has a page for (check `/glossary/` and the sitemap), and each term only the product uses.
    2. For each term left: `content_brief` with type `glossary_term` ($0.10 each), write it as routines/write.md says, then `check_content`. Every page opens with a 40 to 60 word answer to "what is <term>".
    3. One PR, `shipfound/glossary-<week>`, with the glossary index linking every term, and each term linking to one product page where it fits. Its record carries the action's `record` with `topics`, the terms written, so none is offered again.
    Say the price first: $0.10 a term, for the terms in `detail`.
13. **Bing** (`bing`): the same rewrite as step 5, for Bing's search.
    **Directories** (`directories`), only in a product's first sets, once: the first directories left, in `detail` (name, host, submit `url`, `citedForYou`: how often the AI answers to this product's buyer questions cite it). Fill each in the founder's Chrome as routines/list.md says, from step 3; the founder presses submit. Record each with `module` LISTINGS, the action's `record` as `meta` with `site` set to the directory's host. Once the first batch is done, the set leaves directories out and grow offers them as a move like any other.
14. **From this week's studies** (`study`): at most four, each with its `key`, `command` and `link`: the idea, the pattern, and up to two from the study's search lens (searches others rank for that the site does not, a kind of page that brings them visits, a list AI answers cite for them). The lens's Google visits are estimates from outside: say so once.
    - An idea (`IDEA:...`): run the ideas routine with its key (routines/ideas.md, from step 5). A feature people ask for is planned and built only after the founder's yes; one the product already does is said on the site.
    - A pattern from products a step ahead (`RESEARCH:...`): the routine its `command` names, with `meta.research` set to its key on every record (routines/research.md, step 6).
    - Say each in a line with its link, so the founder can read the whole study: "4 people on r/SEO and X ask for this. All the ideas: <link>."
    **A tested idea** (`tested_idea`): a change that worked in a published test, new to this site, one a week at most. Do what `detail.how` says on one page that already gets visits, never on all of them, and record that page: its read at 28 days says whether the rest follow. Say where it was tested, with `detail.source`.
15. **Programmatic pages**, only when the founder has a data set to build pages from:
    1. Call `seo_programmatic_check` with the pattern, the pages and the fields that carry each page's own data.
    2. Ship only when it passes: the first batch, then at most one page a day.
    3. Never a set that only swaps a name: Google's 2026 updates removed sites for that.

### Recording and reading

16. Record every change with `record_action`. Use the action's `record` as `meta`, leaving out what is not a plain value: it holds the page (`page`) and the week (`set`), so grow knows this week's set shipped. Shipfound adds the page's numbers now and the site's clicks from the stored Search Console read, which the 28- and 56-day reads compare against.
    - `module`: FIXES for site fixes, CONTENT for pages, FIXES for the rest. `kind`: PR.
    - When one PR changes several pages, record one action per page, with `url` the PR's URL plus `#` and the page's path.
17. `seo_set` also returns `brand`, after a launch in the last 90 days: searches with the product's name in the read before the launch and in the latest. Say it in one line, the launch and both numbers ("Searches for <brand>: 50 a month before <launch>, 220 now"). Null: say nothing.
18. `seo_set` also returns `reads`: the changes shipped before, read at 28 and 56 days against the whole site. Say them plainly: "up", "down" or "flat" against the site; a page that had no clicks before (`fromZero`) by its clicks now ("0 to 12 clicks"), never a percentage. When several changes shipped on one page in the same 28 days, say none of them alone moved it.
    - A title or snippet change shows on Google, not on the site, so it cannot be split by visitor. It is read before and after against the whole site's change; that is its control.
19. Summarise:
    - what was changed, as PRs (claimed until merged and live);
    - what waits for the founder (a thin page's fate);
    - the reads of earlier changes.

Never buy links, trade links, or write pages that only swap a name. Never call a change done before `verify` says VERIFIED.
