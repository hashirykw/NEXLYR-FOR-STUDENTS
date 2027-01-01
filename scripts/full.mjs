// node scripts/full.mjs → full-length practice papers, one page for each real exam paper, from scripts/full/<key>.mjs.
// Run after own.mjs and before build.mjs. Stops if any marks do not add up to the real paper's total.
import fs from "node:fs"; import path from "node:path"; import vm from "node:vm"; import { fileURLToPath, pathToFileURL } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), SITE = "https://yourexaminer.com", dir = path.join(root, "scripts/full"), box = { window: {} }; vm.createContext(box); for (const f of ["home/slugs", "subject-art"]) vm.runInContext(fs.readFileSync(path.join(root, `assets/js/${f}.js`), "utf8"), box);
const W = box.window, TODAY = new Date().toISOString().slice(0, 10), URLS = [], FIND = [], ALL = [], die = (...m) => { console.error("STOP", ...m); process.exit(1); }, AB = "ABCD", plain = (s) => s.replace(/<[^>]+>/g, "");
const crumb = (L) => ({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: L.map(([name, u], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE + u })) });
const scheme = (L) => `<details class="ms"><summary>Mark scheme</summary><ul>${L.map(([m, t]) => `<li><span>${t}</span><b>${m}</b></li>`).join("")}</ul></details>`;
const mcq = (q, i) => { const [stem, O, a, why, two] = q; if (O.length !== 4 || !(a >= 0 && a < 4) || !why || new Set(O).size !== 4) die("question", i + 1); return `<section class="fq one" id="q${i + 1}"><h3>${i + 1}</h3>${/^</.test(stem) ? stem : `<p>${stem}</p>`}<fieldset class="mc${two ? " two" : ""}" data-a="${a}"><legend class="sr">Answer to question ${i + 1}</legend>${O.map((o, k) => `<label><input type="radio" name="q${i + 1}" value="${k}"><b>${AB[k]}</b><span>${o}</span></label>`).join("")}</fieldset><details class="ms"><summary>Answer</summary><p><b>${AB[a]}.</b> ${why}</p></details></section>`; };
const long = (q, i) => { const m = q.parts.reduce((a, p) => a + p[2], 0); return `<section class="fq" id="q${i + 1}"><h3>${i + 1}<small>${q.t ? q.t + ", " : ""}${m} mark${m > 1 ? "s" : ""}</small></h3>${q.s || ""}${q.parts.map(([n, h, mk, S, o = {}]) => { const s = S.reduce((a, x) => a + x[0], 0); if (s !== mk) die("question", i + 1, n, "has", mk, "marks but its scheme gives", s); return `${o.before || ""}<div class="fa"><b>${n}</b><div>${/^</.test(h) ? h : `<p>${h}</p>`}</div><i>[${mk}]</i><div class="ln" style="--l:${o.l ?? Math.min(12, mk * 2)}"></div>${scheme(S)}</div>`; }).join("")}</section>`; };
for (const f of fs.readdirSync(dir).filter((x) => /^[OA]\d{4}\.mjs$/.test(x)).sort()) { const S = (await import(pathToFileURL(path.join(dir, f)))).default, key = S.level + S.code, slug = W.NX_SLUGS[key], lv = S.level === "A" ? "A Level" : "O Level", base = `/practice-papers/${slug}`, L = [];
  for (const p of S.papers) { const mc = p.kind === "mcq", m = mc ? p.Q.length : p.Q.reduce((a, q) => a + q.parts.reduce((b, x) => b + x[2], 0), 0); if (m !== p.marks) die(key, "paper", p.no, "adds up to", m, "not", p.marks);
    if (mc) { const c = [0, 0, 0, 0]; p.Q.forEach((q) => c[q[2]]++); console.log(key, "paper", p.no, "answers A B C D:", c.join(" ")); if (Math.max(...c) - Math.min(...c) > 4) die("answers are not spread evenly"); }
    const u = `${base}/paper-${p.no}`, name = `${lv} ${S.name} ${S.code} Paper ${p.no}`, h = `${name} practice paper`, t = [`${name} Practice Paper, Mark Scheme | YourExaminer`, `${name} Practice Paper`].find((x) => x.length <= 64) || `${S.name} ${S.code} Paper ${p.no} Practice Paper`, d = `Full-length ${S.name} ${S.code} Paper ${p.no} practice paper: ${p.marks} marks, ${p.time}, with a full mark scheme and estimated grade thresholds. Free.`;
    if (d.length > 160 || t.length > 66) console.log("LONG", u, t.length, d.length);
    const ld = [crumb([["Home", "/"], ["Practice papers", "/practice-papers"], [`${S.name} ${S.code}`, base], [`Paper ${p.no}`, u]]), { "@context": "https://schema.org", "@type": "LearningResource", name: h, url: SITE + u, learningResourceType: "Practice exam paper", educationalLevel: lv, about: S.name, timeRequired: `PT${p.min}M`, isAccessibleForFree: true, inLanguage: "en", publisher: { "@type": "Organization", name: "YourExaminer", url: SITE } }], G = ["A", "B", "C", "D", "E"];
    fs.mkdirSync(path.join(root, u), { recursive: true }); fs.writeFileSync(path.join(root, u, "index.html"), `<!doctype html>
<html lang="en">
<head>
<!-- nx:head -->
<!-- /nx:head -->
<title>${t}</title>
<meta name="description" content="${d}">
<link rel="canonical" href="${SITE}${u}">
<meta property="og:image" content="${SITE}/assets/img/og-home.jpg">
<link rel="stylesheet" href="/assets/css/papers.css"><link rel="stylesheet" href="/assets/css/guides.css"><link rel="stylesheet" href="/assets/css/room.css"><link rel="stylesheet" href="/assets/css/full.css">
${ld.map((x) => `<script type="application/ld+json">${JSON.stringify(x).replace(/</g, "\\u003c")}</script>`).join("\n")}
</head>
<body data-page="papers">
<!-- nx:nav -->
<!-- /nx:nav -->
<main id="main" class="wrap gd fp"><nav class="crumb" aria-label="Breadcrumb"><a href="/practice-papers">Practice papers</a><span aria-hidden="true">/</span><a href="${base}">${lv} ${S.name}</a><span aria-hidden="true">/</span><span>Paper ${p.no}</span></nav>
<header class="gh"><h1>${h}</h1><p class="lead">Full length: ${p.marks} marks in ${p.time}, like the real Paper ${p.no}. We wrote every question ourselves for the ${S.years} syllabus. It is not a Cambridge paper.</p></header>
<nav class="fp-t" aria-label="Papers">${S.papers.map((x) => `<a href="${base}/paper-${x.no}"${x === p ? ' aria-current="page"' : ""}>Paper ${x.no}<small>${x.title}</small></a>`).join("")}</nav>
<div class="row"><button class="btn btn-primary btn-lg" type="button" data-pr="q">Print the paper</button><button class="btn btn-lg" type="button" data-pr="m">Print with mark scheme</button><button class="btn btn-lg" type="button" data-all>${mc ? "Show every answer" : "Show every mark scheme"}</button></div>
<article class="pap"><header><b>${S.name} ${S.code}, Paper ${p.no} ${p.title}</b><span>${p.marks} marks, ${p.time}</span></header><section class="cov"><h2>Before you start</h2><ul>${p.rules.map((x) => `<li>${x}</li>`).join("")}</ul>${p.extra || ""}</section>${p.Q.map(mc ? mcq : long).join("\n")}</article>
${mc ? '<div class="row"><button class="btn btn-primary btn-lg" type="button" data-mark>Mark my answers</button></div>' : ""}
<section class="gt" id="grades"><span class="est">Our estimate, not official</span><h2>Estimated grade thresholds</h2><p>The marks we think each grade would need on this paper. ${S.basis}</p><div class="tw"><table><thead><tr><th scope="col">Grade</th>${G.map((g) => `<th scope="col">${g}</th>`).join("")}</tr></thead><tbody><tr><th scope="row">Marks out of ${p.marks}</th>${p.est.map((x) => `<td>${x}</td>`).join("")}</tr></tbody></table></div><form data-g="${p.est.join()}" data-m="${p.marks}"><label>Your mark<input type="number" min="0" max="${p.marks}" inputmode="numeric" aria-describedby="go"></label><output id="go" aria-live="polite"></output></form>
<p style="margin-top:22px">Whole subject, all papers together (${S.sum}):</p><div class="tw"><table><thead><tr><th scope="col">Grade</th>${["A*", ...G].map((g) => `<th scope="col">${g}</th>`).join("")}</tr></thead><tbody><tr><th scope="row">Marks out of ${S.allMax}</th>${S.all.map((x) => `<td>${x}</td>`).join("")}</tr></tbody></table></div><p class="muted">There is no A* on a single paper. Cambridge gives A* only on the whole subject, and sets new thresholds after every exam session.</p></section>
<section class="cta"><div><h2>Wrote an answer? See what it earns.</h2><p>Send one ${S.name} answer to the paper checker and read where each mark went.</p></div><div class="row"><a class="btn btn-primary btn-lg" href="/check?subject=${S.level}-${S.code}">Check an answer</a><a class="btn btn-lg" href="/notes/${slug}">${S.name} notes</a></div></section>
<p class="muted fine">Found a mistake in this paper? <a href="https://wa.me/923053687680">Tell us</a> and we will fix it. YourExaminer is not affiliated with Cambridge University Press &amp; Assessment.</p></main>
<!-- nx:foot -->
<!-- /nx:foot -->
<!-- nx:scripts -->
<!-- /nx:scripts -->
<script defer src="/assets/js/full.js"></script>
</body>
</html>
`); URLS.push(u); L.push(`<a href="${u}"><b>Paper ${p.no}: ${p.title}</b><small>${p.marks} marks, ${p.time}</small></a>`); FIND.push([`${name}, full practice paper`, `${p.marks} marks, mark scheme, estimated grades`, u, W.NX_ART.get(S.level, S.code).k]); }
  const box2 = `<!-- full --><section><h2>Full-length papers</h2><p class="muted">One for each real exam paper, with every answer and estimated grade thresholds.</p><ul class="ownl">${L.map((x) => `<li>${x}</li>`).join("")}</ul></section><!-- /full -->`; ALL.push([S, lv, L]);
  { const q = path.join(root, base, "index.html"); let h = fs.readFileSync(q, "utf8").replace(/<!-- full -->[\s\S]*?<!-- \/full -->/g, ""); h = h.replace('<article class="pap">', box2 + '<article class="pap">'); if (!h.includes("<!-- full -->")) die("no place on", q); fs.writeFileSync(q, h); } }
{ const q = path.join(root, "practice-papers/index.html"); let h = fs.readFileSync(q, "utf8").replace(/<!-- full -->[\s\S]*?<!-- \/full -->/g, ""); const b = `<!-- full --><section><h2>Full-length papers</h2><p class="muted">The same length and marks as the real exam papers, with a full mark scheme and estimated grade thresholds. More subjects are being added.</p><div class="fpl">${ALL.map(([S, lv, L]) => `<article><h3>${lv} ${S.name} ${S.code}</h3><ul class="ownl">${L.map((x) => `<li>${x}</li>`).join("")}</ul></article>`).join("")}</div></section><!-- /full -->`;
  h = h.replace("<section><h2>O Level practice papers</h2>", b + "<section><h2>O Level practice papers</h2>"); if (!h.includes("<!-- full -->")) die("no place on the list page"); if (!h.includes("/assets/css/full.css")) h = h.replace("</head>", '<link rel="stylesheet" href="/assets/css/full.css">\n</head>'); fs.writeFileSync(q, h); }
{ const sm = path.join(root, "sitemap.xml"); let x = fs.readFileSync(sm, "utf8"); for (const u of URLS) if (!x.includes(SITE + u + "<")) x = x.replace("</urlset>", `  <url><loc>${SITE}${u}</loc><lastmod>${TODAY}</lastmod><priority>0.9</priority></url>\n</urlset>`); fs.writeFileSync(sm, x);
  const ff = path.join(root, "assets/js/find-index.js"), b = { window: {} }; vm.createContext(b); vm.runInContext(fs.readFileSync(ff, "utf8"), b); fs.writeFileSync(ff, `// made by scripts/extra.mjs, scripts/guides.mjs and scripts/own.mjs\nwindow.NX_FIND=${JSON.stringify([...b.window.NX_FIND.filter((r) => !URLS.includes(r[2])), ...FIND])};\n`); }
console.log(`full papers: ${URLS.length} for ${ALL.length} subject${ALL.length > 1 ? "s" : ""}`);
