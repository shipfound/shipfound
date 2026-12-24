# Routine: login

Sign the founder in to Shipfound. They do it once per machine: one Allow on shipfound.co signs in this session and this machine, and every later session starts signed in. Every other routine runs this one in place when the Shipfound tools are missing or say they are not signed in, then carries on where it was.

Input: none needed.

## Procedure

1. Call `workspace` with `repo` (SKILL.md, "The repo").
   - It answers with a site: the founder is signed in, to the account in `account.email`. If they ran this routine themselves, or said the project is on another account, go to "Another account". Otherwise go to step 4.
   - It says you are not signed in, and a `sign_in` tool is there: go to step 2.
   - There is no `workspace` tool, or it fails with an auth error: go to step 3.
2. **Sign in this machine.** The browser stays on shipfound.co the whole way.
   - Run `sh <plugin root>/scripts/device.sh init` (the plugin root is two folders above this file's `skills/`, the same root the command named). It makes this machine's secret if there is none, keeps it in the macOS Keychain (or a file only this user can read), and prints only its hash. Never print, read or pass the secret itself.
   - Call `sign_in` with `client` "claude-code" in Claude Code or "codex" in Codex, and `device` set to that hash. **SIGNED_IN**: go to step 4. **OPEN_LINK**: open the `url` in the founder's default browser from the shell, quoted because of the `?` (`open "<url>"` on macOS, `xdg-open "<url>"` on Linux), print it as well, and tell them in one line: check it shows the code, pick the site and choose Allow; they only do this once on this machine. In the same line: no Shipfound account yet, choose Create one on that page; the email link brings them straight back to it. Never press Allow for them, and never open the link with browser tools that can click.
   - Call `sign_in` again; each call waits up to 40 seconds. **WAITING**: call it again, for up to 30 minutes in all (the code's life: long enough to make an account and open the email on the way), saying nothing between calls. **OPEN_LINK** again (the code expired): give the new link once; if that one expires too, stop and say to run the login routine again when they are ready. The founder chose Deny: say nothing was signed in, and stop.
   - If `device.sh` fails, call `sign_in` without `device`: this session signs in, and the next one asks again. Say so in one line.
3. **No Shipfound tools at all.**
   - **Claude Code**: the plugin is older than 0.3.27, which signed in through `/mcp`. Tell the founder to update it once: `/plugin`, update Shipfound, then a new conversation; from then on this routine signs in by itself. Never send them to `/mcp` Authenticate: sign-in stays on shipfound.co, once per machine.
   - **Codex**: run `codex mcp login shipfound` in a terminal, approve in the browser, then start a new thread.
   - With an API key instead (CI, a machine without a browser): the plugin README, "Sign in with an API key instead".

   Then stop and wait for the founder.
4. Say, in one line, which site the founder works on, the balance, and whether there is an audit yet (from `workspace`). If `repo` is not CONFIRMED, do what SKILL.md, "The repo", says first. If you were running another routine, carry on with it now from where you stopped; do not ask the founder to start it again. If you were not in another routine, do the hand-over (SKILL.md): offer the next move.

## Another account

A founder can have more than one Shipfound account, and this machine is signed in to one at a time. Never tell them only that they are signed in already, and never offer to add a site here that they say is on another account.

1. Ask once, one question with two choices: "This computer is signed in to Shipfound as <account.email>. Keep it, or switch to another account?" Skip the question when they already asked to switch. Keep it: go to step 4 above.
2. Switch: call `sign_in` with `switch` true (and `client` as above). It signs this machine out and answers **OPEN_LINK**. Open the `url` and print it as in step 2 above, and tell them in one line: the page says which account it is signed in to; if it is not the one they want, choose Use another account there; then check the code, pick the site and choose Allow.
3. Call `sign_in` again, without `switch`, until **SIGNED_IN**, and say which `account` this machine is on now. Then call `workspace` with `repo` and go to step 4 above. This conversation is on the new account; others open on this machine need a new one. If they choose Deny or stop, this machine stays signed out: say so, and that the login routine signs it back in.
4. `sign_in` says there is nothing to switch (Codex, an API key): do what it says.

If the founder has no Shipfound account yet, the approval page sends them to Sign in, where Create one makes the account and the verification email brings them back to the approval page; they add their site there once the email is verified. Keep calling `sign_in` meanwhile: the code lasts 30 minutes. If they say the email has not come, the approval page has Send it again.

To sign out on this machine: `sh <plugin root>/scripts/device.sh forget`. To sign out everywhere, they revoke the key in the results app (Settings, MCP connection).
