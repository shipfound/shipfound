// Shipfound crawler beacon for a Node server that renders its own pages
// (Express, Connect, or a plain http server). Save next to the server's entry
// file and mount it before the routes:
//
//   import { shipfoundCrawlers } from "./shipfound-crawlers.mjs";
//   app.use(shipfoundCrawlers);
//
// Koa, Fastify and Hono: call sendCrawlerHit from their own response hook
// (Koa after `await next()`, Fastify `onResponse`, Hono after `await next()`).
// CommonJS projects: swap the exports for module.exports.
//
// Servers in another language (PHP, Python, Ruby, Go): port these lines in
// the server's own idiom. The wire format is the same everywhere: only for a
// crawler user agent, after the response, POST /t/crawler with the header
// x-shipfound-secret and the body { k, ua, path, status, ms, ip }, give up
// after 800 ms, ignore every error.
//
// Env: SHIPFOUND_SITE_KEY (sf_...), SHIPFOUND_SECRET (sfs_..., keep it
// secret), SHIPFOUND_TRACKER_URL (optional, default https://t.shipfound.co).
// The values come from the tracking_install tool.

// Copy of Shipfound's crawler list. Lower-case user agent substrings.
const BOT_TOKENS = [
  "oai-searchbot", "chatgpt-user", "gptbot",
  "perplexity-user", "perplexitybot",
  "claude-user", "claude-searchbot", "claudebot",
  "google-inspectiontool", "googlebot", "bingbot",
  "applebot", "duckassistbot", "meta-externalagent", "bytespider", "ccbot", "amazonbot",
];

function isCrawler(ua) {
  const s = String(ua || "").toLowerCase();
  return s !== "" && BOT_TOKENS.some((t) => s.includes(t));
}

/** Fire-and-forget: never awaited before the response, gives up after 800 ms. */
export async function sendCrawlerHit({ ua, path, status, ms, ip }) {
  const siteKey = process.env.SHIPFOUND_SITE_KEY;
  const secret = process.env.SHIPFOUND_SECRET;
  if (!siteKey || !secret || !isCrawler(ua)) return;
  const tracker = (process.env.SHIPFOUND_TRACKER_URL || "https://t.shipfound.co").replace(/\/+$/, "");
  try {
    await fetch(`${tracker}/t/crawler`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-shipfound-secret": secret },
      body: JSON.stringify({
        k: siteKey,
        ua: String(ua).slice(0, 500),
        path: String(path || "/").slice(0, 2000),
        status,
        ms,
        ...(ip ? { ip: String(ip).slice(0, 64) } : {}),
      }),
      signal: AbortSignal.timeout(800),
    });
  } catch {
    // Drop the hit, never the page.
  }
}

/** Express or Connect middleware. */
export function shipfoundCrawlers(req, res, next) {
  const started = Date.now();
  try {
    res.once("finish", () => {
      const forwarded = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
      void sendCrawlerHit({
        ua: req.headers["user-agent"],
        path: String(req.originalUrl || req.url || "/").split("?")[0],
        status: res.statusCode,
        ms: Date.now() - started,
        ip: forwarded || req.socket?.remoteAddress,
      });
    });
  } catch {
    // Never break the page.
  }
  next();
}
