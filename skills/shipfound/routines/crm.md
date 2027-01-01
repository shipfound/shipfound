# CRM: emails to the product's own users

Short sequences of emails to the people who signed up for the founder's product, each started by where they stop (signed up and did nothing, stopped at a step, got going and did not pay, went quiet). Sent through the product's own email service, or, with none, drafted in the founder's Gmail for them to press Schedule send. Free.

What makes it different from bulk email, and why it is allowed (SKILL.md hard line 6):
- Only the product's own users, from its users report. Never a bought or scraped list, never cold outreach (that stays one-to-one drafts: outbound, followup).
- One person at a time, started by what they did, at most one email every 2 days across every sequence (the founder can change the gap on the CRM page), and every email has the stop link and one-click unsubscribe.
- The founder approves each sequence, its exact emails, once. Shipfound sends only what they approved.
- An email whose reason this person does not have (no finding, no buyer, no job) is never sent to them. Nothing is padded.
- Half the people are held out by their id, so the sequence is judged against people who got nothing. The one exception is Shipfound's own free credit reminder (`credit_ending`), which goes to everyone whose credit is about to expire.

## 1. Take stock of what is in place (once, and again when the code changes)

Before suggesting anything, read the repo for every email it sends. Look for the sending library and its calls (resend, postmark, @sendgrid/mail, @getbrevo/brevo or sib-api-v3-sdk, nodemailer, aws-sdk SES, mailgun), email templates (react-email, mjml, .html or .hbs under emails/ or templates/), auth providers' emails (Supabase, Clerk, Auth0, NextAuth), payment emails (Stripe, Paddle, Lemon Squeezy receipts) and scheduled jobs that mail (cron, queues).

For each email: its name, where you found it (file), when it goes in a few words ("on signup", "3 days after the first screen"), whether it is transactional (verification, receipts, password), lifecycle (welcome, nudges, win-back) or marketing (newsletters), and, for lifecycle mail, the trigger it covers (not_activated, stopped_at, activated_not_paid, quiet) and, for stopped_at, the exact events it covers as the users report names them.

The service: from the dependencies and the NAMES of env vars only (RESEND_API_KEY, POSTMARK_SERVER_TOKEN, SENDGRID_API_KEY, BREVO_API_KEY, SMTP_HOST...). Never open .env files and never read a value. Write the evidence in a few words ("resend in package.json, RESEND_API_KEY in .env.example").

If the founder also sends from their email service's dashboard (Brevo, Mailchimp, Customer.io automations), ask once in one line what runs there and add it with where: "<service> dashboard".

Then `crm_inventory`, then `crm`.

## 2. Show the suggestions

`crm` gives what is in place, the service, and the suggestions, most people first. Say:
- what is in place, one line per lifecycle email (name, when); transactional mail in one line ("plus 4 transactional emails");
- each suggestion: its name, who it reaches now and per week, why (its numbers), the plan, and its overlap line when it has one ("goes after the first-win reminder, never on top of it"). A suggestion whose point is already covered by an email in place extends it, never doubles it;
- with no service: say that each due email will be drafted in their Gmail for them to press Schedule send, and that their own service (Resend, Postmark, SendGrid, Brevo, SMTP) goes in on the CRM page, where they paste the key themselves.

Ask which one to write. One sequence at a time.

## 3. Write it in the founder's voice

Start from the suggestion's draft (`steps`) and rewrite it with `notes_voice`'s summary: short, plain, positive, one reason to come back, one link. Rules:
- 1 to 4 emails, 24 hours at least between them. The first one's delay is the trigger's.
- Facts in `{{ }}` are filled per person: `first_name`, `product`, `did`, `signed_up`, `last_seen`, and for Shipfound's own product `site`, `finding`, `buyer`, `job`, and in the free credit reminder `credit_left` and `credit_ends`. Use only the facts the suggestion lists. An email that names `finding`, `buyer` or `job` is sent only to people who have the real one.
- `note` design for a personal email from the founder; `card` when it carries a highlight (a buyer's own words with the link, a finding, a job done).
- No stop line of your own: every email gets the footer and one-click unsubscribe.
- Never invent numbers, testimonials or urgency. Outcome-led, no hedges.

Show each email as subject, preheader and text. Say the CRM page previews each one as a real person of the trigger gets it. Then `crm_save` (a draft).

## 4. Go live only on their yes

Ask in one line: "Want me to turn on <name>: <n> emails to the people who <trigger>, half held out?" On a clear yes, `crm_save` with the id, `status: "live"` and `approved: true`, then `record_action` (INBOX, DRAFT, "CRM sequence: <name>", the CRM page link, meta { type: "crm", sequence: id }). Emails go out each day from 11:00.

## 5. With no email service: schedule in Gmail

`crm_due` lists the emails due today. Draft each in the founder's Gmail in their Chrome: Compose, the address, subject and text as given, then Schedule send at `sendAt`, and leave it at the Schedule button for them to press. Never press send or schedule yourself. Then `crm_due` with `drafted`.

## 6. Read it

After 7 days the CRM page and `crm` show each live sequence's result against the half held out: ahead, behind, no difference, or not enough yet. Say it as it is. Pause one that is behind with `crm_save` (`status: "paused"`).
