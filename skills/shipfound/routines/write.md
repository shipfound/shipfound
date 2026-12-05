# Routine: write

Write one content page (glossary term, answer page, comparison, alternatives, listicle, blog post, category page, help page) in the founder's stack, gate it, and open a PR.

Follow [../references/content.md](../references/content.md) and [../references/pr-conventions.md](../references/pr-conventions.md).

Input: the page type, then an optional topic. The Content page of the results app lists ideas, each with the type and topic to start this routine with.

## Procedure

1. Call `workspace` with `repo` and `access`. Find where the pages are made (SKILL.md); stop only if nothing matched, with the way forward.
2. Type: one of `glossary_term`, `answer_page`, `comparison`, `alternatives`, `article`, `category_page`, `help_doc` (the values `content_brief` and `check_content` take). A help page's steps come from the product's code: its screens and buttons, named as the product shows them. A listicle ("Best X tools") is an `article` written as a ranked list: say so to the founder. If the founder gave no type, ask, or point them to the Content page.
3. Topic: what the founder gave after the type. If there is none, point them to the Content page in the results app, or call `plan` and take the top CONTENT item, and confirm it with the founder in one line.
   Before anything that costs money, check it is not written already: `shipped` (module CONTENT), the repo's content folder and the live sitemap. A page on the same topic in other words counts. If one exists, say so and where, `record_action` it if `shipped` does not have it (module CONTENT, kind PAGE, `liveUrl` the page, `meta: { type, topic }`), and stop, so it is not offered again.
4. If the founder has no keyword in mind and wants one, offer `keyword_research` with `{ topic }` at $0.06. Only on a yes. Its `ideas` are more searches around the topic: offer a `winnable` one with real searches (a young site can reach the top 10 for it) before a harder one with more.
5. Call `content_brief` with `{ type, topic, keyword? }`. Say "content_brief: $0.10" as you call it.
6. Read where this kind of page lives in the repo, its format and frontmatter, and two existing pages for voice. Write the page there, following the outline and using only facts from the research pack and the founder's own site.
7. Call `check_content` with `{ type, markdown, facts }` (free). Fix every failure and run it once more. If it still fails, show the failures and stop without a PR.
8. Add internal links from one or two related pages, update a hand-written sitemap, build the site.
9. Branch `shipfound/content-<type>-<slug>`, open the PR with the preview link, and call `record_action` with `module` CONTENT, `kind` PR, `liveUrl` the page's final URL, `meta: { type, topic, keyword, key }`, where `type` is `listicle` for a listicle and `key` is the idea's key from the Content page when the page came from there. A glossary batch is one record with every term: `meta: { type, topic, topics: [every term], keys: [every idea key] }`.
10. Summarise: the page, its URL once live, the PR (claimed), the gate result, what was spent ($0.10 for the brief; the checks are free), and the next step. Then the hand-over (SKILL.md): offer the next move.

Never invent statistics, quotes, customers or competitor claims. One page per run (a batch of up to 5 glossary terms may share one brief each and one PR).
