# Routine: outbound

A short personal email to people with a reason to hear from the founder now. The founder sends every email; Shipfound never does. Shipfound picks where to look from who buys the product (its brief), so nobody chooses a source:

- **people with the pain**, for every product: people who said in public, in the last two weeks, that they have the problem the founder's product solves: they described it, asked for a tool like it, or complained about a tool named in its place. They are the warmest strangers there are.
- **companies hiring for the work it helps with**, when a company buys the product for a team that does a job (sales, support, finance): companies that posted an opening on that team in the last two weeks, and the person there who would buy it (the one who runs the team, never the one being hired). A company adding to that team has a reason to look now.
- **teams that just launched**, only when the buyers make software products or apps themselves: today's Product Hunt launches and the last two weeks of Show HN. A team that just launched needs what comes after a launch.

Everyone found goes on the product's outbound list and stays there until written to, skipped, or two weeks old, so the list does not run dry after one batch. `outbound_targets` hands back up to 20 people with an address from it, the pain posts first, then the companies hiring, then the launches, and each person's `found` says how they were found. Reading the list is free. When fewer than 15 are ready, a search runs in the background for a few minutes (`searching`) and adds to it: wait for it, so the founder picks from a full list.

Every hard line applies here more than anywhere: one to one, drafts only, at most 20 a day counting every other inbox draft (the server counts them: `draftsLeftToday`), no follow-ups, never sent by you.

Where they come from: X posts and Hacker News comments, for launches Show HN posts and Product Hunt, and for companies hiring their public job posts, with the buyer's name and title from their public professional profile. Never Reddit: its users chose to be pseudonymous, so on Reddit the answer is a reply in the thread, through the reach routine.

How they are reached: the email on their own profile; a work email found from their name and the site on their profile; for a launch, the address its own domain's mail server accepts; for a company hiring, the buyer's work email at that company's own domain, looked up from their name. Only when verified. Never a guessed address, never a DM, never a bought list: each person is there for something that happened in the last two weeks.

Input: optional. `fresh` asks for a new search even when the list still has people on it.

## Procedure

1. Call `workspace` with `repo` and `access`.
2. **The sending address.** Call `mail_setup`. The drafts go from that address, in its own mailbox, which may not be the Gmail the connector reads or the account the founder signs in with (a personal Gmail for GitHub mail, a company address for outreach).
   - No address yet: ask which address outreach should go from, on the product's own domain, and call `mail_setup` with it.
   - Not `ready`: say in one line what is missing (its `next`), and offer to fix it now with [mail setup](../references/mail-setup.md). Outreach waits until `mail_setup` says ready: mail from a domain without SPF, DKIM and DMARC lands in spam.
3. Tell the founder in two plain lines what it does and its price: it hands back 15 to 20 people when it can find them, with a reason to hear from them (people who said this fortnight they have the problem, companies hiring for the work it helps with when it is sold to teams, and teams who just launched when it is sold to makers), the ones who could buy, each with the email they published or a verified work email. Free while the list has people; when it is short, a search adds more for $2.20, charged only when it adds someone with an address. Wait for a yes before the first call of a session (it may start a search).
4. Call `outbound_targets` (with `fresh` only when the founder asked for a new search). Leave `count` out unless the founder asked for fewer. When `searching` is true and fewer than 15 are `ready`, do not show the few yet: say in one line that a search is running, call it again in about 4 minutes, without `fresh` (free), and once more 2 minutes later if it is still searching; never start a second search. Then show everyone it returned, not a selection. Show each person in one line: who (name, handle or product, and where), how they were found (`found`: a post about the problem, their company hiring, or a launch) with `post.quote` and `post.url`, `why`, and whether there is an email. Ask which to write to. Anyone the founder will not write to: call `outbound_targets` with `skip` set to their `person`, so they never come back.
5. For each person picked who has an `email`, one at a time, up to `draftsLeftToday`:
   - Check the sending mailbox has never written to them: search its Sent mail for `to:<email>` (Drafting, below). Already written to: skip them and say so.
   - Open their post, job post or launch (`post.url`) and read it whole, so the note answers what they actually said, made or are hiring for. A job post that is closed: skip them and say so.
   - Write ONE short email from the founder, in the founder's voice:
     - say plainly where you saw them (their post, their launch, or the role their company is hiring for), and link it. For a job post, write to the person who runs the team about that team; never sound like an applicant or a recruiter;
     - the one way the product helps with exactly that, from `angle`, in the founder's own words, with nothing it does not do;
     - a link to the site with `?utm_source=outbound&utm_medium=email`, so a signup from it traces back;
     - one closing line: "If this isn't useful, say so and I won't write again."
     No attachments, no images, no follow-up, nothing that reads like a template, under about 120 words.
   - Make it a draft in the sending address's mailbox (Drafting, below).
   - `record_action` with `module` INBOX, `kind` DRAFT, `title` "Wrote to <name, handle or product>", `url` their post, job post or launch, `meta: { type: "outbound", person: <person>, post: <post.url>, email: <email> }`.
6. For someone picked with no `email`: offer a reply in their own thread instead. On X, fill the reply box in the browser and stop; on Hacker News, give the text to paste; on a Product Hunt launch, give a comment to paste. Same rules as the reach routine: no link, on X no product name either, never a DM. When the founder posts it, `record_action` with `module` COMMUNITIES, `kind` POST, `url` the reply, `meta: { type: "outbound", person: <person>, post: <post.url> }`, so they are not offered again.
7. Say what is waiting: the number of drafts in the sending mailbox's Drafts for the founder to read and send, and that each one is theirs to change or delete. Then the hand-over (SKILL.md): offer the next move.

## Drafting

The draft is made in the sending address's own mailbox, so the founder sends it from the right address. Which way, by `mail_setup`'s `check.provider`:

- **Gmail or Google Workspace: typed in the browser, always.** Never create or update a draft with a Gmail connector, even when its account is the sending address: it saves every link as a `https://www.google.com/url?q=<link>&source=gmail...` redirect, the plain URLs, the `<a href>` links and bare domains alike, and the person would get that (founder, Dec 13). A connector is fine for reading: Sent, Drafts and the saved draft.
  Open `https://mail.google.com/mail/?authuser=<sending address>#drafts` and read the page title: it must name the sending address. Gmail opens the first signed-in account when the one asked for is not signed in here; if the title names another account, stop and ask the founder to add the sending address to this browser ([mail setup](../references/mail-setup.md), section 4). Then for each draft: click Compose, type the address, Tab, the subject, Tab, the body (a new line for each line, a space after each URL so Gmail links it), wait until it says "Draft saved", then press Escape to close it. The draft stays in Drafts. A compose URL with the body in it (`view=cm&body=`) does not save; type it.
  To check Sent first: open `https://mail.google.com/mail/?authuser=<sending address>#search/in%3Asent+to%3A<email>`, confirm the title names the sending address, and read whether any message is listed.
- **Microsoft 365 in the browser**: `https://outlook.office.com/mail/deeplink/compose?to=<email>&subject=<subject>&body=<body>`. Check the From line shows the sending address, then close the compose window without sending and confirm it is in Drafts.
- **Any other mail host**: open its web mail, start a new message, fill To, Subject and the body, check the From line, and leave it as a draft.

Check every draft once saved, in whatever way you can read it (a connector's draft read, or open it): each link must be the real address. A link saved as `https://www.google.com/url?q=...` means the draft is wrong: delete it and type it again in the browser before counting it.

Never press Send. Never write to someone the founder skipped, never twice, and never to an address the tool did not return.
