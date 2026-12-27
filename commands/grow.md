---
description: Start here every day. What changed since your last session, what is due, what is still failing, then up to fifteen moves worth making today.
argument-hint: "[channel | area | what you want, e.g. fix errors, aso site, boost meta]"
allowed-tools: AskUserQuestion, Read, Grep, Glob, Bash(sh ${CLAUDE_PLUGIN_ROOT}/scripts/device.sh init), Bash(open "https://www.shipfound.co/connect?code=*"), Bash(xdg-open "https://www.shipfound.co/connect?code=*"), Bash(git log *), mcp__plugin_shipfound_shipfound__sign_in, mcp__plugin_shipfound_shipfound__workspace, mcp__plugin_shipfound_shipfound__access, mcp__plugin_shipfound_shipfound__today, mcp__plugin_shipfound_shipfound__grow_answer, mcp__plugin_shipfound_shipfound__job_save, mcp__plugin_shipfound_shipfound__ideas_check, mcp__plugin_shipfound_shipfound__product_read, Bash(git rev-parse *), mcp__plugin_shipfound_shipfound__grow_notes, mcp__plugin_shipfound_shipfound__grow_notes_save, mcp__plugin_shipfound_shipfound__plan, mcp__plugin_shipfound_shipfound__shipped, mcp__plugin_shipfound_shipfound__verify, mcp__plugin_shipfound_shipfound__experiment_results, mcp__plugin_shipfound_shipfound__tracking_check, mcp__plugin_shipfound_shipfound__reddit_notices, Bash(gh pr view *), mcp__plugin_shipfound_shipfound__record_lesson
---

# /shipfound:grow

Use the shipfound skill (${CLAUDE_PLUGIN_ROOT}/skills/shipfound/SKILL.md) and follow its grow routine (${CLAUDE_PLUGIN_ROOT}/skills/shipfound/routines/grow.md). Read both before you act. The routine is the procedure; this command only starts it.

Sign-in comes first: call `workspace` with `repo` (SKILL.md, "The repo") before anything else. If the Shipfound tools are missing, or it answers that you are not signed in, run the login routine (${CLAUDE_PLUGIN_ROOT}/skills/shipfound/routines/login.md) now, then carry on with this command where you were; do not ask the founder to run it again.

What the founder wants today, if anything (a channel, an area, or a routine with its input): $ARGUMENTS
