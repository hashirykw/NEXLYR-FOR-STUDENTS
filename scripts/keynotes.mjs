// node scripts/keynotes.mjs  → quick revision notes: one page per subject that goes through the whole syllabus, from scripts/key/*.txt. Run after chapters.mjs, before notes.mjs and build.mjs.
// A file: first line "O5054 | years of the syllabus". Then "## unit", "# sub-topic", "- point", "= equation | what it is for", "! where marks are lost", "? question | answer". **term** is bold, ^{} and _{} raise and lower.
import fs from "node:fs"; import path from "node:path"; import vm from "node:vm"; import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), rd = (p) => fs.readFileSync(path.join(root, p), "utf8"), box = { window: {} };
vm.createContext(box); for (const f of ["home/subjects", "home/slugs", "subject-art"]) vm.runInContext(rd(`assets/js/${f}.js`), box);
const W = box.window, NAME = Object.fromEntries(W.NX_SUBJECTS.map(([l, c, n]) => [l + c, n])), dir = path.join(root, "scripts/key"), SITE = "https://yourexaminer.com";
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"), at = (s) => esc(s).replace(/"/g, "&quot;");
const t = (s) => esc(s.trim()).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\^\{([^}]*)\}/g, "<sup>$1</sup>").replace(/_\{([^}]*)\}/g, "<sub>$1</sub>");
const id = (h) => "u-" + h.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""), num = (h) => (/^(\d[\d.]*(?: (?:to|and) \d[\d.]*)?)\s+(.*)$/.exec(h) || [0, "", h]).slice(1);
const DONE = [];
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".txt")).sort()) {
  const L = fs.readFileSync(path.join(dir, f), "utf8").split("\n").map((x) => x.trim()).filter(Boolean), [key, years, code2] = L.shift().split("|").map((x) => x.trim()), U = [];
  for (const x of L) { const k = x.split(" ")[0], v = x.slice(k.length + 1);
    if (k === "##") U.push({ h: v, s: [], q: [] }); else if (k === "#") U.at(-1).s.push({ h: v, r: [] }); else if (k === "?") U.at(-1).q.push(v.split(" | ")); else if ("-=!".includes(k) && U.at(-1)?.s.length) U.at(-1).s.at(-1).r.push([k, v]); else throw new Error(`${f}: cannot read "${x.slice(0, 60)}"`); }
  for (const u of U) for (const [q, a] of u.q) if (!a) throw new Error(`${f}: no answer for "${q}"`);
  const slug = W.NX_SLUGS[key], lv = key[0] === "A" ? "A Level" : "O Level", code = key.slice(1), N = NAME[key], a = W.NX_ART.get(key[0], code), url = `/notes/${slug}/key-notes`, subs = U.reduce((n, u) => n + u.s.length, 0), cc = code2 || code;
  const body = (s) => { let o = "", li = []; const flush = () => { if (li.length) o += `<ul>${li.map((x) => `<li>${t(x)}</li>`).join("")}</ul>`; li = []; }; let eq = []; const fe = () => { if (eq.length) o += `<dl class="kq">${eq.map((x) => { const i = x.indexOf(" | "); return `<div><dt>${t(i < 0 ? x : x.slice(0, i))}</dt>${i < 0 ? "" : `<dd>${t(x.slice(i + 3))}</dd>`}</div>`; }).join("")}</dl>`; eq = []; };
    for (const [k, v] of s.r) { if (k !== "-") flush(); if (k !== "=") fe(); if (k === "-") li.push(v); else if (k === "=") eq.push(v); else o += `<p class="kt"><b>Marks lost here:</b> ${t(v)}</p>`; } flush(); fe(); return o; };
  const ld = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [["Home", "/"], ["Notes", "/notes"], [`${N} ${code}`, "/notes/" + slug], ["Quick revision notes", url]].map(([n, u], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: SITE + u })) };
  fs.mkdirSync(path.join(root, url), { recursive: true }); fs.writeFileSync(path.join(root, url, "index.html"), `<!doctype html>
<html lang="en">
<head>
<!-- nx:head -->
<!-- /nx:head -->
<title>${at(N)} ${cc} Quick Revision Notes | YourExaminer</title>
<meta name="description" content="Short ${lv} ${at(N)} ${cc} revision notes for every syllabus topic: ${at(U.slice(0, 4).map((u) => num(u.h)[1]).join(", "))} and more, with quick questions and answers.">
<link rel="canonical" href="${SITE}${url}">
<link rel="stylesheet" href="/assets/css/papers.css"><link rel="stylesheet" href="/assets/css/chapter.css"><link rel="stylesheet" href="/assets/css/key.css">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body data-page="notes">
<!-- nx:nav -->
<!-- /nx:nav -->
<main id="main" class="wrap cht"><nav class="crumb" aria-label="Breadcrumb"><a href="/notes">Notes</a><span aria-hidden="true">/</span><a href="/notes/${slug}">${esc(N)} ${code}</a><span aria-hidden="true">/</span><span>Quick revision notes</span><button class="btn btn-line btn-sm" type="button" onclick="print()">Print or save as PDF</button></nav>
<header class="chh" style="--n:8"><div><p>${lv} ${esc(N)} ${cc}</p><h1>Quick revision notes</h1><p>The whole syllabus in short points, in syllabus order. Checked against the syllabus for exams in ${years}.</p></div><img src="${a.src}" alt="" width="560" height="560"></header>
<div class="chg"><aside><nav aria-label="Topics"><b>${subs} topics</b><ol>${U.map((u) => `<li><a href="#${id(u.h)}">${esc(num(u.h)[1])}</a></li>`).join("")}</ol></nav><a class="btn btn-primary" href="/cards?s=${key[0]}-${code}">Flashcards</a><a class="btn btn-line" href="/check?subject=${key[0]}-${code}">Check an answer</a></aside>
<article class="chp kn">${U.map((u) => { const [n, h] = num(u.h); return `<section id="${id(u.h)}"><h2>${n ? `<i>${n}</i>` : ""}${esc(h)}</h2>${u.s.map((s) => { const [m, g] = num(s.h); return `<div class="ks"><h3>${m ? `<span>${m}</span>` : ""}${esc(g)}</h3>${body(s)}</div>`; }).join("")}${u.q.length ? `<div class="kc"><h3>Quick check</h3>${u.q.map(([q, A]) => `<details class="xq"><summary><span>${t(q)}</span></summary><p>${t(A)}</p></details>`).join("")}</div>` : ""}</section>`; }).join("")}</article></div>
<nav class="chn"><a href="/notes/${slug}">All ${esc(N)} notes</a><a href="/past-papers/${slug}">${esc(N)} past papers</a></nav><p class="srcl">Written by YourExaminer in our own words. Not a Cambridge document. Always check the official syllabus for your exam year.</p></main>
<!-- nx:foot -->
<!-- /nx:foot -->
<!-- nx:scripts -->
<!-- /nx:scripts -->
</body>
</html>
`);
  const p = path.join(root, "notes", slug, "index.html"); let h = fs.readFileSync(p, "utf8").replace(/<!-- key -->[\s\S]*?<!-- \/key -->/g, "");
  h = h.replace(/(<main[^>]*>\s*<nav class="crumb"[\s\S]*?<\/nav>)/, (m) => `${m}<!-- key --><section class="chl"><h2>Quick revision notes, the whole syllabus</h2><div><a href="${url}"><i>${subs}</i><span><b>Quick revision notes</b>Every topic in short points, with quick questions.</span></a></div></section><!-- /key -->`);
  if (!h.includes("/assets/css/chapter.css")) h = h.replace("</head>", '<link rel="stylesheet" href="/assets/css/chapter.css">\n</head>'); fs.writeFileSync(p, h);
  DONE.push([key, N, url, a.k, U.map((u) => num(u.h)[1] + " " + u.s.map((s) => num(s.h)[1]).join(" ")).join(" ").toLowerCase() + (code2 ? " " + code2 : "")]);
}
{ const ff = path.join(root, "assets/js/find-index.js"), b = { window: {} }; vm.createContext(b); vm.runInContext(fs.readFileSync(ff, "utf8"), b); fs.writeFileSync(ff, `window.NX_FIND=${JSON.stringify([...b.window.NX_FIND.filter((r) => !/\/key-notes$/.test(r[2])), ...DONE.map(([k, N, u, art, w]) => [`${N} quick revision notes, whole syllabus`, `${N}, ${k[0]} Level ${k.slice(1)}`, u, art, 0, [...new Set(w.match(/[a-z0-9]{3,}/g))].join(" ")])])};\n`); }
{ const sm = path.join(root, "sitemap.xml"); let x = fs.readFileSync(sm, "utf8"); for (const [, , u] of DONE) if (!x.includes(SITE + u + "<")) x = x.replace("</urlset>", `  <url><loc>${SITE}${u}</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod><priority>0.7</priority></url>\n</urlset>`); fs.writeFileSync(sm, x); }
console.log("quick revision notes: " + DONE.length);
