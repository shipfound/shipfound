---
description: Community replies and one-to-one inbox drafts. You post and send; Shipfound never does. Partly built; see the note.
user-invocable: false
argument-hint: "[thread url | buyers | drop | signups | network | cited | quora]"
allowed-tools: AskUserQuestion, Read, Bash(sh ${CLAUDE_PLUGIN_ROOT}/scripts/device.sh init), Bash(open "https://www.shipfound.co/connect?code=*"), Bash(xdg-open "https://www.shipfound.co/connect?code=*"), mcp__plugin_shipfound_shipfound__sign_in, mcp__plugin_shipfound_shipfound__workspace, mcp__plugin_shipfound_shipfound__access, mcp__plugin_shipfound_shipfound__record_action, mcp__plugin_shipfound_shipfound__record_lesson, mcp__plugin_shipfound_shipfound__outreach_targets, mcp__plugin_shipfound_shipfound__shipped, mcp__plugin_shipfound_shipfound__reach_drafts, mcp__plugin_shipfound_shipfound__reach_mark, mcp__plugin_shipfound_shipfound__buyers, mcp__plugin_shipfound_shipfound__buyer_reply, mcp__plugin_shipfound_shipfound__app_quora_questions, mcp__plugin_shipfound_shipfound__notes_voice, mcp__plugin_shipfound_shipfound__writing_check
---

# /shipfound:reach

Use the shipfound skill (${CLAUDE_PLUGIN_ROOT}/skills/shipfound/SKILL.md) and follow its reach routine (${CLAUDE_PLUGIN_ROOT}/skills/shipfound/routines/reach.md). Read both before you act. The routine is the procedure; this command only starts it.

Sign-in comes first: call `workspace` with `repo` (SKILL.md, "The repo") before anything else. If the Shipfound tools are missing, or it answers that you are not signed in, run the login routine (${CLAUDE_PLUGIN_ROOT}/skills/shipfound/routines/login.md) now, then carry on with this command where you were; do not ask the founder to run it again.

What to work on: $ARGUMENTS
