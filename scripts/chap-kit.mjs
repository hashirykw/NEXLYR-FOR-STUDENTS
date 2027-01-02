// Small pieces shared by the chapter files, so every chapter looks the same.
export const ax = (x, y, t = "") => `<path d="M46 14V186H306" class="ax"/><path d="M46 14l-5 9h10zM306 186l-9-5v10z" class="hd"/><text x="306" y="208" text-anchor="end">${x}</text><text x="40" y="10" class="yl">${y}</text>${t}`;
export const fig = (svg, cap) => `<figure><svg viewBox="0 0 320 216" role="img" aria-label="${cap.replace(/"/g, "&quot;")}">${svg}</svg><figcaption>${cap}</figcaption></figure>`;
export const figs = (...f) => `<div class="figs">${f.join("")}</div>`;
export const lb = (L) => `<g class="lb">${L.map(([x, y, t, a]) => `<text x="${x}" y="${y}"${a ? ` text-anchor="${a}"` : ""}>${t}</text>`).join("")}</g>`;
export const p = (t) => `<p>${t}</p>`;
export const defs = (L) => `<div class="defs">${L.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</div>`;
export const fr = (a, b) => `<span class="fr"><i>${a}</i><i>${b}</i></span>`;
export const eqs = (...L) => `<div class="eqs">${L.map(([e, s]) => `<div><p class="eq">${e}</p><small>${s}</small></div>`).join("")}</div>`;
export const wx = (q, m, S, h = "Worked example") => `<div class="wx"><h4>${h}</h4><p class="q">${q} <b>[${m}]</b></p><ol>${S.map((s) => `<li>${Array.isArray(s) ? `${s[0]} <em>${s[1]} mark${s[1] > 1 ? "s" : ""}</em>` : `${s} <em>1 mark</em>`}</li>`).join("")}</ol></div>`;
export const tr = (t) => `<div class="tr"><h4>Where the mark goes</h4><p>${t}</p></div>`;
export const stp = (L) => `<ol class="stp">${L.map(([a, b]) => `<li><b>${a}</b> ${b}</li>`).join("")}</ol>`;
export const tab = (H, R) => `<div class="cmp2"><table style="--c:${H.length}"><thead><tr>${H.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${R.map((r) => `<tr>${r.map((c, i) => (i ? `<td>${c}</td>` : `<th>${c}</th>`)).join("")}</tr>`).join("")}</tbody></table></div>`;
export const lab = (k) => `<div data-lab="${k}"></div>`;
// arrow head at x, y pointing deg degrees clockwise from right; chapters in syllabus order; a smooth curve through f(x)
export const ah = (x, y, deg = 0) => `<path d="M5 0L-6 -5V5z" class="hd" transform="translate(${x} ${y}) rotate(${deg})"/>`;
export const byN = (L) => L.sort((a, b) => { const q = (c) => c.n.replace(/^Paper /, "").split(/[ ,]/)[0].split(".").map(Number), x = q(a), y = q(b); return x[0] - y[0] || (x[1] || 0) - (y[1] || 0); });
export const curve = (f, a, b, s = 4) => { const P = []; for (let x = a; x <= b + 1e-9; x += s) P.push(`${+x.toFixed(1)} ${+f(x).toFixed(1)}`); return "M" + P.join("L"); };
