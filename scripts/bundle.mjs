// Turns the readable files in assets/css and assets/js into the small ones visitors download (assets/dist).
// A page's run of <link> or <script defer> tags becomes one tag. data-src remembers the originals, so building again always starts from them.
import fs from "node:fs"; import path from "node:path"; import crypto from "node:crypto"; import * as esbuild from "esbuild"; import { createRequire } from "node:module"; import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, ".."), D = path.join(root, "assets/dist"); fs.mkdirSync(D, { recursive: true });
const sha = (s) => crypto.createHash("sha1").update(s).digest("hex").slice(0, 8), used = new Set(), memo = new Map(), read = (f) => fs.readFileSync(path.join(root, "assets", f), "utf8");
const save = (name, code) => { used.add(name); const f = path.join(D, name); if (!fs.existsSync(f) || fs.readFileSync(f, "utf8") !== code) fs.writeFileSync(f, code); return `/assets/dist/${name}?v=${sha(code)}`; };
// three.js, only the parts we use
const three = () => { if (memo.has("three")) return memo.get("three"); const names = new Set(); for (const f of ["js/home/hero.js", "js/subj3d.js", "js/subj3d-more.js", "js/subj3d-scenes.js"]) for (const m of read(f).matchAll(/\bT\.([A-Z]\w+)/g)) names.add(m[1]);
  const r = esbuild.buildSync({ stdin: { contents: `export { ${[...names].sort().join(", ")} } from "three";`, resolveDir: here }, bundle: true, minify: true, format: "esm", target: "es2020", write: false, legalComments: "none" }); const u = save("three.js", "/* three.js r160, MIT, three.js authors */" + r.outputFiles[0].text); memo.set("three", u); return u; };
// links inside a script to other scripts point at their small copies too
const links = (s) => s.replace(/(["'`])\/assets\/js\/((?:home\/|vendor\/)?[\w.-]+\.js)(?:\?v=\w+)?\1/g, (m, q, f) => f === "vendor/three.module.min.js" ? q + three() + q : fs.existsSync(path.join(root, "assets/js", f)) ? q + one(f) + q : m);
const mini = (code, loader, f) => { try { return esbuild.transformSync(code, { loader, minify: true, target: loader === "css" ? ["chrome111", "safari16"] : "es2022", ...(loader === "js" && /^(import|export) /m.test(code) ? { format: "esm" } : {}), legalComments: "none" }).code; } catch (e) { throw new Error(f + ": " + e.message); } };
const one = (f) => { if (memo.has(f)) return memo.get(f); const t = read("js/" + f), u = save(f.replace(/\//g, "-"), f.startsWith("vendor/") ? t : mini(links(t), "js", f)); memo.set(f, u); return u; };
const pack = (kind, L) => { const id = kind + L.join(); if (memo.has(id)) return memo.get(id); const code = L.map((f) => (kind === "css" ? read("css/" + f) : links(read("js/" + f)))).join(kind === "css" ? "\n" : "\n;\n"); const u = save(`${path.basename(L[L.length - 1], "." + kind)}-${sha(L.join())}.${kind}`, mini(code, kind, L.join())); memo.set(id, u); return u; };
export const bundle = (html) => {
  html = html.replace(/<link rel="stylesheet" href="\/assets\/dist\/[^"]+" data-src="([^"]+)">/g, (m, l) => l.split(",").map((f) => `<link rel="stylesheet" href="/assets/css/${f}">`).join("\n"))
    .replace(/<script defer src="\/assets\/dist\/[^"]+" data-src="([^"]+)"><\/script>/g, (m, l) => l.split(",").map((f) => `<script defer src="/assets/js/${f}"></script>`).join("\n"));
  const css = /<link rel="stylesheet" href="\/assets\/css\/([\w.-]+\.css)(?:\?v=\w+)?">/, js = /<script defer src="\/assets\/js\/([\w./-]+\.js)(?:\?v=\w+)?"><\/script>/;
  const run = (re, kind, tag) => { html = html.replace(new RegExp(`(?:${re.source}\\s*)+`, "g"), (m) => { const L = [...m.matchAll(new RegExp(re.source, "g"))].map((x) => x[1]); return tag(pack(kind, L), L.join()) + (/\n\s*$/.test(m) ? "\n" : ""); }); };
  run(css, "css", (u, l) => `<link rel="stylesheet" href="${u}" data-src="${l}">`); run(js, "js", (u, l) => `<script defer src="${u}" data-src="${l}"></script>`); return html;
};
export const tidy = () => { for (const f of fs.readdirSync(D)) if (!used.has(f)) fs.unlinkSync(path.join(D, f)); return [...used]; };
