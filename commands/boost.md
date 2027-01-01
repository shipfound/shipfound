---
description: A small paid test on X, Meta, Reddit or TikTok with a video of your product, a text post ad on Reddit, or Google search ads. Ad account and tracking first, then filled in Ads Manager for you to launch, and read past the click to signups.
user-invocable: false
argument-hint: "[post link | meta | reddit | tiktok | google | check | read | stop | refresh | retarget]"
allowed-tools: AskUserQuestion, Read, Bash(npm install), Bash(npx playwright install chromium), Bash(npm run sheet), Bash(npm run render), Bash(npm run render:square), Bash(npm run ads), Bash(npm run ads -- *), Bash(npm run thumbs), Bash(cp out/*), Bash(cp public/*), Bash(npx remotion still *), Bash(sh ${CLAUDE_PLUGIN_ROOT}/scripts/device.sh init), Bash(open "https://www.shipfound.co/connect?code=*"), Bash(xdg-open "https://www.shipfound.co/connect?code=*"), mcp__plugin_shipfound_shipfound__sign_in, mcp__plugin_shipfound_shipfound__workspace, mcp__plugin_shipfound_shipfound__access, mcp__plugin_shipfound_shipfound__ads_setup, mcp__plugin_shipfound_shipfound__boost_candidates, mcp__plugin_shipfound_shipfound__boost_countries, mcp__plugin_shipfound_shipfound__boost_plan, mcp__plugin_shipfound_shipfound__boost_record, mcp__plugin_shipfound_shipfound__boost_results, mcp__plugin_shipfound_shipfound__goals_save, mcp__plugin_shipfound_shipfound__experiment_create, mcp__plugin_shipfound_shipfound__experiment_results, mcp__plugin_shipfound_shipfound__experiment_close, mcp__plugin_shipfound_shipfound__record_action, mcp__plugin_shipfound_shipfound__record_lesson, mcp__plugin_shipfound_shipfound__keyword_research, mcp__plugin_shipfound_shipfound__grow_answer, mcp__plugin_shipfound_shipfound__job_save, mcp__plugin_shipfound_shipfound__assets_save, mcp__plugin_shipfound_shipfound__ad_angles, mcp__plugin_shipfound_shipfound__boost_check, mcp__plugin_shipfound_shipfound__boost_change
---

# /shipfound:boost

Use the shipfound skill (${CLAUDE_PLUGIN_ROOT}/skills/shipfound/SKILL.md) and follow its boost routine (${CLAUDE_PLUGIN_ROOT}/skills/shipfound/routines/boost.md). Read both before you act. The routine is the procedure; this command only starts it.

Sign-in comes first: call `workspace` with `repo` (SKILL.md, "The repo") before anything else. If the Shipfound tools are missing, or it answers that you are not signed in, run the login routine (${CLAUDE_PLUGIN_ROOT}/skills/shipfound/routines/login.md) now, then carry on with this command where you were; do not ask the founder to run it again.

Post link, platform, check, read, stop, refresh or retarget, if any: $ARGUMENTS
