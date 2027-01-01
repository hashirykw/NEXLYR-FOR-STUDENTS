// node scripts/chapters.mjs → full notes, one page for each chapter, from scripts/chapters/*.mjs. Run after papers.mjs and before build.mjs.
const URLS = [], ALL = [];
import fs from "node:fs"; import path from "node:path"; import vm from "node:vm"; import { fileURLToPath, pathToFileURL } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), box = { window: {} }; vm.createContext(box); for (const f of ["home/subjects", "home/slugs", "subject-art"]) vm.runInContext(fs.readFileSync(path.join(root, `assets/js/${f}.js`), "utf8"), box);
const W = box.window, dir = path.join(root, "scripts/chapters"), txt = (s) => s.replace(/<[^>]+>/g, ""), id = (h) => h.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); let n = 0;
const DD = path.join(root, "assets/decks"), DECK = {};
// cards written beside a chapter go into that syllabus's deck
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".mjs"))) { const S = (await import(pathToFileURL(path.join(dir, f)))).default, q = path.join(DD, S.level + S.code + ".json"), T = fs.existsSync(q) ? JSON.parse(fs.readFileSync(q, "utf8")).topics : []; let w = 0; for (const c of S.chapters) if (c.cards) { const i = T.findIndex((t) => t[0] === c.title); if (i < 0) T.push([c.title, c.cards]); else T[i] = [c.title, c.cards]; w = 1; } if (w) { T.sort((a, b) => S.chapters.findIndex((c) => c.title === a[0]) - S.chapters.findIndex((c) => c.title === b[0])); fs.writeFileSync(q, `{"topics":[${T.map(([t, L]) => `[${JSON.stringify(t)},[\n${L.map((c) => JSON.stringify(c)).join(",\n")}]]`).join(",\n")}]}\n`); } }
// words a student may search for: headings, key terms and the fronts of the cards
const WO = {}, SW = new Set("what which that this with from have does they them when where there then than your into each more most will about first second before after only same other because find define name give state between called using used need make makes made goes come comes many much three four five does done show shows write number numbers answer question example examples exam mark marks work working worked every small large left right words word following explain describe calculate formula equation unit units meaning means mean".split(" "));
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".mjs"))) { const S = (await import(pathToFileURL(path.join(dir, f)))).default; for (const c of S.chapters) { const t = [c.parts.map((x) => x.h + " " + [...x.b.matchAll(/<(dt|th|b)>([^<]*)</g)].map((m) => m[2]).join(" ")).join(" "), ...(c.cards || []).map((x) => x[0] + " " + x[1])].join(" ").replace(/<[^>]+>/g, " ").toLowerCase(); WO[`${S.level}${S.code}/${c.slug}`] = [...new Set(t.match(/[a-z]{4,}|\bkc\b|\bkp\b|\bln\b|\bdna\b|\bped\b|\bpes\b|\bsuvat\b/g) || [])].filter((w) => !SW.has(w)).slice(0, 150).join(" "); } }
for (const f of fs.readdirSync(DD)) DECK[f.slice(0, -5)] = JSON.parse(fs.readFileSync(path.join(DD, f), "utf8")).topics;
{ const p = path.join(root, "assets/js/cards-deck.js"), j = fs.readFileSync(p, "utf8"), m = Object.entries(DECK).map(([k, T]) => `${k}: ${T.reduce((a, t) => a + t[1].length, 0)}`).join(", "); fs.writeFileSync(p, j.replace(/const RICH = \{[^}]*\}/, `const RICH = { ${m} }`)); }
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".mjs"))) { const S = (await import(pathToFileURL(path.join(dir, f)))).default, key = S.level + S.code, slug = W.NX_SLUGS[key], lv = S.level === "A" ? "A Level" : "O Level", a = W.NX_ART.get(S.level, S.code), C = S.chapters; ALL.push([S.level, S.code, S.name, slug, C.map((c) => [c.title, c.slug])]);
  C.forEach((c, i) => { const url = `/notes/${slug}/${c.slug}`, t = `${c.title}: ${lv} ${S.name} ${S.code} Notes | YourExaminer`, d = `${c.title} notes for ${lv} ${S.name} ${S.code}: ${/^(2058|3248)$/.test(S.code) ? "key facts, tables" : "definitions, graphs"}, worked examples, common mistakes and exam questions with answers.`, ld = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [["Home", "/"], ["Notes", "/notes"], [`${S.name} ${S.code}`, "/notes/" + slug], [c.title, url]].map(([x, u], k) => ({ "@type": "ListItem", position: k + 1, name: x, item: "https://yourexaminer.com" + u })) };
    fs.mkdirSync(path.join(root, url), { recursive: true }); fs.writeFileSync(path.join(root, url, "index.html"), `<!doctype html>
<html lang="en">
<head>
<!-- nx:head -->
<!-- /nx:head -->
<title>${t}</title>
<meta name="description" content="${d}">
<link rel="canonical" href="https://yourexaminer.com${url}">
<link rel="stylesheet" href="/assets/css/papers.css"><link rel="stylesheet" href="/assets/css/chapter.css"><link rel="stylesheet" href="/assets/css/labs.css">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body data-page="notes">
<!-- nx:nav -->
<!-- /nx:nav -->
<main id="main" class="wrap cht"><nav class="crumb" aria-label="Breadcrumb"><a href="/notes">Notes</a><span aria-hidden="true">/</span><a href="/notes/${slug}">${S.name} ${S.code}</a><span aria-hidden="true">/</span><span>${c.title}</span><button class="btn btn-line btn-sm" type="button" onclick="print()">Print or save as PDF</button></nav>
<header class="chh" style="--n:${Math.max(...c.title.split(/[ -]/).map((w) => w.length))}"><div><p>${lv} ${S.name} ${S.code}, ${/^Paper/.test(c.n) ? c.n : "topic " + c.n}</p><h1>${c.title}</h1><p>${c.line}</p></div><img src="${a.src}" alt="" width="560" height="560"></header>
<div class="chg"><aside><nav aria-label="In this chapter"><b>${c.time}</b><ol>${c.parts.map((p) => `<li><a href="#${id(p.h)}">${p.h}</a></li>`).join("")}<li><a href="#exam-questions">Exam questions</a></li></ol></nav><a class="btn btn-primary" href="/cards?s=${S.level}-${S.code}">Learn it as ${(DECK[key] || []).filter((t) => t[0] === c.title).reduce((a, t) => a + t[1].length, 0) || ""} cards</a><a class="btn btn-line" href="/check?subject=${S.level}-${S.code}">Check an answer</a></aside>
<article class="chp"><section class="need"><h2>By the end you can</h2><ul>${c.need.map((x) => `<li>${x}</li>`).join("")}</ul></section>${c.parts.map((p, k) => `<section id="${id(p.h)}"><h2><i>${k + 1}</i>${p.h}</h2>${p.b}</section>`).join("")}<section id="exam-questions"><h2><i>${c.parts.length + 1}</i>Exam questions</h2><p>Written by us in the style of the paper. Answer first, then open the marks.</p>${c.quiz.map(([q, m, A]) => `<details class="xq"><summary><span>${q}</span><b>[${m}]</b></summary><ol>${A.map((x) => `<li>${x}<em>1 mark</em></li>`).join("")}</ol></details>`).join("")}</section></article></div>
<nav class="chn">${C[i - 1] ? `<a href="/notes/${slug}/${C[i - 1].slug}">Before: ${C[i - 1].title}</a>` : ""}${C[i + 1] ? `<a href="/notes/${slug}/${C[i + 1].slug}">Next: ${C[i + 1].title}</a>` : `<a href="/notes/${slug}">All ${S.name} notes</a>`}</nav><p class="srcl">Written and drawn by YourExaminer. Not a Cambridge document.</p></main>
<!-- nx:foot -->
<!-- /nx:foot -->
<!-- nx:scripts -->
<!-- /nx:scripts -->
<script defer src="/assets/js/labs-data.js"></script>
<script defer src="/assets/js/labs.js"></script>
</body>
</html>
`); n++; URLS.push(url); });
  const p = path.join(root, "notes", slug, "index.html"); let h = fs.readFileSync(p, "utf8").replace(/<!-- ch -->[\s\S]*?<!-- \/ch -->/g, ""); h = h.replace(/(<main[^>]*>\s*<nav class="crumb"[\s\S]*?<\/nav>)/, `$1<!-- ch --><section class="chl"><h2>Full notes, chapter by chapter</h2><div>${C.map((c) => `<a href="/notes/${slug}/${c.slug}"><i>${c.n}</i><span><b>${c.title}</b>${c.line}</span></a>`).join("")}</div></section><!-- /ch -->`); fs.writeFileSync(p, h); }
// the chapters on the Notes page and in the site search
{ const p = path.join(root, "notes/index.html"); let h = fs.readFileSync(p, "utf8").replace(/<!-- full -->[\s\S]*?<!-- \/full -->/g, ""); const num = ALL.reduce((a, x) => a + x[4].length, 0);
  h = h.replace("<!-- sheets -->", `<!-- full --><section class="chx"><h2>Full chapters.</h2><p class="muted">${num} so far, with worked examples, drawings, flashcards and exam questions. More are added all the time.</p><div>${ALL.sort((a, b) => (b[0] === "O") - (a[0] === "O") || b[4].length - a[4].length).map(([l, c, n, sl, L]) => `<article><h3><a href="/notes/${sl}">${n}<small>${l === "A" ? "A Level" : "O Level"} ${c}</small></a></h3><ul>${L.map(([t, u]) => `<li><a href="/notes/${sl}/${u}">${t}</a></li>`).join("")}</ul></article>`).join("")}</div></section><!-- /full --><!-- sheets -->`);
  if (!h.includes("/assets/css/chapter.css")) h = h.replace("</head>", '<link rel="stylesheet" href="/assets/css/chapter.css">\n</head>'); fs.writeFileSync(p, h);
  const ff = path.join(root, "assets/js/find-index.js"), b = { window: {} }; vm.createContext(b); vm.runInContext(fs.readFileSync(ff, "utf8"), b); const F = ALL.flatMap(([l, c, n, sl, L]) => L.map(([t, u]) => [t + ", full notes", `${n}, ${l} Level ${c}`, `/notes/${sl}/${u}`, W.NX_ART.get(l, c).k, 0, WO[`${l}${c}/${u}`] || ""])); for (const r of b.window.NX_FIND) { const m = /-(7115|9686)$/.exec(r[2] || ""); if (m) { const k = { 7115: "7081", 9686: "9866" }[m[1]]; r[4] = r[4] || 0; if (!(r[5] || "").includes(k)) r[5] = ((r[5] || "") + " " + k).trim(); } } fs.writeFileSync(ff, `window.NX_FIND=${JSON.stringify([...b.window.NX_FIND.filter((r) => !F.some((x) => x[2] === r[2])), ...F])};\n`); }
{ const sm = path.join(root, "sitemap.xml"); let x = fs.readFileSync(sm, "utf8"); for (const u of URLS) if (!x.includes("https://yourexaminer.com" + u + "<")) x = x.replace("</urlset>", `  <url><loc>https://yourexaminer.com${u}</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod><priority>0.7</priority></url>\n</urlset>`); fs.writeFileSync(sm, x); }
{ const SIM = { O4024: "quad", O4037: "tangent", O4040: "spread", O5054: "circuit", O5070: "mole", O5090: "enzyme", O2210: "bits", O7115: "even", O2281: "market", O2217: "flood", A9709: "area", A9702: "shm", A9701: "half", A9609: "npv", A9706: "stock", A9708: "extern", A9696: "flood" };
  for (const [k, sl] of Object.entries(W.NX_SLUGS)) { const p = path.join(root, "notes", sl, "index.html"); if (!fs.existsSync(p)) continue; let h = fs.readFileSync(p, "utf8").replace(/<!-- lab -->[\s\S]*?<!-- \/lab -->/g, ""); if (!h.includes("/assets/css/labs.css")) h = h.replace("</head>", '<link rel="stylesheet" href="/assets/css/labs.css">\n</head>').replace("</body>", '<script defer src="/assets/js/labs-data.js"></script>\n<script defer src="/assets/js/labs.js"></script>\n</body>');
    h = h.replace("</main>", `<!-- lab --><section class="labs"><h2>Now try it.</h2><div>${SIM[k] ? `<div data-lab="${SIM[k]}"></div>` : ""}<div data-lab="${k[0]}-${k.slice(1)}"></div></div></section><!-- /lab --></main>`); fs.writeFileSync(p, h); } }
console.log("chapters: " + n);
