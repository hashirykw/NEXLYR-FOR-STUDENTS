// helpers for the Literature papers. Only old texts that are free to use are printed. For a modern text the student opens their own copy.
import { lev } from "./kit.mjs";
export const old = (h, L, verse = true) => `<div class="src"><b>${h}</b>${verse ? `<p>${L.trim().split("\n").map((x) => x.replace(/^ +/, (s) => "&emsp;".repeat(Math.round(s.length / 2)))).join("<br>")}</p>` : L.trim().split("\n\n").map((p) => `<p>${p.replace(/\n/g, " ")}</p>`).join("")}</div>`;
export const own = (t) => `<div class="src"><b>Use your own copy of the text</b><p>${t}</p><p><small>In the real exam the words are printed on the paper. This text is under copyright, so we do not print it here. Read only the part that is named, and then close the book.</small></p></div>`;
// one set text gives two questions of 25 marks, and the student answers one of them
export const pair = (rows, lines = 44) => (t, h, ...Q) => Q.map(([html, pts, J], i) => ({ ...(h && i === 0 ? { h } : {}), t: `${t}${i ? ", or" : ", either"}`, parts: [["", html, 25, lev(25, rows, pts, J), { l: lines }]] }));
