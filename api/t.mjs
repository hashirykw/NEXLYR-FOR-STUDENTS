// POST /api/t: one page view or step, passed on to track() with the visitor's country and city from Vercel. No IP address is stored.
const DB = "https://pklonzjnwvtkddksfjza.supabase.co", KEY = "sb_publishable_BXjAaXWc9P4S9oGIjUpYDw_ZVhorrVz";
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store"); res.statusCode = 204;
  try {
    if (req.method !== "POST" || /bot|crawl|spider|slurp|lighthouse|headless|preview|facebookexternalhit|whatsapp/i.test(req.headers["user-agent"] || "")) return res.end();
    let b = req.body; if (typeof b === "string") b = JSON.parse(b); if (!b || typeof b !== "object" || JSON.stringify(b).length > 800) return res.end();
    const h = (k) => { try { return decodeURIComponent(req.headers[k] || ""); } catch (e) { return ""; } };
    await fetch(`${DB}/rest/v1/rpc/track`, { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify({ p: { ...b, c: h("x-vercel-ip-country"), y: h("x-vercel-ip-city") } }), signal: AbortSignal.timeout(4000) });
  } catch (e) {}
  res.end();
}
