// Small pieces shared by the full-length papers: drawings, fractions, tables. Everything is drawn in code, so it prints sharp.
export const fr = (a, b) => `<span class="fr"><i>${a}</i><i>${b}</i></span>`;
export const nu = (a, z, x) => `<span class="nu"><span><sup>${a}</sup><sub>${z}</sub></span>${x}</span>`;
export const fig = (svg, cap, vb = "0 0 420 260", w = 460) => `<figure class="fg" style="max-width:${w}px"><svg viewBox="${vb}" role="img" aria-label="${cap.replace(/<[^>]+>/g, "").replace(/"/g, "&quot;")}">${svg}</svg><figcaption>${cap}</figcaption></figure>`;
export const tab = (H, R, c = "") => `<div class="tw"><table class="${c}"><thead><tr>${H.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${R.map((r) => `<tr>${r.map((x) => `<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
export const T = (x, y, t, o = "") => `<text x="${x}" y="${y}" ${o}>${t}</text>`;
const M = 'text-anchor="middle"';
// graph paper. x and y: [from, to, step, label, small squares in a step]. L: [[points], dashed?]. P: crosses. svg: extra, drawn with X() and Y()
export const graph = ({ x, y, L = [], P = [], cap, w = 420, h = 290, more = () => "", under = () => "", max = 560, blank = false, dp = [] }) => {
  const l = 54, r = w - 16, t = 14, b = h - 46, X = (v) => +(l + ((v - x[0]) / (x[1] - x[0])) * (r - l)).toFixed(2), Y = (v) => +(b - ((v - y[0]) / (y[1] - y[0])) * (b - t)).toFixed(2);
  const ticks = (a) => Array.from({ length: Math.round((a[1] - a[0]) / a[2]) + 1 }, (_, i) => +(a[0] + i * a[2]).toFixed(6)), nx = x[4] || 5, ny = y[4] || 5, f = (v, i) => (dp[i] != null ? v.toFixed(dp[i]) : String(v)).replace("-", "−");
  const gx = [], gy = []; for (let i = 0; i <= Math.round((x[1] - x[0]) / x[2]) * nx; i++) gx.push([X(x[0] + (i * x[2]) / nx), i % nx === 0]); for (let i = 0; i <= Math.round((y[1] - y[0]) / y[2]) * ny; i++) gy.push([Y(y[0] + (i * y[2]) / ny), i % ny === 0]);
  return fig(`<g class="gr">${gx.map(([v, m]) => `<path d="M${v} ${t}V${b}"${m ? ' class="m"' : ""}/>`).join("")}${gy.map(([v, m]) => `<path d="M${l} ${v}H${r}"${m ? ' class="m"' : ""}/>`).join("")}</g><path class="ax" d="M${X(Math.max(x[0], Math.min(0, x[1])))} ${t}V${b}M${l} ${Y(Math.max(y[0], Math.min(0, y[1])))}H${r}"/>${blank ? "" : ticks(x).map((v) => T(X(v), b + 17, f(v, 0), M)).join("") + ticks(y).map((v) => T(l - 7, Y(v) + 4, f(v, 1), 'text-anchor="end"')).join("") + T((l + r) / 2, h - 8, x[3], M) + T(13, (t + b) / 2, y[3], `${M} transform="rotate(-90 13 ${(t + b) / 2})"`)}${under(X, Y)}${L.map(([p, d]) => `<path class="ln2${d ? " d" : ""}" d="M${p.map(([a, c]) => X(a) + " " + Y(c)).join("L")}"/>`).join("")}${P.map(([a, c]) => `<path class="ln2" d="M${X(a) - 4} ${Y(c) - 4}l8 8m0-8l-8 8"/>`).join("")}${more(X, Y)}`, cap, `0 0 ${w} ${h}`, max);
};
// circuit pieces, all centred on (x, y) on a horizontal wire; v() turns one upright
const gap = (x, y, s) => `<rect x="${x - s}" y="${y - 3}" width="${s * 2}" height="6" class="wh"/>`;
export const C = {
  wire: (d) => `<path class="wr" d="${d}"/>`,
  res: (x, y, t = "", dy = -14) => `<rect x="${x - 24}" y="${y - 8}" width="48" height="16" class="bx"/>${T(x, y + dy, t, M)}`,
  vres: (x, y, t = "") => C.res(x, y, t, 32) + `<path class="wr" d="M${x - 20} ${y + 17}L${x + 20} ${y - 17}"/><path class="hd" d="M${x + 24} ${y - 21}l-10 3 6 6z"/>`,
  lamp: (x, y, t = "") => `<circle cx="${x}" cy="${y}" r="13" class="bx"/><path class="wr" d="M${x - 9} ${y - 9}l18 18m0-18l-18 18"/>${T(x, y - 20, t, M)}`,
  meter: (x, y, k) => `<circle cx="${x}" cy="${y}" r="14" class="bx"/>${T(x, y + 5, k, `${M} class="b"`)}`,
  cell: (x, y, t = "") => `${gap(x, y, 4)}<path class="wr" d="M${x - 4} ${y - 13}V${y + 13}"/><path class="wr k" d="M${x + 4} ${y - 7}V${y + 7}"/>${T(x, y - 20, t, M)}`,
  batt: (x, y, t = "") => `${gap(x, y, 20)}<path class="wr" d="M${x - 20} ${y - 13}V${y + 13}M${x + 12} ${y - 13}V${y + 13}"/><path class="wr k" d="M${x - 12} ${y - 7}V${y + 7}M${x + 20} ${y - 7}V${y + 7}"/><path class="wr d" d="M${x - 10} ${y}H${x + 10}"/>${T(x, y - 20, t, M)}`,
  sw: (x, y, t = "") => `${gap(x, y, 14)}<circle cx="${x - 14}" cy="${y}" r="2.6" class="dt"/><circle cx="${x + 14}" cy="${y}" r="2.6" class="dt"/><path class="wr" d="M${x - 14} ${y}L${x + 11} ${y - 12}"/>${T(x, y - 20, t, M)}`,
  swc: (x, y, t = "") => `<circle cx="${x - 14}" cy="${y}" r="2.6" class="dt"/><circle cx="${x + 14}" cy="${y}" r="2.6" class="dt"/>${T(x, y - 12, t, M)}`,
  dot: (x, y) => `<circle cx="${x}" cy="${y}" r="3.4" class="dt"/>`,
  ldr: (x, y, t = "") => C.res(x, y, t, 27) + `<path class="wr" d="M${x - 20} ${y - 32}l12 15M${x - 6} ${y - 32}l12 15"/><path class="hd" d="M${x - 6} ${y - 14}l-2-8-5 4zM${x + 8} ${y - 14}l-2-8-5 4z"/>`,
};
export const v = (s, x, y) => `<g transform="rotate(90 ${x} ${y})">${s}</g>`;
export const arrow = (x1, y1, x2, y2, c = "wr") => { const a = Math.atan2(y2 - y1, x2 - x1), p = (d, r) => `${(x2 - r * Math.cos(a + d)).toFixed(1)} ${(y2 - r * Math.sin(a + d)).toFixed(1)}`; return `<path class="${c}" d="M${x1} ${y1}L${p(0, 7)}"/><path class="hd" d="M${x2} ${y2}L${p(.4, 11)}L${p(-.4, 11)}z"/>`; };
// a dial meter: from 0 to max, n big steps, k small squares in a step, needle at val
export const dial = (cx, cy, max, n, k, val, unit, dp = 0) => { const R = 78, an = (q) => Math.PI * (1.17 - 0.0 - (q / max) * 1.34) , pt = (q, r) => [(cx + r * Math.cos(an(q))).toFixed(1), (cy - r * Math.sin(an(q))).toFixed(1)]; let s = `<path class="wr" fill="none" d="M${pt(0, R)}A${R} ${R} 0 1 1 ${pt(max, R)}"/>`; for (let i = 0; i <= n * k; i++) { const q = (max * i) / (n * k), b = i % k === 0, m = k % 2 === 0 && i % (k / 2) === 0; s += `<path class="wr${b ? "" : " t"}" d="M${pt(q, R)}L${pt(q, b ? R - 13 : m ? R - 10 : R - 7)}"/>`; if (b) { const [a, c] = pt(q, R + 14); s += T(a, +c + 4, q.toFixed(dp), M); } } const [a, c] = pt(val, R - 3); return `<g>${s}<path class="nd" d="M${cx} ${cy}L${a} ${c}"/><circle cx="${cx}" cy="${cy}" r="5" class="dt"/>${T(cx, cy + 30, unit, `${M} class="b"`)}</g>`; };
// program code. code(text) keeps the spaces; code(text, 1) adds line numbers. ‹1› marks a gap
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
export const code = (t, n) => `<pre class="pc" tabindex="0">${t.trim().split("\n").map((l, i) => (n ? `<i>${String(i + 1).padStart(2, "0")}</i> ` : "") + esc(l).replace(/‹(\w+)›/g, "<b>($1) ……………………</b>")).join("\n")}</pre>`;
// logic gates: middle of the gate at (x, y), inputs at x − 30, output at x + 32
export const gate = (k, x, y) => { const d = `M${x - 22} ${y - 18}`, inv = /^N/.test(k), o = (a) => (inv ? `<circle cx="${a + 4}" cy="${y}" r="4" class="bx"/><path class="wr" d="M${a + 8} ${y}H${x + 32}"/>` : `<path class="wr" d="M${a} ${y}H${x + 32}"/>`);
  if (k === "NOT") return `<path class="wr" d="M${x - 30} ${y}H${x - 14}"/><path class="bx" d="M${x - 14} ${y - 13}L${x + 10} ${y}L${x - 14} ${y + 13}Z"/>${o(x + 10)}`;
  const legs = `<path class="wr" d="M${x - 30} ${y - 9}H${x - 18}M${x - 30} ${y + 9}H${x - 18}"/>`;
  if (/AND/.test(k)) return `${legs}<path class="bx" d="${d}H${x}A18 18 0 0 1 ${x} ${y + 18}H${x - 22}Z"/>${o(x + 18)}`;
  return `${legs}<path class="bx" d="${d}Q${x + 6} ${y - 18} ${x + 20} ${y}Q${x + 6} ${y + 18} ${x - 22} ${y + 18}Q${x - 10} ${y} ${x - 22} ${y - 18}Z"/>${/X/.test(k) ? `<path class="wr" d="M${x - 28} ${y - 18}Q${x - 16} ${y} ${x - 28} ${y + 18}"/>` : ""}${o(x + 20)}`; };
// mark scheme for a long written answer. rows: [["5–7", "what that level looks like"], ...]. pts: groups of points, [heading, [points]]
export const lev = (m, rows, pts, end = "") => ({ m, h: `<div class="tw"><table><thead><tr><th scope="col">Marks</th><th scope="col">What the answer does</th></tr></thead><tbody>${rows.map(([a, b]) => `<tr><td><b>${a}</b></td><td>${b}</td></tr>`).join("")}</tbody></table></div>${pts.map(([h, L]) => `<h4>${h}</h4><ul class="pts">${L.map((x) => `<li>${x}</li>`).join("")}</ul>`).join("")}${end ? `<h4>A judgement that reaches the top</h4><p>${end}</p>` : ""}` });
export const src = (h, t, note = "") => `<div class="src"><b>${h}</b>${t.map((x) => `<p>${x}</p>`).join("")}${note ? `<p><small>${note}</small></p>` : ""}</div>`;
// bars: [[label, value], ...]
export const bars = (D, { y, cap, w = 420, h = 270, max = 520, fmt = (v) => v }) => { const l = 54, r = w - 10, t = 14, b = h - 44, Y = (v) => b - ((v - y[0]) / (y[1] - y[0])) * (b - t), s = (r - l) / D.length, N = Math.round((y[1] - y[0]) / y[2]); return fig(`<g class="gr">${Array.from({ length: N + 1 }, (_, i) => `<path class="m" d="M${l} ${Y(y[0] + i * y[2]).toFixed(1)}H${r}"/>`).join("")}</g>${D.map(([, v], i) => `<rect x="${(l + s * (i + .2)).toFixed(1)}" y="${Y(v).toFixed(1)}" width="${(s * .6).toFixed(1)}" height="${(b - Y(v)).toFixed(1)}" fill="#C9CEC8" stroke="#07090D" stroke-width="1.3"/>`).join("")}<path class="ax" d="M${l} ${t}V${b}H${r}"/>${Array.from({ length: N + 1 }, (_, i) => T(l - 7, Y(y[0] + i * y[2]) + 4, fmt(+(y[0] + i * y[2]).toFixed(6)), 'text-anchor="end"')).join("")}${D.map(([n], i) => T(l + s * (i + .5), b + 17, n, M)).join("")}${T(13, (t + b) / 2, y[3], `${M} transform="rotate(-90 13 ${(t + b) / 2})"`)}`, cap, `0 0 ${w} ${h}`, max); };
