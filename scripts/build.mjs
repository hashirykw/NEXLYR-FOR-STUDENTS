// node scripts/build.mjs
// Fills the shared parts of every page (head, nav, footer, scripts) from scripts/partials/, and
// pre-renders the home page's sample report, subject index and plan cards so no text pops in on load.
// Safe to run any number of times: it only replaces what sits between <!-- nx:name --> markers.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { bundle, tidy } from "./bundle.mjs";
import { seo, hubs } from "./seo.mjs";
import { links, dates } from "./links.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const partial = (n) => read(`scripts/partials/${n}.html`).trim();

// load the browser scripts we need into a sandbox
const box = { window: {}, console };
box.globalThis = box;
vm.createContext(box);
for (const f of ["assets/js/demo-data.js", "assets/js/cards.js"]) vm.runInContext(read(f), box);
box.window.NX = { esc: box.window.NX_CARDS.esc, date: (d) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) };
vm.runInContext(read("assets/js/report.js"), box);
const { NX_DEMO: D, NX_CARDS: K, NX_REPORT: R } = box.window;

const el = { innerHTML: "" };
R.render(el, { ...D.sample, sample: true });
const blocks = {
  head: partial("head"),
  nav: partial("nav"),
  foot: partial("foot"),
  scripts: partial("scripts"),
  maker: partial("maker").replace("{{projects}}", () => { const L = JSON.parse(read("scripts/nexlyr.json")).projects.filter((p) => p.show); return L.length ? `<ul>${L.map((p) => `<li><a href="${p.url}" rel="noopener" target="_blank"><b>${p.name}</b> ${p.what}</a></li>`).join("")}</ul>` : ""; }),
  sample: el.innerHTML.trim(),
  count: String(D.subjects.length),
  subjects: K.subjectLists(D.subjects),
  plans: D.plans.filter((p) => p.audience === "student").map((p) => K.planCard(p)).join("\n"),
};

hubs();
const pages = [];
(function walk(dir) {
  for (const f of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
    if (f.name.startsWith(".") || ["assets", "scripts", "node_modules"].includes(f.name)) continue;
    const p = path.join(dir, f.name);
    if (f.isDirectory()) walk(p); else if (f.name.endsWith(".html")) pages.push(p);
  }
})("");

// The checker's name is drawn as its mark, a Y with the red star at the top, wherever people read it. Titles, descriptions and data keep the words.
const YST = '<svg class="yst" viewBox="-69.7 -78 197.6 152" role="img" aria-label="Y-Star"><path fill="currentColor" d="M66.98 -74 25.02 -74 -3.02 -21.58 -22.39 -46 -69.61 -46 -18.50 18.45 -18.50 74 18.50 74 18.50 16.64Z"/><path fill="#F0382B" d="M91.98 -59.63 74.51 -65.31 70.19 -52 87.65 -46.32 76.86 -31.46 88.19 -23.23 98.98 -38.09 109.78 -23.23 121.10 -31.46 110.31 -46.32 127.77 -52 123.45 -65.31 105.98 -59.63 105.98 -78 91.98 -78Z"/></svg>';
const mark = (html) => { const i = html.indexOf("<body"); if (i < 0) return html; return html.slice(0, i) + html.slice(i).split(/(<(?:script|style|textarea|option|title)\b[\s\S]*?<\/(?:script|style|textarea|option|title)>)/).map((x, k) => (k % 2 ? x : x.replace(/>[^<]*Y-Star[^<]*/g, (t) => t.replace(/Y-Star/g, YST)))).join(""); };

// Every list of questions gets the same card design in two columns: first half left, second half right.
const faqs = (html) => html.replace(/(<section class="(?:fq2|sxq)"[^>]*>\s*(?:<h2[^>]*>[\s\S]*?<\/h2>)?)([\s\S]*?)(<\/section>)/g, (m, a, body, z) => { const flat = body.replace(/<div class="qa">|<!-- qa -->/g, "").replace(/<\/?div>/g, ""), L = flat.match(/<details[\s\S]*?<\/details>/g); if (!L || flat.replace(/<details[\s\S]*?<\/details>/g, "").trim()) return m; const D = L.map((d) => d.replace(/<i aria-hidden="true"><\/i>(?=<\/summary>)/, "").replace("</summary>", '<i aria-hidden="true"></i></summary>')), k = Math.ceil(D.length / 2); return `${a}<div class="qa"><div>${D.slice(0, k).join("")}</div><div>${D.slice(k).join("")}</div></div>${z}`; });

let changed = 0;
for (const p of pages) {
  const before = read(p);
  let after = before.replace(/<!-- nx:(\w+) -->[\s\S]*?<!-- \/nx:\1 -->/g, (m, name) =>
    name in blocks ? `<!-- nx:${name} -->\n${blocks[name]}\n<!-- /nx:${name} -->` : m);
  // more answers for the searches students really make
  after = seo("/" + p.replace(/\\/g, "/").replace(/\/?index\.html$/, ""), after);
  after = links("/" + p.replace(/\\/g, "/").replace(/\/?index\.html$/, ""), after);
  // the card people see when a page is shared: one picture per page, drawn by scripts/og.mjs
  const url = "/" + p.replace(/\\/g, "/").replace(/\/?index\.html$/, "").replace(/\.html$/, ""), key = url === "/" ? "home" : /^\/(past-papers|notes|practice-papers)\/./.test(url) && fs.existsSync(path.join(root, `assets/img/og/pp-${url.split("/")[2]}.jpg`)) ? "pp-" + url.split("/")[2] : url.split("/")[1], pic = `assets/img/og/${key}.jpg`;
  if (after.includes("</head>") && fs.existsSync(path.join(root, pic))) {
    const title = (after.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || "YourExaminer", desc = (after.match(/<meta name="description" content="([^"]*)"/) || [])[1] || "", q = (s) => s.replace(/"/g, "&quot;"), v = crypto.createHash("sha1").update(fs.readFileSync(path.join(root, pic))).digest("hex").slice(0, 8), img = `https://yourexaminer.com/${pic}?v=${v}`, alt = q(title.split("|")[0].split("·")[0].trim()) + ", YourExaminer";
    after = after.replace(/<!-- og -->[\s\S]*?<!-- \/og -->\n?/, "").replace(/[ \t]*<meta (?:property="og:[^"]*"|name="twitter:[^"]*") content="[^"]*"\s*\/?>\n?/g, "");
    after = after.replace("</head>", `<!-- og --><meta property="og:type" content="website"><meta property="og:site_name" content="YourExaminer"><meta property="og:title" content="${q(title)}"><meta property="og:description" content="${desc}"><meta property="og:url" content="https://yourexaminer.com${url === "/" ? "/" : url}"><meta property="og:image" content="${img}"><meta property="og:image:secure_url" content="${img}"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${alt}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${q(title)}"><meta name="twitter:description" content="${desc}"><meta name="twitter:image" content="${img}"><!-- /og -->\n</head>`);
  }
  // phones get the 800px copy of the big pictures
  after = after.replace(/<img ([^>]*?)src="\/assets\/img\/art\/(check|class|parent|plan|notes|report|lecture)\.webp"([^>]*)>/g, (m, a, n, z) => /srcset/.test(m) ? m : `<img ${a}src="/assets/img/art/${n}.webp" srcset="/assets/img/art/${n}-800.webp 800w, /assets/img/art/${n}.webp 1584w" sizes="(max-width:900px) 92vw, 50vw"${z}>`);
  after = after.replace(/src="\/assets\/img\/models\/(\w+)\.webp"(?=[^>]*width="(?:96|120)")/g, 'src="/assets/img/m3/s/$1.webp"');
  // styles and scripts: one small file each, with a fingerprint, so browsers can keep them for a year and still get every change
  // Papers open here, never on another site: any link to a past paper archive or to Cambridge's site becomes plain text.
  after = after.replace(/<a\b[^>]*href="https?:\/\/[^"]*(?:papacambridge|cambridgeinternational|gceguide|xtremepape)[^"]*"[^>]*>([\s\S]*?)<\/a>/g, "$1");
  after = faqs(mark(bundle(after)));
  // the picture at the top of the page starts loading with the page
  const art = (after.match(/class="page-head[^"]*\bph-(check|class|plan|parent)\b/) || [])[1]; after = after.replace(/<!-- art -->[\s\S]*?<!-- \/art -->\n?/, "");
  if (art) { const n = { check: "marking", class: "teaching", plan: "planning", parent: "family" }[art]; after = after.replace("</head>", `<!-- art --><link rel="preload" as="image" href="/assets/img/m3/${n}-800.webp" media="(max-width:760px)" fetchpriority="high"><link rel="preload" as="image" href="/assets/img/m3/${n}-1100.webp" media="(min-width:760.1px)" fetchpriority="high"><!-- /art -->\n</head>`); }
  if (after !== before) { fs.writeFileSync(path.join(root, p), after); changed++; }
}
const small = tidy();
console.log(`files: ${small.length} in assets/dist`);
console.log(`build: ${pages.length} pages, ${changed} updated`);
console.log(`site map: ${dates()} pages with new words today`);
