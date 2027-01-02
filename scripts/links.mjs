// Two jobs for Google, both used by build.mjs:
// 1. links(): a short list under every subject page that leads to the same subject's past papers, notes, chapters and practice papers, and to pages few others lead to.
// 2. dates(): the real "last changed" day of every page in sitemap.xml. A page gets a new day only when its words change (kept in scripts/lastmod.json).
import fs from "node:fs"; import path from "node:path"; import crypto from "node:crypto"; import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), SITE = "https://yourexaminer.com";
const has = (u) => fs.existsSync(path.join(root, u, "index.html")), dirs = (u) => (fs.existsSync(path.join(root, u)) ? fs.readdirSync(path.join(root, u), { withFileTypes: true }).filter((d) => d.isDirectory() && has(`${u}/${d.name}`)).map((d) => d.name) : []);
const plain = (s) => s.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim(), code = (s) => s.match(/(\d{4})$/)[1];
const title = (u) => plain((fs.readFileSync(path.join(root, u, "index.html"), "utf8").match(/<title>([\s\S]*?)<\/title>/) || [])[1] || "");
// IGCSE subjects whose content is close to an O Level we have notes for
const NEAR = { "0625": "5054", "0620": "5070", "0610": "5090", "0580": "4024", "0606": "4037", "0478": "2210", "0452": "7707", "0455": "2281" };
const GULF = [["UAE", "/igcse-uae"], ["Saudi Arabia", "/igcse-saudi-arabia"], ["Qatar", "/igcse-qatar"], ["Kuwait", "/igcse-kuwait"], ["Bahrain", "/igcse-bahrain"], ["Oman", "/igcse-oman"]].filter(([, u]) => has(u)).map(([n, u]) => [u, `IGCSE in ${n}`]);
const OLEV = [["/o-level-means-which-class", "O Level means which class?"], ["/o-level-kya-hai", "O Level kya hai?"], ["/o-level-subjects", "O Level subjects"], ["/a-level-subjects", "A Level subjects"]];
const EQ = [["/ibcc-equivalence-calculator", "O Level equivalence calculator"], ["/a-level-equivalence-calculator", "A Level equivalence calculator"], ["/university-guide", "University guide"]];
const PLAN = [["/exam-timetable-2027", "Exam dates 2027"], ["/revision-plan-2027", "Revision plan to May 2027"], ["/cambridge-syllabus-changes", "Syllabus changes 2027"]];
const SETS = { "/igcse": ["IGCSE by country", GULF], "/igcse-past-papers": ["IGCSE by country", GULF], "/igcse-syllabus": ["IGCSE by country", GULF], ...Object.fromEntries(GULF.map(([u]) => [u, ["IGCSE by country", GULF]])), ...Object.fromEntries(OLEV.map(([u]) => [u, ["More about O and A Level", OLEV]])), ...Object.fromEntries(EQ.map(([u]) => [u, ["Marks and university", EQ]])), ...Object.fromEntries(PLAN.map(([u]) => [u, ["Plan for 2027", PLAN]])) };

let S = null; const load = () => { S = new Map(); const at = (c) => S.get(c) || S.set(c, { c }).get(c), F = dirs("formula-sheets");
  for (const d of dirs("past-papers")) if (/-\d{4}$/.test(d)) { const s = at(code(d)); s.past = "/past-papers/" + d; s.n = title(s.past).split(/ Past Papers/)[0].replace(/ \d{4}$/, ""); }
  for (const d of dirs("notes")) { const s = at(code(d)), u = "/notes/" + d; s.notes = u; if (has(u + "/key-notes")) s.key = u + "/key-notes"; s.ch = dirs(u).filter((x) => x !== "key-notes").map((x) => [`${u}/${x}`, title(`${u}/${x}`).split(/: [OA] Level/)[0]]); }
  for (const d of dirs("practice-papers")) { const s = at(code(d)), u = "/practice-papers/" + d; s.prac = u; s.pp = dirs(u).sort().map((x) => [`${u}/${x}`, `Practice ${x.replace("paper-", "Paper ")}`]); }
  for (const d of dirs("what-came-up")) at(code(d)).came = "/what-came-up/" + d;
  for (const s of S.values()) s.f = F.find((x) => x.split("-").includes(s.c)); };
const list = (h, L) => `<section class="sxln"><h2>${h}</h2><nav class="sxl" aria-label="${h}">${L.map(([u, t]) => `<a href="${u}">${t}</a>`).join("")}</nav></section>`;

export const links = (url, html) => { if (!S) load(); html = html.replace(/\n?<!-- ln -->[\s\S]*?<!-- \/ln -->/g, ""); if (!html.includes("</main>")) return html; let h = ""; const m = url.match(/^\/(past-papers|notes|practice-papers|what-came-up)\/[^/]*?(\d{4})(\/.+)?$/);
  if (m && S.has(m[2]) && S.get(m[2]).n) { const s = S.get(m[2]), N = `${s.n} ${s.c}`, near = S.get(NEAR[s.c]), L = [[s.past, `${N} past papers`], [s.notes, `${N} notes`], [s.key, `${N} quick revision notes`], [s.prac, `${N} practice papers`], ...(m[1] === "practice-papers" && !m[3] ? [] : s.pp || []), [s.came, `What came up in June 2026`], [s.f && "/formula-sheets/" + s.f, "Formula sheet"]];
    if (near && near.notes) L.push([near.notes, `Notes for the matching ${near.n} ${near.c}`], [near.prac, `Practice papers for ${near.n} ${near.c}`]);
    const K = L.filter(([u]) => u && u !== url); if (K.length) h += list(`Everything for ${N}`, K);
    const ch = (s.ch || []).filter(([u]) => u !== url); if (ch.length && m[1] !== "practice-papers" && !(m[1] === "notes" && !m[3])) h += list(`${N} notes by topic`, ch); }
  else if (SETS[url]) { const [t, L] = SETS[url], K = L.filter(([u]) => u !== url && has(u)); if (K.length) h = list(t, K); }
  if (!h) return html;
  if (!html.includes("more.css")) { const i = html.lastIndexOf('<link rel="stylesheet"'), e = html.indexOf(">", i) + 1; html = html.slice(0, e) + '\n<link rel="stylesheet" href="/assets/css/more.css">' + html.slice(e); }
  const at = html.includes("<!-- /sx -->") ? "<!-- /sx -->" : "</main>"; return html.replace(at, () => `${at}\n<!-- ln --><div class="wrap sx">${h}</div><!-- /ln -->`); };

// the words of a page, without menus, shared parts and file names
export const words = (s) => plain((s.match(/<title>[\s\S]*?<\/title>/) || [""])[0] + " " + ((s.match(/<main[\s\S]*<\/main>/) || [s])[0] + (s.match(/<!-- sx -->[\s\S]*?<!-- \/sx -->/) || [""])[0]).replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/g, " "));
export const dates = () => { const f = path.join(root, "scripts/lastmod.json"), old = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : {}, now = {}, today = new Date().toISOString().slice(0, 10), sm = path.join(root, "sitemap.xml"); let fresh = 0;
  const x = fs.readFileSync(sm, "utf8").replace(/<loc>https:\/\/yourexaminer\.com([^<]*)<\/loc><lastmod>[^<]*<\/lastmod>/g, (m, u) => { const p = path.join(root, u, "index.html"); if (!fs.existsSync(p)) return m; const h = crypto.createHash("sha1").update(words(fs.readFileSync(p, "utf8"))).digest("hex").slice(0, 10); now[u] = old[u] && old[u][0] === h ? old[u] : (fresh++, [h, today]); return `<loc>${SITE}${u}</loc><lastmod>${now[u][1]}</lastmod>`; });
  fs.writeFileSync(sm, x); fs.writeFileSync(f, "{\n" + Object.keys(now).sort().map((k) => `${JSON.stringify(k)}:${JSON.stringify(now[k])}`).join(",\n") + "\n}\n"); return fresh; };
