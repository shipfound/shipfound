# Routine: test

A/B tests from the founder's analytics: propose a change with the evidence, size it from the page's traffic, ship the variant as a PR, read it honestly, and ship what won.

Input: an optional page, goal, or the key of a running test.

## What a test needs

- **Tracking**, in either mode. Every visit is in the test: a visitor who accepted cookies (Attribution mode) by their id, everyone else by the visit, which the tracker assigns with nothing stored in their browser and counts under the same id their events get. A test reads conversion within the visit: a cookieless visitor who comes back another day, or from another network, is a new visit. Attribution mode is never needed for a test; offer it only when the founder asks for multi-day journeys or cohorts ([../references/tracking.md](../references/tracking.md) section 5). Every change to the site's pages ships as an A/B test (the founder's rule), never as a change to just use.
- **Traffic.** `experiment_create` sizes the test from the page's last 28 days and says how long it will take. A quiet page is never a reason not to test: a slow test is started all the same, and it reads "not enough yet" until it has an answer. Say how slow it is, plainly, and what would make it faster (a bigger change, a goal closer to the page, more visitors to the page).
- **A goal** on the site that the change should move (see `goals_list`). A test judged on signups (or payments) uses the stage, `stage:signup` (`stage:paying`): it counts every way in, the form, Google or GitHub and the server's own event, where one goal would miss the rest.
- **One test per page and visitor.** `experiment_create` refuses a test on a page a running test covers when both can reach the same visitor, since each would read the other's change. When the page's code splits the visits (an ad's visits only, phones only), pass that as `audience` so tests that cannot share a visitor run side by side; otherwise close the running one first. `experiment_results` leaves out any visitor exposed to another test on the same page and says how many (`overlap`).

## Procedure

1. Call `workspace` with `repo`. If tracking is not installed, point to the fix routine and stop. If the input is a running test's key, go to step 7.
2. Call `experiment_results` with no key. Report any running test's verdict first; one running test per page at a time.
3. Call `goals_list`, then `analytics` up to 3 times over the last 28 days: `conversions`, `landing_pages`, and `pages` or `ai_search` as the question needs.
4. Propose 3 ranked changes, none already tested: leave out any page and change in the tests `experiment_results` listed (running or stopped) and in `shipped` (module EXPERIMENTS). Each has one evidence line made only of numbers those reports returned ("/pricing: 1,240 entrances, 34% engaged, 1.1% reach Signup"), the change, the goal it should move, and the page. Never write a number the reports did not give you.
5. If the founder picks one, call `experiment_create` with a lowercase `key`, the `name`, the `hypothesis` (the change, for whom, why, and the evidence line), the `path`, the `goal`, and `variants` (control first; default `["control", "b"]`). Leave `mde` at its default unless the founder wants a bigger change sized. Tell the founder the sizing it returns: visitors a variant and weeks.
   - If it says the test is slow, say so in one line with its numbers and carry on: it is still the test.
6. Build the variant from the `implementation` it returns, in the framework's idiom: `experimentForVisit()` from `@shipfound/next` (0.2.0 or later, with `SHIPFOUND_SITE_KEY` and `SHIPFOUND_SECRET` set) in a server component on a Next.js site (the page must render per request), the plain HTML snippet with `sf.variant()` and its callback anywhere else. Change only what the hypothesis is about. One PR ([../references/pr-conventions.md](../references/pr-conventions.md)), titled "Shipfound test: <name>". Then `record_action` with `module` EXPERIMENTS, `kind` PR, the PR `url`, `liveUrl` the tested page, and `meta: { experiment: <key> }`. Tell the founder to check `experiment_results` a day after the deploy.
7. Reading a test: call `experiment_results` with its key and report the table (visitors, converted, rate, chance to beat control, lift) and the verdict in its own words. Act on the verdict only: Then the hand-over (SKILL.md): offer the next move.
   - `keep_running`: say how many visitors are left and the weeks at the current rate. Do not stop early because a variant "looks good".
     - Past 12 weeks at today's traffic (`weeksLeft` over 12, a week or more in): offer to stop it and test a bolder change on the same page, or the same change on a goal that happens more often, since either answers in weeks. On a yes, `experiment_close` keeping the control with a note that it was too slow to answer, the cleanup PR below, then step 4 for the bolder test. A no: it keeps running.
   - `no_data` two days or more after the start: nobody is assigned. Check the PR is merged and deployed, the page renders per request (not cached or static), and the variant key in the code matches the test's key. Fix it in the code.
   - `srm` or exposures to unlisted variants: the split is broken (a cached page, a redirect, a typo in a variant name). Find and fix it in the code; the reading is not usable until then.
   - `winner`, `control_wins` or `no_difference`: call `experiment_close` with `keep` (the winner, else the control) and a one-line `note`. Then one PR that makes the kept version the page's only version and removes the experiment code, and `record_action` it with `module` EXPERIMENTS, `kind` PR.
   - A stopped test with `stillAssigned` above zero: the kept version is not published yet; the page still splits visitors, so the test code is still live. Find it in the repo, make the kept version (`decision`) the page's only version and remove the experiment code, as one PR, and `record_action` it with `module` EXPERIMENTS, `kind` PR. If a cleanup PR is already open or merged, the deploy has not happened yet, or a cached page still carries the old code: say which.
   - Never call a winner the verdict does not, and never describe `no_difference` as a loss for the founder: it is the answer.

## Switching to Attribution mode

Only when the founder asks for it (multi-day journeys, first-touch attribution, cohorts): tests do not need it.

1. Look in the repo for a consent manager already there: a TCF banner (`__tcfapi`), Google Consent Mode (`gtag('consent', ...)`), Cookiebot, OneTrust, or a hand-made banner. The script reads TCF and Google Consent Mode by itself.
2. One PR on a `shipfound/` branch ([../references/pr-conventions.md](../references/pr-conventions.md)), titled "Shipfound: Attribution mode":
   - Add `data-mode="attribution"` to the tracking script tag. On Next.js with `@shipfound/next`, pass `mode: "attribution"` to `shipfoundScriptProps()`.
   - A TCF or Google Consent Mode manager: nothing more. A hand-made banner: call `sf('consent', true)` when the visitor accepts and `sf('consent', false)` when they decline.
   - No consent manager: add a small banner built from the site's own components and styles. Accept and Decline side by side with the same weight, one plain sentence on what is kept and why, the choice remembered, and `sf('consent', true)` or `sf('consent', false)` called on it. No pre-ticked box, no "by using this site you agree".
3. Call `tracking_install` with the site's `domain`, its `framework` and `identityMode: "attribution"`. That switches the setting; leave `rotateSecret` off. It is safe before the PR merges: the script stays cookieless until the tag and the visitor's consent both say otherwise.
4. `record_action` with `module` TRACKING, `kind` PR, the PR `url` and `liveUrl` the site's home page. After the founder merges and it deploys, call `tracking_check`.
5. Visitors who accept keep their id from today, so multi-day journeys and first-touch attribution build up from now.
