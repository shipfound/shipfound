---
description: CRM. Emails to your own users from where they stop, as short sequences in your voice, sent through your own email service (or scheduled in your Gmail when you have none). What you already send is checked first so nothing doubles, and half are held out so you see what it brings. Free.
user-invocable: false
argument-hint: "[which sequence]"
allowed-tools: AskUserQuestion, Read, Grep, Glob, Bash(sh ${CLAUDE_PLUGIN_ROOT}/scripts/device.sh init), Bash(open "https://www.shipfound.co/connect?code=*"), Bash(xdg-open "https://www.shipfound.co/connect?code=*"), mcp__plugin_shipfound_shipfound__sign_in, mcp__plugin_shipfound_shipfound__workspace, mcp__plugin_shipfound_shipfound__crm, mcp__plugin_shipfound_shipfound__crm_inventory, mcp__plugin_shipfound_shipfound__crm_save, mcp__plugin_shipfound_shipfound__crm_due, mcp__plugin_shipfound_shipfound__notes_voice, mcp__plugin_shipfound_shipfound__record_action, mcp__plugin_shipfound_shipfound__shipped
---

# /shipfound:crm

Use the shipfound skill (${CLAUDE_PLUGIN_ROOT}/skills/shipfound/SKILL.md) and follow its crm routine (${CLAUDE_PLUGIN_ROOT}/skills/shipfound/routines/crm.md). Read both before you act. The routine is the procedure; this command only starts it.

Sign-in comes first: call `workspace` with `repo` (SKILL.md, "The repo") before anything else. If the Shipfound tools are missing, or it answers that you are not signed in, run the login routine (${CLAUDE_PLUGIN_ROOT}/skills/shipfound/routines/login.md) now, then carry on with this command where you were; do not ask the founder to run it again.

which sequence, if given: $ARGUMENTS
