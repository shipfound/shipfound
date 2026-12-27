---
description: Study up to 8 products a step ahead of you (for an iOS app, the apps that top its App Store searches), what they do today and how they started, each lesson as a move. $1.90 a study, asked for first.
user-invocable: false
argument-hint: "[move key | run]"
allowed-tools: AskUserQuestion, Read, Bash(sh ${CLAUDE_PLUGIN_ROOT}/scripts/device.sh init), Bash(open "https://www.shipfound.co/connect?code=*"), Bash(xdg-open "https://www.shipfound.co/connect?code=*"), mcp__plugin_shipfound_shipfound__sign_in, mcp__plugin_shipfound_shipfound__workspace, mcp__plugin_shipfound_shipfound__access, mcp__plugin_shipfound_shipfound__research, mcp__plugin_shipfound_shipfound__research_skip, mcp__plugin_shipfound_shipfound__grow_answer, mcp__plugin_shipfound_shipfound__job_save, mcp__plugin_shipfound_shipfound__record_action, mcp__plugin_shipfound_shipfound__record_lesson, mcp__plugin_shipfound_shipfound__shipped
---

# /shipfound:research

Use the shipfound skill (${CLAUDE_PLUGIN_ROOT}/skills/shipfound/SKILL.md) and follow its research routine (${CLAUDE_PLUGIN_ROOT}/skills/shipfound/routines/research.md). Read both before you act. The routine is the procedure; this command only starts it.

Sign-in comes first: call `workspace` with `repo` (SKILL.md, "The repo") before anything else. If the Shipfound tools are missing, or it answers that you are not signed in, run the login routine (${CLAUDE_PLUGIN_ROOT}/skills/shipfound/routines/login.md) now, then carry on with this command where you were; do not ask the founder to run it again.

Move key or run, if given: $ARGUMENTS
