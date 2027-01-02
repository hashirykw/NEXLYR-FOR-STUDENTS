// node scripts/notes.mjs  → the Notes page: pick a subject, its topics drop down, open one. Run after papers.mjs and chapters.mjs, then build.mjs.
// It reads the subject pages those two write, so a new chapter shows up here by itself.
import fs from "node:fs"; import path from "node:path"; import vm from "node:vm"; import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), rd = (p) => fs.readFileSync(path.join(root, p), "utf8"), box = { window: {} };
vm.createContext(box); for (const f of ["demo-data", "subject-art"]) vm.runInContext(rd(`assets/js/${f}.js`), box);
const ART = box.window.NX_ART.get, ORD = [...rd("assets/js/home/subjects.js").split("NX_CORE")[0].matchAll(/\["([OA])", "(\d+)"/g)].map((m) => m[1] + m[2]);
const dirs = fs.readdirSync(path.join(root, "notes")).filter((d) => /-\d{4}$/.test(d)), esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const ARR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>', DN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
let count = 0;
const L = box.window.NX_DEMO.subjects.map((s) => {
  const dir = dirs.find((d) => d.startsWith(s.level === "A" ? "a-level" : "o-level") && d.endsWith("-" + s.code)); if (!dir) return null;
  const h = rd(`notes/${dir}/index.html`), ch = (h.match(/<!-- ch -->([\s\S]*?)<!-- \/ch -->/) || [])[1] || "";
  const T = [...ch.matchAll(/<a href="([^"]+)"><i>([^<]*)<\/i><span><b>([\s\S]*?)<\/b>([\s\S]*?)<\/span><\/a>/g)].map((m) => ({ u: m[1], n: m[2], t: m[3], d: m[4] })).sort((a, b) => parseFloat(a.n) - parseFloat(b.n));
  count += T.length; return { ...s, dir, T, key: fs.existsSync(path.join(root, "notes", dir, "key-notes/index.html")), sheet: ((h.match(/<h1>(?:<span class="sup">[\s\S]*?<\/span>)?([\s\S]*?)<\/h1>/) || [])[1] || s.name).trim() };
}).filter(Boolean).sort((a, b) => ORD.indexOf(a.level + a.code) - ORD.indexOf(b.level + b.code));
const card = (s) => { const a = ART(s.level, s.code), id = "t-" + s.dir, n = s.T.length, k = `${s.level}-${s.code}`, N = s.level === "A" ? "A Level" : "O Level";
  return `<li class="nj"><button type="button" aria-expanded="false" aria-controls="${id}" data-s="${s.dir}"><i class="nj-p"><img src="${a.s}" alt="" width="560" height="560" loading="lazy" decoding="async"></i><span><b>${esc(s.name)}</b><small>${s.code}, ${n + s.key ? `${n + 1 + s.key} notes` : "1 note"}</small></span>${DN}</button></li>
<li class="nt" id="${id}" hidden><div class="nt-in"><header><h3>${esc(s.name)}<small>${N} ${s.code}</small></h3><p><a href="/cards?s=${k}">Flashcards</a><a href="/past-papers/${s.dir}">Past papers</a></p></header><ul>${s.key ? `<li class="nt-k"><a href="/notes/${s.dir}/key-notes"><i>All</i><span><b>Quick revision notes</b><small>The whole syllabus in short points.</small></span>${ARR}</a></li>` : ""}${s.T.map((t) => `<li><a href="${t.u}"><i>${t.n.replace(" and ", ", ").replace(" to ", "–")}</i><span><b>${t.t}</b><small>${t.d}</small></span>${ARR}</a></li>`).join("")}<li class="nt-s"><a href="/notes/${s.dir}"><i>1 page</i><span><b>${s.sheet}</b><small>The one-page sheet, to read or print.</small></span>${ARR}</a></li></ul></div></li>`; };
const grid = (l) => `<ul class="ng" data-lv="${l}"${l === "A" ? " hidden" : ""}>${L.filter((s) => s.level === l).map(card).join("\n")}</ul>`;
const blk = `<!-- shelf --><section class="nsh" id="shelf" aria-labelledby="nsh-h"><header class="nsh-h"><h2 id="nsh-h">Pick a subject.</h2><div class="seg shs" role="group" aria-label="Level"><button type="button" aria-pressed="true" data-l="O">O Level</button><button type="button" aria-pressed="false" data-l="A">A Level</button></div><label class="nsh-q"><span class="sr">Find a topic</span><input class="input" type="search" id="nq" placeholder="Find a topic, e.g. motion" autocomplete="off"></label></header><ul class="nf-r2" id="nres" hidden></ul>${grid("O")}${grid("A")}</section><!-- /shelf -->`;
const p = path.join(root, "notes/index.html"); let h = fs.readFileSync(p, "utf8").replace(/<!-- full -->[\s\S]*?<!-- \/full -->/g, "");
h = h.includes("<!-- shelf -->") ? h.replace(/<!-- shelf -->[\s\S]*?<!-- \/shelf -->/, () => blk).replace(/<!-- sheets -->[\s\S]*?<!-- \/sheets -->\n?/, "") : h.replace(/<!-- sheets -->[\s\S]*?<!-- \/sheets -->/, () => blk);
h = h.replace(/<p>[^<]*one-page sheet for all[^<]*<\/p>/, `<p>Quick revision notes for the whole syllabus in ${L.filter((s) => s.key).length} subjects, ${count} full chapters, and a one-page sheet for all ${L.length} subjects. Free to read or print.</p>`);
fs.writeFileSync(p, h); console.log(`notes page: ${L.length} subjects, ${count} chapters`);
