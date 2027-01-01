#!/usr/bin/env node
// Checks the plugin repo. Plain Node 18+, no dependencies.
//
//   node scripts/validate.mjs
//
// - plugin.json, marketplace.json, .mcp.json and snippets/crawlers.json parse
//   and agree with each other
// - the Codex side (.codex-plugin/plugin.json, .agents/plugins/marketplace.json,
//   skills/shipfound/agents/openai.yaml) follows the Codex plugin contract
//   (mirrors plugin-creator's validate_plugin.py) and agrees with the Claude
//   Code side: same name, version, metadata, marketplace and MCP endpoint
// - every command and skill file has valid frontmatter; the skill's
//   frontmatter uses only keys both hosts accept
// - every command is a thin wrapper around its routine in
//   skills/shipfound/routines/, and routines, references and SKILL.md stay
//   host neutral (no Claude Code only paths or placeholders)
// - the hard lines in AGENTS.md match the ones in SKILL.md
// - every MCP tool named in the skill, the commands and the docs is in the
//   Shipfound tool table (and, inside the monorepo, that table still matches
//   docs/shipfound/BUILD.md)
// - commands never pre-approve a tool that costs more than $1, or a study
// - every crawler snippet carries the same crawler list (and, inside the
//   monorepo, that list matches packages/shared and @shipfound/next)
// - relative links in Markdown resolve
// - no em dashes and none of the banned words in anything a founder reads,
//   and no offer of a "free scan"
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const MONOREPO = resolve(ROOT, "..");
const errors = [];
const notes = [];
const fail = (file, msg) => errors.push(`${relative(ROOT, file) || file}: ${msg}`);

// ─── The tool table (copy of docs/shipfound/BUILD.md, "MCP tools"), in cents ─
const TOOLS = {
  sign_in: 0,
  workspace: 0,
  repo_confirm: 0,
  record_access: 0,
  access: 0,
  visibility_run: 280, // free for the first baseline
  visibility: 0,
  first_wins: 0,
  research: 0,
  research_run: 130, // every study is asked for first, whatever its price
  research_skip: 0,
  ideas: 0,
  ideas_run: 90, // every study is asked for first, whatever its price
  shorts_research: 3,
  social_set: 0,
  social_posts_save: 0,
  social_posts_update: 0,
  ugc_plan: 0,
  ugc_start: 978, // Higgsfield's estimate times the price multiple; this is the most, for 15 seconds at 720p
  ugc_status: 0,
  assets_save: 0,
  social_setup: 0,
  giveaway_plan: 0,
  giveaway_start: 0,
  giveaway_replies: 0,
  giveaway_mark: 0,
  ideas_skip: 0,
  ideas_check: 0,
  product_read: 0,
  ideas_replies: 0,
  ideas_replies_find: 140, // nothing when the run writes no drafts
  drop_threads_find: 140, // nothing when the run writes no drafts
  outbound_targets: 220, // nothing when it finds nobody new; the last batch of each source is free
  trumpet: 0,
  trumpet_find: 120, // nothing when no creators come back
  trumpet_contact: 28, // per creator with an email
  mail_setup: 0,
  followup_offer: 0,
  followup_targets: 0,
  buyers: 0,
  buyer_reply: 12,
  crm: 0,
  crm_inventory: 0,
  crm_save: 0,
  crm_due: 0,
  ideas_replies_save: 0,
  plan: 0,
  today: 0,
  grow_answer: 0,
  job_save: 0,
  grow_notes: 0,
  grow_notes_save: 0,
  site_fixes: 2,
  keyword_research: 6,
  search_positions: 10,
  outreach_targets: 60,
  content_brief: 10,
  check_content: 0,
  record_action: 0,
  record_lesson: 0,
  brain_review: 0,
  record_merges: 0,
  verify: 0,
  bing_connect: 0,
  index_status: 0,
  bing_submit: 0,
  shipped: 0,
  tracking_install: 0,
  tracking_check: 0,
  tracking_repo_check: 0,
  analytics: 0,
  users_activation: 0,
  payments_connect: 0,
  customers_brought: 0,
  repo_read: 0,
  open_pr: 0,
  routine: 0,
  goals_list: 0,
  goals_save: 0,
  funnels_save: 0,
  experiment_create: 0,
  experiment_results: 0,
  experiment_close: 0,
  app_add: 0,
  app_audit: 0,
  app_keywords: 0,
  app_ranks: 0,
  app_countries: 0,
  app_reviews: 0,
  listing_targets: 0,
  app_site: 0,
  app_metadata: 0,
  app_metadata_stage: 0,
  app_screenshots: 0,
  app_screenshots_apply: 0,
  app_purchases: 0,
  app_purchases_stage: 0,
  app_events: 0,
  convert_pages: 0,
  seo_read: 0,
  seo_crawl: 0,
  seo_set: 0,
  aso_set: 0,
  seo_programmatic_check: 0,
  app_prices: 0,
  app_event_create: 0,
  app_featuring: 0,
  app_quora_questions: 0,
  app_bundle_partners: 0,
  app_purchases_promote: 0,
  app_accessibility: 0,
  app_accessibility_stage: 0,
  app_tags: 0,
  app_nomination_create: 0,
  app_cpp_list: 0,
  app_cpp_create: 0,
  app_experiment_list: 0,
  app_experiment_create: 0,
  app_creative_asset: 0,
  app_creative_asset_test: 0,
  app_downloads: 0,
  ads_review: 0,
  ads_propose: 0,
  ads_setup: 0,
  boost_candidates: 0,
  boost_plan: 0,
  boost_record: 0,
  boost_results: 0,
  ad_angles: 9, // a read of peers' ads, said in the line; a read under 14 days old is free
  boost_check: 0,
  boost_countries: 0,
  boost_change: 0,
  bullseye_plan: 0,
  bullseye_add: 0,
  bullseye_find: 50, // nothing when it finds nobody new
  bullseye_batch: 0,
  bullseye_mark: 0,
  bullseye_read: 0,
  bullseye_change: 0,
  reach_find: 220, // Reddit; X is 160
  reach_drafts: 0,
  reach_mark: 0,
  reddit_notices: 0,
  notes_context: 0,
  notes_voice: 0,
  writing_check: 0,
  notes_save: 0,
  listing_skip: 0,
  startup_page: 0,
  errors_skip: 0,
  launch_targets: 0,
  launch_prep: 0,
  build_ideas: 5, // a skill's ideas are free
  agent_inside: 0,
  funnel_check: 0,
  qa_walk: 0,
  ai_offer: 0,
  landing_check: 0, // retired: points to /shipfound:convert, reads nothing; removed the release after
  offer_plan: 0,
  pricing_check: 0,
  ladder: 0,
};
// The agent states the price and waits for a yes above $1, and before every study (SF_CONFIRM_ABOVE_CENTS).
const CONFIRM_ABOVE_CENTS = 100;
const ALWAYS_ASK = new Set(["research_run", "ideas_run"]);
const usd = (cents) => `$${(cents / 100).toFixed(2)}`;
// Not Shipfound's: Claude Code offers these on a server that is not signed in, to start and finish its OAuth.
const HOST_AUTH_TOOLS = new Set(["authenticate", "complete_authentication"]);
// In the spec, not built yet. Allowed only in files that say "not built yet".
const NOT_YET = [
  // the Assets tab's save tool, from another release; the ugc routine skips it when missing
  "assets_save",
  "visibility_rerun",
  "experiment_plan",
  "experiment_hypotheses",
];
// snake_case identifiers that are not tools: report names, filter fields, example events, config keys.
const NOT_TOOLS = new Set([
  // grow.md: the steps product_read's `how` takes
  "first_use",
  "main_use",
  "coming_back",
  "page_changed",
  "comparison_titles",
  "page_types",
  "tested_idea",
  // crm.md: the facts an email fills in per person
  "first_name",
  "signed_up",
  "last_seen",
  // fix.md: errors_skip's reasons
  "in_app",
  "third_party",
  "no_message",
  "cross_origin",
  // research.md: the study's search pattern kinds
  "search_gap",
  "page_family",
  "ai_cited",
  // access-audit.md: the Apple Ads area id; aso.md: Apple Ads delivery and proposal kinds, holdout verdicts
  "apple_ads",
  "on_hold",
  "brand_holdout",
  "resume_keywords",
  "keep_paused",
  "too_few",
  // SKILL.md paying customers: the checkout fields that name the person
  "client_reference_id",
  "sf_user",
  // tripwire.md: the ladder's rung ids
  "first_payment",
  "bigger_payment",
  // bullseye.md: channel names and the user event a test reads
  "x_dm",
  "reddit_dm",
  "plugin_connected",
  // boost.md: the phone capture goal and the hand-off to the signup follow-up
  "setup_link",
  "signup_followup",
  // Flutter's on-device storage, named in the aso routine's rating prompt
  "shared_preferences",
  // convert_pages findings
  "no_way_on",
  "only_in_nav",
  "converts_less",
  // the seo routine's action steps (seo_set actions[].step)
  "new_page",
  "aeo_pages",
  "lost_prompts",
  // packages the aso routine names for rating prompts
  "in_app_review",
  // fields in tool results
  "credits_ask",
  "credit_ending",
  "credit_ends",
  "credit_left",
  "balance_ask",
  // boost_results verdict kinds
  "lost_after_click",
  // launch_targets board ids, and the free tool's t.js event (build.md)
  "show_hn",
  "indie_hackers",
  "product_hunt",
  "tool_run",
  // offer_plan suggestion kinds and the founding offer's record type
  "founding_price",
  "lifetime_deal",
  "pre_order",
  "founding_offer",
  // Stripe Checkout's setting, in the founder's code (offer.md)
  "allow_promotion_codes",
  // content types (content_brief, check_content)
  "answer_page",
  "glossary_term",
  "category_page",
  "help_doc",
  // boost_results verdicts and fields
  "too_early",
  "no_clear_winner",
  "not_launched",
  "needs_numbers",
  // experiment_results verdicts
  "keep_running",
  "control_wins",
  "no_difference",
  "no_data",
  "ai_search",
  "landing_pages",
  "shipped_work",
  "ai_crawlers",
  "page_flow",
  "form_start",
  "ai_engine",
  "landing_page",
  "referrer_host",
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "first_project_created",
  "bearer_token_env_var",
  "mcp_servers",
  "is_suspended",
  "manifest_version",
  "env_http_headers",
  // complete_authentication's input (Claude Code)
  "callback_url",
  // t.js event, and checkout return-URL fields in the founder's code (tracking.md)
  "form_submit",
  "success_url",
  "return_url",
  "redirect_url",
]);
const COMMANDS = ["grow", "login", "audit", "plan", "fix", "convert", "offer", "pricing", "write", "build", "index", "status", "week", "list", "launch", "reach", "outbound", "bullseye", "notes", "research", "ideas", "analytics", "users", "test", "aso", "boost", "video", "shorts", "posts", "followup", "crm", "social", "giveaway", "ugc", "seo", "qa-walk", "tripwire", "ai-offer", "trumpet", "agent-inside"];
const MCP_PREFIX = "mcp__plugin_shipfound_shipfound__";
const BANNED = ["unlock", "supercharge", "10x", "ai-powered"];
const EM_DASH = String.fromCharCode(0x2014);
const API_MCP_URL = "https://api.shipfound.co/mcp";
// Phrases nobody should see in this repo.
const BANNED_PHRASES = ["free scan"];

// ─── helpers ────────────────────────────────────────────────────────────────
function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === ".git" || name === "dist") continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

function readJson(file) {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch (e) {
    fail(file, `invalid JSON: ${e.message}`);
    return null;
  }
}

/** Minimal frontmatter reader: `key: value` lines between --- fences. */
function frontmatter(file) {
  const text = readFileSync(file, "utf8");
  const m = /^---\n([\s\S]*?)\n---\n/.exec(text);
  if (!m) {
    fail(file, "missing frontmatter (--- fences at the top)");
    return null;
  }
  const out = {};
  for (const line of m[1].split("\n")) {
    if (!line.trim()) continue;
    const kv = /^([a-z][a-z-_]*):\s*(.*)$/.exec(line);
    if (!kv) {
      fail(file, `frontmatter line is not "key: value": ${line}`);
      continue;
    }
    let v = kv[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    else if (/^[[{]|: /.test(v) && kv[1] !== "allowed-tools") fail(file, `quote the value of ${kv[1]}; it reads as YAML structure`);
    out[kv[1]] = v;
  }
  return { data: out, body: text.slice(m[0].length) };
}

// ─── manifests ──────────────────────────────────────────────────────────────
const pluginFile = join(ROOT, ".claude-plugin/plugin.json");
const marketFile = join(ROOT, ".claude-plugin/marketplace.json");
const mcpFile = join(ROOT, ".mcp.json");
const plugin = readJson(pluginFile);
const market = readJson(marketFile);
const mcp = readJson(mcpFile);

if (plugin) {
  if (plugin.name !== "shipfound") fail(pluginFile, `name must be "shipfound", got ${plugin.name}`);
  for (const k of ["version", "description", "author", "license"]) if (!plugin[k]) fail(pluginFile, `missing ${k}`);
  if (plugin.author && !plugin.author.name) fail(pluginFile, "author.name is required");
  if (plugin.homepage && !/^https:\/\//.test(plugin.homepage)) fail(pluginFile, "homepage must be an https URL");
}
if (market) {
  if (market.name !== "shipfound") fail(marketFile, `marketplace name must be "shipfound", got ${market.name}`);
  if (!market.owner?.name) fail(marketFile, "owner.name is required");
  if (!Array.isArray(market.plugins) || market.plugins.length === 0) fail(marketFile, "plugins must be a non-empty array");
  const entry = market.plugins?.find((p) => p.name === "shipfound");
  if (!entry) fail(marketFile, 'no plugin entry named "shipfound"');
  else {
    if (typeof entry.source !== "string" || !(entry.source === "." || entry.source.startsWith("./"))) fail(marketFile, 'source must be "./" or another ./ path');
    else if (!existsSync(join(ROOT, entry.source, ".claude-plugin/plugin.json"))) fail(marketFile, `source ${entry.source} has no .claude-plugin/plugin.json`);
    if (plugin && entry.name !== plugin.name) fail(marketFile, "entry name differs from plugin.json name");
    if (entry.version) fail(marketFile, "leave version to plugin.json (it wins at install time)");
  }
}
if (mcp) {
  const s = mcp.mcpServers?.shipfound;
  if (!s) fail(mcpFile, 'mcpServers.shipfound is missing');
  else {
    if (s.type !== "http") fail(mcpFile, `shipfound.type must be "http", got ${s.type}`);
    // /mcp/plugin, which never answers 401 (a 401 sends Claude Code to its own OAuth, which ends on a localhost page):
    // signed out, sign_in signs the session and this machine in on shipfound.co, and the headersHelper
    // sends the machine's secret on every later connection (scripts/device.sh, login routine).
    // ?v= is the plugin's version, so the server can tell the founder when a newer one is out; host=claude tells it apart from Codex's.
    const want = `\${SHIPFOUND_API_URL:-https://api.shipfound.co}/mcp/plugin?v=${plugin?.version}&host=claude`;
    if (s.url !== want) fail(mcpFile, `url must be ${want}, got ${s.url}`);
    if (s.headers?.Authorization) fail(mcpFile, "a static Authorization header would replace the machine's sign-in; API-key users add their own server (README)");
    const m = /\$\{CLAUDE_PLUGIN_ROOT\}\/([^"\s]+)/.exec(s.headersHelper ?? "");
    if (!m || m[1] !== "scripts/device.sh" || !existsSync(join(ROOT, m[1]))) fail(mcpFile, `headersHelper must run scripts/device.sh header, got ${s.headersHelper}`);
  }
}

// ─── Codex manifests ────────────────────────────────────────────────────────
// Codex reads .codex-plugin/plugin.json before .claude-plugin/plugin.json and
// .agents/plugins/marketplace.json before .claude-plugin/marketplace.json, so
// these files decide what Codex installs. The rules below mirror
// ~/.codex/skills/.system/plugin-creator/scripts/validate_plugin.py.
const codexFile = join(ROOT, ".codex-plugin/plugin.json");
const codexMarketFile = join(ROOT, ".agents/plugins/marketplace.json");
const codex = existsSync(codexFile) ? readJson(codexFile) : (fail(codexFile, "missing (Codex would fall back to the Claude manifest and .mcp.json)"), null);
const codexMarket = existsSync(codexMarketFile) ? readJson(codexMarketFile) : (fail(codexMarketFile, "missing"), null);
const SEMVER = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/;
const isHttps = (v) => typeof v === "string" && /^https:\/\/[^/\s]+/.test(v);
const nonEmpty = (v) => typeof v === "string" && v.trim().length > 0;

function checkAsset(file, field, value) {
  if (!nonEmpty(value)) return fail(file, `${field} must be a non-empty relative path`);
  if (!value.startsWith("./") || value.split("/").some((part, i) => (i > 0 && (part === "" || part === "." || part === "..")))) return fail(file, `${field} must start with ./ and stay inside the plugin`);
  if (!existsSync(join(ROOT, value))) fail(file, `${field} points to a missing file: ${value}`);
}

if (codex) {
  const allowed = new Set(["id", "name", "version", "description", "skills", "apps", "mcpServers", "interface", "author", "homepage", "repository", "license", "keywords"]);
  for (const k of Object.keys(codex)) if (!allowed.has(k)) fail(codexFile, `field ${k} is not accepted by Codex plugin validation`);
  if (codex.name !== "shipfound") fail(codexFile, `name must be "shipfound", got ${codex.name}`);
  if (!SEMVER.test(codex.version ?? "")) fail(codexFile, "version must be strict semver");
  if (!nonEmpty(codex.description)) fail(codexFile, "description is required");
  if (!codex.author || typeof codex.author !== "object") fail(codexFile, "author must be an object");
  else {
    for (const k of Object.keys(codex.author)) if (!["name", "email", "url"].includes(k)) fail(codexFile, `author.${k} is not accepted`);
    if (!nonEmpty(codex.author.name)) fail(codexFile, "author.name is required");
    if (codex.author.url !== undefined && !isHttps(codex.author.url)) fail(codexFile, "author.url must be an https URL");
  }
  if ((codex.skills ?? "").replace(/^\.\//, "").replace(/\/+$/, "") !== "skills") fail(codexFile, 'skills must be "./skills/"');
  if (codex.apps !== undefined) fail(codexFile, "apps needs a .app.json; Shipfound has none");
  // A path to Codex's own MCP file makes Codex skip .mcp.json, whose ${SHIPFOUND_API_URL:-...}
  // URL and headersHelper are Claude Code features Codex does not expand. The ChatGPT plugin
  // directory accepts only a path here, not an inline object.
  let codexMcp = null;
  if (codex.mcpServers !== "./.codex-plugin/mcp.json") fail(codexFile, 'mcpServers must be "./.codex-plugin/mcp.json", so Codex ignores the Claude Code .mcp.json');
  else codexMcp = readJson(".codex-plugin/mcp.json");
  const codexMcpFile = ".codex-plugin/mcp.json";
  const servers = codexMcp?.mcpServers;
  const server = servers?.shipfound;
  if (!codexMcp) {
    /* reported above */
  } else if (!servers || typeof servers !== "object" || Array.isArray(servers)) fail(codexMcpFile, "mcpServers must be an object");
  else if (!server) fail(codexMcpFile, "mcpServers.shipfound is missing");
  else {
    for (const k of Object.keys(servers)) if (k !== "shipfound") fail(codexMcpFile, `unexpected MCP server ${k}`);
    if (!["http", "streamable_http", "streamable-http"].includes(server.type)) fail(codexMcpFile, `mcpServers.shipfound.type must be an HTTP transport, got ${server.type}`);
    // ?v= is the plugin's version, so the server can tell the founder when a newer one is out.
    if (server.url !== `${API_MCP_URL}?v=${codex.version}`) fail(codexMcpFile, `mcpServers.shipfound.url must be ${API_MCP_URL}?v=${codex.version}, got ${server.url}`);
    if (/\$\{/.test(JSON.stringify(server))) fail(codexMcpFile, "Codex does not expand ${...} in plugin MCP config");
    if (server.bearer_token_env_var) fail(codexMcpFile, "bearer_token_env_var fails startup when the variable is unset, which breaks the OAuth default; use env_http_headers");
    // The ChatGPT plugin directory connects only no-auth or OAuth servers, and treats a header change as a new server.
    for (const k of ["http_headers", "env_http_headers", "headers"]) if (server[k] !== undefined) fail(codexMcpFile, `mcpServers.shipfound.${k}: the server signs in with OAuth only; an API key goes on a separate server (docs/codex.md)`);
    for (const k of ["command", "args", "headersHelper", "http_headers_helper"]) if (server[k] !== undefined) fail(codexMcpFile, `mcpServers.shipfound.${k} is not used; the server is remote and the helper cannot see SHIPFOUND_API_KEY`);
  }
  const ui = codex.interface;
  if (!ui || typeof ui !== "object") fail(codexFile, "interface must be an object");
  else {
    const uiAllowed = new Set(["displayName", "shortDescription", "longDescription", "developerName", "category", "capabilities", "websiteURL", "supportURL", "privacyPolicyURL", "termsOfServiceURL", "brandColor", "composerIcon", "logo", "logoDark", "screenshots", "defaultPrompt", "default_prompt"]);
    for (const k of Object.keys(ui)) if (!uiAllowed.has(k)) fail(codexFile, `interface.${k} is not accepted`);
    for (const k of ["displayName", "shortDescription", "longDescription", "developerName", "category"]) if (!nonEmpty(ui[k])) fail(codexFile, `interface.${k} is required`);
    if (!Array.isArray(ui.capabilities) || !ui.capabilities.every(nonEmpty)) fail(codexFile, "interface.capabilities must be an array of strings");
    const prompts = ui.defaultPrompt ?? ui.default_prompt;
    if (!Array.isArray(prompts) || prompts.length === 0) fail(codexFile, "interface.defaultPrompt is required");
    else {
      if (prompts.length > 3) fail(codexFile, "interface.defaultPrompt: Codex shows only the first 3");
      for (const p of prompts) if (!nonEmpty(p) || p.length > 128) fail(codexFile, `interface.defaultPrompt entry must be 1 to 128 characters: ${p}`);
    }
    for (const k of ["websiteURL", "supportURL", "privacyPolicyURL", "termsOfServiceURL"]) if (ui[k] !== undefined && !isHttps(ui[k])) fail(codexFile, `interface.${k} must be an https URL`);
    if (ui.brandColor !== undefined && !/^#[0-9A-F]{6}$/i.test(ui.brandColor)) fail(codexFile, "interface.brandColor must be #RRGGBB");
    for (const k of ["composerIcon", "logo", "logoDark"]) if (ui[k] !== undefined) checkAsset(codexFile, `interface.${k}`, ui[k]);
    for (const [i, s] of (ui.screenshots ?? []).entries()) checkAsset(codexFile, `interface.screenshots[${i}]`, s);
  }
  // One plugin, two manifests: the shared fields must agree.
  if (plugin) {
    for (const k of ["name", "version", "description", "homepage", "repository", "license"]) {
      if (plugin[k] !== codex[k]) fail(codexFile, `${k} differs from .claude-plugin/plugin.json`);
    }
    if (plugin.author?.name !== codex.author?.name || plugin.author?.url !== codex.author?.url) fail(codexFile, "author differs from .claude-plugin/plugin.json");
    if (JSON.stringify(plugin.keywords ?? []) !== JSON.stringify(codex.keywords ?? [])) fail(codexFile, "keywords differ from .claude-plugin/plugin.json");
  }
}
if (mcp?.mcpServers?.shipfound?.url) {
  // Same API as the Codex manifest: Codex signs in with OAuth through /mcp's 401, Claude Code on /mcp/plugin.
  const fallback = /:-([^}]+)\}(\/mcp)(?:\/plugin)?(\?[^"]*)?$/.exec(mcp.mcpServers.shipfound.url);
  if (!fallback || `${fallback[1]}${fallback[2]}` !== API_MCP_URL) fail(mcpFile, `the default URL must be ${API_MCP_URL}, on the same API as the Codex manifest`);
}
if (codexMarket) {
  if (codexMarket.name !== (market?.name ?? "shipfound")) fail(codexMarketFile, `marketplace name must match .claude-plugin/marketplace.json (${market?.name})`);
  if (!/^[A-Za-z0-9_-]+$/.test(codexMarket.name ?? "")) fail(codexMarketFile, "marketplace name may only use letters, digits, _ and -");
  if (!nonEmpty(codexMarket.interface?.displayName)) fail(codexMarketFile, "interface.displayName is required");
  const entries = Array.isArray(codexMarket.plugins) ? codexMarket.plugins : (fail(codexMarketFile, "plugins must be an array"), []);
  const entry = entries.find((p) => p.name === "shipfound");
  if (!entry) fail(codexMarketFile, 'no plugin entry named "shipfound"');
  else {
    const path = typeof entry.source === "string" ? entry.source : entry.source?.source === "local" ? entry.source.path : null;
    if (path === null) fail(codexMarketFile, "source must be a local path (the plugin is this repo)");
    else if (!(path === "." || path === "./")) fail(codexMarketFile, `source path must be "./" (the repo root is the plugin), got ${path}`);
    else if (!existsSync(join(ROOT, ".codex-plugin/plugin.json"))) fail(codexMarketFile, "source has no .codex-plugin/plugin.json");
    if (!["NOT_AVAILABLE", "AVAILABLE", "INSTALLED_BY_DEFAULT"].includes(entry.policy?.installation)) fail(codexMarketFile, "policy.installation must be NOT_AVAILABLE, AVAILABLE or INSTALLED_BY_DEFAULT");
    if (!["ON_INSTALL", "ON_USE"].includes(entry.policy?.authentication)) fail(codexMarketFile, "policy.authentication must be ON_INSTALL or ON_USE");
    if (entry.policy?.installation === "NOT_AVAILABLE") fail(codexMarketFile, "policy.installation NOT_AVAILABLE hides the plugin");
    if (!nonEmpty(entry.category)) fail(codexMarketFile, "category is required");
    if (entry.version) fail(codexMarketFile, "leave version to .codex-plugin/plugin.json");
  }
}

// Codex skill metadata (agents/openai.yaml). No YAML parser here: check the lines we rely on.
const openaiYaml = join(ROOT, "skills/shipfound/agents/openai.yaml");
if (!existsSync(openaiYaml)) fail(openaiYaml, "missing");
else {
  const y = readFileSync(openaiYaml, "utf8");
  const val = (key) => new RegExp(`^\\s+${key}:\\s*"([^"]*)"\\s*$`, "m").exec(y)?.[1];
  for (const top of y.split("\n").filter((l) => /^[a-z_]+:/.test(l)).map((l) => l.split(":")[0])) {
    if (!["interface", "policy", "dependencies"].includes(top)) fail(openaiYaml, `top-level key ${top} is not accepted`);
  }
  if (!nonEmpty(val("display_name"))) fail(openaiYaml, 'interface.display_name is required (quoted)');
  const short = val("short_description") ?? "";
  if (short.length < 25 || short.length > 64) fail(openaiYaml, `interface.short_description must be 25 to 64 characters, got ${short.length}`);
  if (!/\$shipfound(:shipfound)?\b/.test(val("default_prompt") ?? "")) fail(openaiYaml, "interface.default_prompt must name the skill ($shipfound:shipfound)");
  if (val("url") !== API_MCP_URL) fail(openaiYaml, `dependencies.tools url must be ${API_MCP_URL}`);
  if (val("transport") !== "streamable_http") fail(openaiYaml, 'dependencies.tools transport must be "streamable_http"');
  if (/allow_implicit_invocation:\s*false/.test(y)) fail(openaiYaml, "the skill must stay implicitly invocable; Codex users start routines by asking in words");
}

// ─── commands and skills ────────────────────────────────────────────────────
const cmdDir = join(ROOT, "commands");
const cmdFiles = existsSync(cmdDir) ? readdirSync(cmdDir).filter((f) => f.endsWith(".md")) : [];
for (const c of COMMANDS) if (!cmdFiles.includes(`${c}.md`)) fail(cmdDir, `missing command ${c}.md`);
const CMD_KEYS = new Set(["description", "argument-hint", "allowed-tools", "model", "disable-model-invocation", "user-invocable"]);
// One door (founder, Dec 7: "I usually only use grow"): only these show in the founder's / menu. Every other command is
// hidden with user-invocable: false; grow starts it when its move is picked, and the founder can ask for it in words.
const VISIBLE_COMMANDS = ["grow", "status"];
for (const f of cmdFiles) {
  const file = join(cmdDir, f);
  const fm = frontmatter(file);
  if (!fm) continue;
  for (const k of Object.keys(fm.data)) if (!CMD_KEYS.has(k)) fail(file, `unknown frontmatter key ${k}`);
  if (!fm.data.description || fm.data.description.length < 10) fail(file, "description is missing or too short");
  if (fm.data.description && fm.data.description.length > 250) fail(file, "description over 250 characters");
  if (/\$ARGUMENTS/.test(fm.body) && !fm.data["argument-hint"]) fail(file, "uses $ARGUMENTS but has no argument-hint");
  if (!/shipfound skill/.test(fm.body)) fail(file, "does not point at the shipfound skill");
  const visible = VISIBLE_COMMANDS.includes(f.replace(/\.md$/, ""));
  if (visible && fm.data["user-invocable"] !== undefined) fail(file, "a founder command (VISIBLE_COMMANDS) stays in the / menu: no user-invocable");
  if (!visible && fm.data["user-invocable"] !== "false") fail(file, "only grow and status show in the / menu: add user-invocable: false (grow starts this one)");
  if (fm.data["disable-model-invocation"] === "true") fail(file, "grow starts commands through the Skill tool: never disable-model-invocation");
  // One source of truth: the procedure lives in the routine, which Codex reads too.
  const routine = f.replace(/\.md$/, "");
  const routineRef = `\${CLAUDE_PLUGIN_ROOT}/skills/shipfound/routines/${routine}.md`;
  if (!fm.body.includes(routineRef)) fail(file, `does not start its routine (${routineRef})`);
  else if (!existsSync(join(ROOT, "skills/shipfound/routines", `${routine}.md`))) fail(file, `routine file skills/shipfound/routines/${routine}.md is missing`);
  if (/^## /m.test(fm.body) || fm.body.split("\n").length > 12) fail(file, "keep the command a thin wrapper; the procedure belongs in its routine");
  // Codex copies argument-free plugin commands into stray "source-command-*" skills;
  // commands that take $ARGUMENTS are skipped, so every command takes input.
  if (!/\$ARGUMENTS/.test(fm.body)) fail(file, "must pass $ARGUMENTS to its routine (also keeps Codex from copying it into a stray skill)");
  for (const t of (fm.data["allowed-tools"] ?? "").split(/,\s*/).filter(Boolean)) {
    if (!t.startsWith("mcp__")) continue;
    if (!t.startsWith(MCP_PREFIX)) {
      fail(file, `allowed-tools entry ${t} is not a Shipfound tool (${MCP_PREFIX}<name>)`);
      continue;
    }
    const name = t.slice(MCP_PREFIX.length);
    if (HOST_AUTH_TOOLS.has(name)) continue;
    if (!(name in TOOLS)) fail(file, `allowed-tools names unknown tool ${name}`);
    else if (TOOLS[name] > CONFIRM_ABOVE_CENTS || ALWAYS_ASK.has(name)) fail(file, `allowed-tools pre-approves ${name} (${usd(TOOLS[name])}); tools over ${usd(CONFIRM_ABOVE_CENTS)}, and studies, must ask first`);
  }
}

const skillsDir = join(ROOT, "skills");
const skillDirs = existsSync(skillsDir) ? readdirSync(skillsDir).filter((d) => statSync(join(skillsDir, d)).isDirectory()) : [];
if (!skillDirs.includes("shipfound")) fail(skillsDir, "missing skills/shipfound");
for (const d of skillDirs) {
  const file = join(skillsDir, d, "SKILL.md");
  if (!existsSync(file)) {
    fail(join(skillsDir, d), "missing SKILL.md");
    continue;
  }
  const fm = frontmatter(file);
  if (!fm) continue;
  if (fm.data.name !== d) fail(file, `name must match its folder (${d}), got ${fm.data.name}`);
  // Keys both hosts accept (Codex's quick_validate.py allows only these).
  for (const k of Object.keys(fm.data)) if (!["name", "description", "license", "allowed-tools", "metadata"].includes(k)) fail(file, `frontmatter key ${k} is not accepted by Codex`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(fm.data.name ?? "") || (fm.data.name ?? "").length > 64) fail(file, "name must be kebab-case, at most 64 characters");
  if (!fm.data.description) fail(file, "description is required");
  else if (fm.data.description.length > 1024) fail(file, `description is ${fm.data.description.length} characters; keep it under 1024`);
  const lines = fm.body.split("\n").length;
  if (lines > 500) fail(file, `SKILL.md is ${lines} lines; move detail into references/`);
  for (const t of Object.keys(TOOLS)) if (!fm.body.includes(`\`${t}\``)) fail(file, `does not describe the tool ${t}`);
}

// ─── routines and host neutrality ───────────────────────────────────────────
const skillRoot = join(ROOT, "skills/shipfound");
const routineDir = join(skillRoot, "routines");
const routineFiles = existsSync(routineDir) ? readdirSync(routineDir).filter((f) => f.endsWith(".md")) : [];
for (const c of COMMANDS) if (!routineFiles.includes(`${c}.md`)) fail(routineDir, `missing routine ${c}.md`);
for (const f of routineFiles) if (!COMMANDS.includes(f.replace(/\.md$/, ""))) fail(join(routineDir, f), "routine without a command; add it to COMMANDS and commands/");
const skillMdFile = join(skillRoot, "SKILL.md");
const skillMd = existsSync(skillMdFile) ? readFileSync(skillMdFile, "utf8") : "";
for (const c of COMMANDS) {
  if (!skillMd.includes(`](routines/${c}.md)`)) fail(skillMdFile, `routines table does not link routines/${c}.md`);
  if (!skillMd.includes(`\`/shipfound:${c}`)) fail(skillMdFile, `routines table does not give the Claude Code command for ${c}`);
}
// Everything under skills/ is read by both hosts.
for (const file of walk(skillRoot).filter((f) => f.endsWith(".md"))) {
  const text = readFileSync(file, "utf8");
  if (text.includes("${CLAUDE_PLUGIN_ROOT}")) fail(file, "${CLAUDE_PLUGIN_ROOT} is Claude Code only; use a relative link");
  if (text.includes("$ARGUMENTS")) fail(file, "$ARGUMENTS is Claude Code only; say \"the founder's input\"");
  if (file.startsWith(routineDir)) {
    if (/\/shipfound:/.test(text)) fail(file, "routines name other routines (\"the fix routine\"); commands are host specific");
    if (/\bin Chrome\b|\bmcp__/.test(text)) fail(file, "routines say \"the browser\"; SKILL.md maps it per host");
  }
}
// The hard lines in AGENTS.md (for MCP-only setups) must say what SKILL.md says.
const agentsFile = join(ROOT, "AGENTS.md");
if (existsSync(agentsFile) && skillMd) {
  const agents = readFileSync(agentsFile, "utf8");
  const section = (text) => text.split("## Hard lines")[1]?.split("\n## ")[0] ?? "";
  const leads = [...section(skillMd).matchAll(/^\d+\. \*\*(.+?)\*\*/gm)].map((m) => m[1].replace(/[.]$/, "").replace(/`/g, ""));
  const theirs = section(agents).replace(/`/g, "");
  if (leads.length !== 8) fail(skillMdFile, `expected 8 hard lines, found ${leads.length}`);
  if ((theirs.match(/^\d+\. /gm) ?? []).length !== leads.length) fail(agentsFile, "hard lines count differs from SKILL.md");
  for (const lead of leads) if (!theirs.includes(lead)) fail(agentsFile, `hard line missing or reworded: "${lead}"`);
}

// ─── text checks across the repo ────────────────────────────────────────────
const TEXT = /\.(md|json|ts|js|mjs|sh|toml|txt|yaml|yml)$/;
const files = walk(ROOT).filter((f) => TEXT.test(f) || f.endsWith("LICENSE"));
const DOCS = files.filter((f) => f.endsWith(".md"));

for (const file of files) {
  const text = readFileSync(file, "utf8");
  text.split("\n").forEach((line, i) => {
    if (line.includes(EM_DASH)) fail(file, `line ${i + 1}: em dash`);
    const lower = line.toLowerCase();
    const hits = BANNED.filter((w) => lower.includes(w));
    // The one line that lists all four, to ban them, is allowed.
    if (hits.length > 0 && hits.length < BANNED.length) fail(file, `line ${i + 1}: banned word "${hits.join('", "')}"`);
    for (const phrase of BANNED_PHRASES) if (lower.includes(phrase) && !file.endsWith("validate.mjs")) fail(file, `line ${i + 1}: "${phrase}"`);
  });
}

for (const file of DOCS) {
  const text = readFileSync(file, "utf8");
  const notYetOk = /not built yet/i.test(text);
  for (const m of text.matchAll(new RegExp(`${MCP_PREFIX}([a-z_]+)`, "g"))) {
    if (!(m[1] in TOOLS) && !HOST_AUTH_TOOLS.has(m[1])) fail(file, `unknown tool ${m[1]}`);
  }
  for (const m of text.matchAll(/`([a-z][a-z0-9]*(?:_[a-z0-9]+)+)`/g)) {
    const t = m[1];
    if (t in TOOLS || NOT_TOOLS.has(t) || HOST_AUTH_TOOLS.has(t)) continue;
    if (NOT_YET.includes(t)) {
      if (!notYetOk) fail(file, `mentions ${t}, which is not built yet, without saying so`);
      continue;
    }
    fail(file, `\`${t}\` looks like a tool name but is not in the tool table (add it to NOT_TOOLS if it is not a tool)`);
  }
  // Relative links resolve.
  for (const m of text.matchAll(/\]\(([^)#\s]+)(?:#[^)]*)?\)/g)) {
    const target = m[1];
    if (/^[a-z]+:/.test(target)) continue;
    if (!existsSync(resolve(dirname(file), target))) fail(file, `broken link ${target}`);
  }
}

// ─── crawler lists ──────────────────────────────────────────────────────────
const crawlersFile = join(ROOT, "snippets/crawlers.json");
const crawlers = existsSync(crawlersFile) ? readJson(crawlersFile) : (fail(crawlersFile, "missing"), null);
const tokens = crawlers?.crawlers?.map((c) => c.match) ?? [];
const snippetDir = join(ROOT, "snippets");
const snippets = existsSync(snippetDir) ? readdirSync(snippetDir).filter((f) => /\.(ts|js|mjs)$/.test(f)) : [];
for (const name of ["astro-middleware.ts", "nuxt-server-middleware.ts", "sveltekit-hooks.server.ts", "node-server-middleware.mjs", "cloudflare-worker.js", "log-shipper.mjs"]) {
  if (!snippets.includes(name)) fail(snippetDir, `missing snippet ${name}`);
}
for (const f of snippets) {
  const file = join(snippetDir, f);
  const text = readFileSync(file, "utf8");
  const m = /BOT_TOKENS\s*=\s*\[([\s\S]*?)\]/.exec(text);
  if (!m) {
    fail(file, "no BOT_TOKENS list");
    continue;
  }
  const list = [...m[1].matchAll(/"([^"]+)"/g)].map((x) => x[1]);
  if (JSON.stringify(list) !== JSON.stringify(tokens)) fail(file, "BOT_TOKENS differs from snippets/crawlers.json");
  for (const needle of ["/t/crawler", "x-shipfound-secret", "800"]) if (!text.includes(needle)) fail(file, `missing ${needle}`);
  if (!text.includes("https://t.shipfound.co")) fail(file, "default tracker must be https://t.shipfound.co");
}

function crawlerPairs(ts) {
  return [...ts.matchAll(/bot:\s*"([^"]+)",\s*match:\s*\[([^\]]*)\]/g)].map((m) => [m[1], [...m[2].matchAll(/"([^"]+)"/g)].map((x) => x[1]).join("|")]);
}
const ours = crawlers?.crawlers?.map((c) => [c.bot, c.match]) ?? [];
for (const [label, path] of [
  ["packages/shared", join(MONOREPO, "packages/shared/src/shipfound/crawlers.ts")],
  ["@shipfound/next", join(MONOREPO, "packages/sdk-next/src/crawlers.ts")],
]) {
  if (!existsSync(path)) continue;
  const theirs = crawlerPairs(readFileSync(path, "utf8"));
  if (JSON.stringify(theirs) !== JSON.stringify(ours)) fail(crawlersFile, `crawler list differs from ${label} (${relative(MONOREPO, path)})`);
  else notes.push(`crawler list matches ${label}`);
}

// ─── drift against BUILD.md (monorepo only) ─────────────────────────────────
const buildMd = join(MONOREPO, "docs/shipfound/BUILD.md");
if (existsSync(buildMd)) {
  const text = readFileSync(buildMd, "utf8");
  const section = text.split("## MCP tools")[1]?.split("\n## ")[0] ?? "";
  const table = {};
  // "free", "$0.04", "free first baseline, then $1.90", "$1.49 Reddit, $1.09 X": the price after "then", else the highest, in cents.
  const cents = (d) => Math.round(Number(d) * 100);
  for (const m of section.matchAll(/^\| `([a-z_]+)` \| ([^|]*) \|/gm)) {
    const price = m[2].trim();
    const then = /then \$(\d+(?:\.\d+)?)/.exec(price);
    const all = [...price.matchAll(/\$(\d+(?:\.\d+)?)/g)].map((x) => cents(x[1]));
    table[m[1]] = then ? cents(then[1]) : all.length ? Math.max(...all) : /^free\b/.test(price) ? 0 : NaN;
  }
  const a = Object.keys(table).sort().join(",");
  const b = Object.keys(TOOLS).sort().join(",");
  if (a !== b) fail(buildMd, `tool table drifted. BUILD.md: ${a}. validate.mjs: ${b}`);
  for (const [t, c] of Object.entries(table)) if (t in TOOLS && TOOLS[t] !== c) fail(buildMd, `${t} costs ${Number.isNaN(c) ? "an unreadable price" : usd(c)} in BUILD.md, ${usd(TOOLS[t])} here`);
  if (a === b) notes.push(`tool table matches BUILD.md (${Object.keys(table).length} tools)`);
}

// ─── report ─────────────────────────────────────────────────────────────────
for (const n of notes) console.log(`ok   ${n}`);
console.log(`ok   ${cmdFiles.length} commands, ${skillDirs.length} skill, ${snippets.length} snippets, ${files.length} files scanned`);
if (errors.length) {
  for (const e of errors) console.error(`FAIL ${e}`);
  console.error(`\n${errors.length} problem${errors.length === 1 ? "" : "s"}`);
  process.exit(1);
}
console.log("Validation passed");
