// GET /api/paper?f=5054_s23_qp_22.pdf&d=O-Level/Physics-5054/2023-May-June/ : is this file up? b = PastPapers.co, a = PapaCambridge, asked only when b does not have it. 1 yes, 0 no, null can't tell.
// It only asks whether the file is there. No paper is read, kept or passed on.
const A = "https://pastpapers.papacambridge.com/directories/CAIE/CAIE-pastpapers/upload/", B = "https://pastpapers.co/caie/";
const up = async (u) => { try { const r = await fetch(u, { method: "HEAD", redirect: "manual", signal: AbortSignal.timeout(6000) }); if (r.ok) return /pdf|octet/i.test(r.headers.get("content-type") || "") && r.headers.get("content-length") !== "0" ? 1 : 0; return r.status === 401 || r.status === 403 || r.status === 429 ? null : 0; } catch (e) { return 0; } };
export default async function handler(req, res) {
  const q = new URL(req.url, "https://x").searchParams, f = q.get("f") || "", d = q.get("d") || "";
  res.setHeader("Content-Type", "application/json");
  if (!/^\d{4}_[msw]\d{2}_[a-z0-9]{2,4}(_[0-9a-z+]{1,16})?\.pdf$/i.test(f) || (d && !/^(O-Level|A-Level|IGCSE)\/[A-Za-z&-]{2,60}-\d{4}\/20\d\d-[A-Za-z-]{5,9}\/$/.test(d))) { res.statusCode = 400; return res.end('{"error":"Bad file name"}'); }
  const b = d ? await up(B + d + encodeURIComponent(f)) : null, a = b === 1 ? null : await up(A + encodeURIComponent(f));
  res.setHeader("Cache-Control", b === 1 || (!d && a === 1) ? "public, max-age=3600, s-maxage=86400" : "public, max-age=60, s-maxage=300");
  res.end(JSON.stringify({ a, b }));
}
