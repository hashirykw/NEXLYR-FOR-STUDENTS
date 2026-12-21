// node scripts/build.mjs
// Fills the shared parts of every page (head, nav, footer, scripts) from scripts/partials/, and
// pre-renders the home page's sample report, subject index and plan cards so no text pops in on load.
// Safe to run any number of times: it only replaces what sits between <!-- nx:name --> markers.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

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
  sample: el.innerHTML.trim(),
  count: String(D.subjects.length),
  subjects: K.subjectLists(D.subjects),
  plans: D.plans.map((p) => K.planCard(p)).join("\n"),
};

const pages = [];
(function walk(dir) {
  for (const f of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
    if (f.name.startsWith(".") || ["assets", "scripts", "node_modules"].includes(f.name)) continue;
    const p = path.join(dir, f.name);
    if (f.isDirectory()) walk(p); else if (f.name.endsWith(".html")) pages.push(p);
  }
})("");

let changed = 0;
for (const p of pages) {
  const before = read(p);
  let after = before.replace(/<!-- nx:(\w+) -->[\s\S]*?<!-- \/nx:\1 -->/g, (m, name) =>
    name in blocks ? `<!-- nx:${name} -->\n${blocks[name]}\n<!-- /nx:${name} -->` : m);
  // every css/js link carries a fingerprint of its file, so nobody is left with old styles after a push
  after = after.replace(/((?:href|src)=")(\/assets\/(?:css|js)\/[^"?]+)(?:\?v=[a-z0-9]+)?"/g, (m, a, f) => { const q = path.join(root, f); return fs.existsSync(q) ? `${a}${f}?v=${crypto.createHash("sha1").update(fs.readFileSync(q)).digest("hex").slice(0, 8)}"` : m; });
  if (after !== before) { fs.writeFileSync(path.join(root, p), after); changed++; }
}
console.log(`build: ${pages.length} pages, ${changed} updated`);
