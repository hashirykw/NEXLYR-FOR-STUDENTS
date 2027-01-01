// Share pictures, 1200x630: the card WhatsApp, Instagram, Facebook and X show for a link.
// Laptops show the whole card, phones often cut a square from the middle, so everything that must be read sits inside the middle 600px.
// node og.mjs        draws every card        node og.mjs home check    draws only those
import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module"; import { fileURLToPath } from "node:url"; import { IG } from "./guide-data.mjs";
const require = createRequire(import.meta.url), ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), OUT = path.join(ROOT, "assets/img/og"), ART = path.join(ROOT, "scripts/og-art");
const only = process.argv.slice(2), b64 = (p) => fs.readFileSync(p).toString("base64"), esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
globalThis.window = {}; for (const f of ["demo-data", "subject-art"]) (0, eval)(fs.readFileSync(path.join(ROOT, `assets/js/${f}.js`), "utf8"));
const slugs = JSON.parse(fs.readFileSync(path.join(ROOT, "assets/js/home/slugs.js"), "utf8").match(/NX_SLUGS\s*=\s*(\{[\s\S]*?\});/)[1]), subs = window.NX_DEMO.subjects;

// key, title, line under it, picture, hollow letters left and right
const PAGES = `about|This is YourExaminer.|Papers checked, every lost mark explained|check|A|*
home|What toppers use.|And never tell.|toon-home|A|*
check|Paper checker|Every lost mark, explained|check|19|20
for-students|Study less blindly.|Papers, notes and a paper checker|toon-student|A|*
for-parents|Know how it's going.|The parent portal is free|toon-family|A|*
parent|Parent portal|Marks, papers and deadlines|toon-parent|A|*
report|Your report|Every lost mark, explained|check|8|10
example|See one marked.|Line by line, 16 out of 20|check|16|20
join|Start free.|3 papers checked every month|toon-student|A|*
portal|Your portal|Papers, planner and progress|toon-student|A|*
demo|Try the demo.|As a student or as a parent|toon-family|A|*
plans|Simple fees|Start free. Upgrade when you need to|coins|80|180
mock-exam|Mock exam weekend|10 and 11 April 2027|clock|10|11
past-papers|Past papers|74 subjects, with a timer|clock|74|A*
o-level-past-papers|O Level past papers|Every subject, 2001 to 2026|books|O|L
a-level-past-papers|A Level past papers|22 subjects, 2001 to 2026|books|A|L
igcse-past-papers|IGCSE past papers|28 subjects, with exam dates|books|IG|28
edexcel-igcse-past-papers|Edexcel IGCSE papers|Codes, and where to find them|books|4M|A1
papa-cambridge-past-papers|Read any file name|Past paper codes, explained|keyboard|qp|ms
practice-papers|Practice papers|One for every subject|check|A|*
practice|Beat the clock.|Short questions with mark schemes|clock|4|4
solved-past-papers|Solved past papers|Answers, mark by mark|check|4|4
topical-past-papers|Topical past papers|O Level, IGCSE and A Level|notes|O|A
guess-papers|Guess papers 2027|What really helps|notes|20|27
what-came-up|What came up in 2026|Past papers, topic by topic|notes|20|26
notes|Notes|Every subject, chapter by chapter|notes|A|*
cards|Flashcards|Say it before you see it|notes|46|A*
mistakes|The mistake book|Every mark you ever lost|notes|+|1
today|One question a day|Keep the streak going|clock|3|65
target|What do I need?|The marks that reach your grade|calculator|80|%
room|The paper room|Paper, clock and answer sheet|clock|45|00
grade-thresholds|Grade thresholds|What an A* took in June 2026|coins|A|*
exam-timetable-2027|Exam dates 2027|Your own May and June sheet|clock|20|27
revision-plan-2027|Revision plan 2027|Week by week to the exam|notes|20|27
o-level-result-date|Result day|O Level and IGCSE, 14 January 2027|clock|14|01
formula-sheets|Formula sheets|Maths, Physics and Chemistry|compass|π|r²
igcse-periodic-table|Periodic table|Tap any element|flask|Fe|Cu
igcse|What is IGCSE?|Subjects, grades and O Level compared|globe|IG|A*
igcse-syllabus|IGCSE syllabus|Topics and papers for 2027|books|05|80
o-level-syllabus|O Level syllabus|Topics and papers for 2027|books|O|L
a-level-syllabus|A Level syllabus|Topics and papers for 2027|books|A|L
o-level-subjects|O Level subjects|Every subject and its code|books|O|L
a-level-subjects|A Level subjects|Every subject and its code|books|A|L
cambridge-syllabus-changes|Syllabus changes|What is new for 2027 and 2028|books|27|28
o-level-means-which-class|O Level: which class?|Classes 9 and 10, explained|toon-student|O|L
o-level-kya-hai|O Level kya hai?|Asaan Roman Urdu mein|toon-student|O|L
o-level-questions|O Level questions|Subjects, fees and results, answered|toon-student|O|L
a-level-questions|A Level questions|Subjects, AS and university, answered|toon-student|A|L
private-candidates|Private candidates|Register by 4 February 2027|briefcase|4|02
a-level-equivalence-calculator|A Level to FSc marks|IBCC equivalence, out of 1,100|calculator|11|00
ibcc-equivalence-calculator|IBCC calculator|O and A Level grades to local marks|calculator|11|00
o-level-english-writing|English writing|Essays, speeches, letters, reports|typewriter|11|23
university-guide|A Level to university|NUST, LUMS, FAST, IBA and medicine|column|A|*
find-a-tutor|Find the right tutor|What to ask before you pay|briefcase|1|1
be-my-examiner-alternative|Your Examiner|And how it compares|check|A|*
specs|Every limit and price|All in one place|calculator|10|0
privacy|Privacy|What we keep, and who sees it|gavel|§|§
terms|Terms|How YourExaminer works|gavel|§|§
ar|IGCSE in Arabic|Dates, results and past papers|globe|IG|27
igcse-uae|IGCSE in the UAE|Zone 4 exam dates 2027|globe|Z|4
igcse-saudi-arabia|IGCSE in Saudi Arabia|Zone 3 exam dates 2027|globe|Z|3
igcse-qatar|IGCSE in Qatar|Zone 3 exam dates 2027|globe|Z|3
igcse-kuwait|IGCSE in Kuwait|Zone 3 exam dates 2027|globe|Z|3
igcse-oman|IGCSE in Oman|Zone 4 exam dates 2027|globe|Z|4
igcse-bahrain|IGCSE in Bahrain|Zone 3 exam dates 2027|globe|Z|3`.split("\n").map((l) => l.split("|"));
const pic = (n) => [[/math|statistic/i, "compass"], [/chemistry/i, "flask"], [/biology|combined sci|co-?ordinated|psychology/i, "microscope"], [/physics/i, "cradle"], [/computer|information tech|^ict/i, "keyboard"], [/business|commerce/i, "briefcase"], [/accounting/i, "calculator"], [/economics/i, "coins"], [/islam|arabic/i, "lantern"], [/geography|global|travel|pakistan/i, "globe"], [/history|sociology/i, "column"], [/law/i, "gavel"], [/environment/i, "plant"], [/media/i, "camera"], [/literature/i, "books"], [/english|urdu|french|language/i, "typewriter"]].find(([r]) => r.test(n))?.[1] || "books";
const igDir = Object.fromEntries(fs.readdirSync(path.join(ROOT, "past-papers")).filter((d) => d.startsWith("igcse-")).map((d) => [d.replace(/\.html$/, "").split("-").pop(), d.replace(/\.html$/, "")]));
const cards = [...PAGES, ...subs.map((s) => [`pp-${slugs[s.level + s.code]}`, s.name, `${s.level === "A" ? "A" : "O"} Level ${s.code}`, pic(s.name), s.code.slice(0, 2), s.code.slice(2)]), ...Object.entries(IG).map(([c, x]) => [`pp-${igDir[c]}`, c === "0417" ? "ICT" : x[0], `IGCSE ${c}`, pic(x[0]), c.slice(0, 2), c.slice(2)])].filter((c) => !only.length || only.includes(c[0]));

const logo = fs.readFileSync(path.join(ROOT, "scripts/partials/nav.html"), "utf8").match(/<a class="nb-b"[^>]*>([\s\S]*?)<\/a>/)[1], F = ["dela", "instrument-sans"].map((f) => b64(path.join(ROOT, `assets/fonts/${f}.woff2`)));
// how each photo sits: the checker fills the card, objects stand in the middle, the 3D characters stand on a white circle like the home page
const WIDE = { check: ["#DE0106", "width:930px;left:160px;top:84px"] }, DARK = { clock: "left:-84px", notes: "left:-42px" }, TOON = { "toon-home": "width:570px;top:98px", "toon-student": "width:520px;top:98px", "toon-family": "width:540px;top:94px", "toon-parent": "width:440px;top:100px" }, BG = { compass: "#E21815", flask: "#E21815", calculator: "#ED1D1B", coins: "#ED1D1B", keyboard: "#EF1213", briefcase: "#EF1213" };
const css = `@font-face{font-family:D;src:url(data:font/woff2;base64,${F[0]})}@font-face{font-family:B;font-weight:400 700;src:url(data:font/woff2;base64,${F[1]})}*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;overflow:hidden;position:relative;background:var(--bg);color:#fff}
.g{position:absolute;top:170px;height:190px;width:285px;display:grid;place-items:center;font:400 190px/1 D;letter-spacing:-.04em;color:transparent;-webkit-text-stroke:3px var(--st);white-space:nowrap}.g.l{left:0;text-align:center}.g.r{right:0;text-align:center}
.p{position:absolute}.fade{position:absolute;inset:0;background:linear-gradient(transparent 46%,var(--sh) 82%)}.sun{position:absolute;left:330px;top:92px;width:540px;height:540px;border-radius:50%;background:#F3F4F1}
.b{position:absolute;left:0;right:0;top:30px;display:flex;justify-content:center;align-items:center;gap:12px;color:var(--lg,#fff)}.b .lg{width:58px;height:45px}.b .ys{fill:var(--ys,#F0382B)}.lw{display:flex;gap:2px}.lw svg{height:26px}
main{position:absolute;left:300px;width:600px;bottom:34px;text-align:center}h1{font:400 var(--fs)/1.02 D;letter-spacing:-.015em;text-wrap:balance}main p{margin-top:12px;font:700 29px/1.15 B;color:var(--pc,#fff)}`;
const page = ([, t, s, a, l, r]) => {
  const src = `data:image/webp;base64,${b64(path.join(ART, a + ".webp"))}`, words = Math.max(...t.split(" ").map((w) => w.length)), fs1 = Math.min(t.length <= 10 ? 80 : t.length <= 15 ? Math.floor(880 / t.length) : t.length <= 22 ? 58 : 50, Math.floor(590 / (words * .74)));
  let v = {}, art;
  if (WIDE[a]) { v = { bg: WIDE[a][0], st: "rgba(255,255,255,.72)", sh: "#07090D", ys: "#07090D" }; art = `<img class="p" style="${WIDE[a][1]};-webkit-mask:linear-gradient(90deg,transparent,#000 14%,#000 86%,transparent),linear-gradient(transparent,#000 12%);-webkit-mask-composite:source-in" src="${src}"><div class="fade"></div>`; }
  else if (DARK[a]) { v = { bg: "#020104", st: "rgba(240,56,43,.95)", sh: "#020104" }; art = `<img class="p" style="height:520px;top:${a === "clock" ? 92 : 70}px;${DARK[a]};-webkit-mask:linear-gradient(90deg,#000 88%,transparent)" src="${src}"><div class="fade"></div>`; }
  else if (TOON[a]) { v = { bg: "#07090D", st: "rgba(240,56,43,.95)", sh: "#07090D" }; art = `<div class="sun"></div><img class="p" style="${TOON[a]};left:600px;transform:translateX(-50%)" src="${src}"><div class="fade" style="background:linear-gradient(transparent 62%,var(--sh) 84%)"></div>`; }
  else { v = { bg: BG[a] || "#E60A12", st: "rgba(255,255,255,.72)", sh: "#07090D", ys: "#07090D" }; art = `<img class="p" style="height:${a === "coins" ? 560 : 424}px;left:600px;top:${a === "coins" ? -4 : 76}px;transform:translateX(-50%);-webkit-mask:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent),linear-gradient(transparent,#000 9%);-webkit-mask-composite:source-in" src="${src}"><div class="fade"></div>`; }
  const hol = `<span class="g l">${esc(l)}</span><span class="g r">${esc(r)}</span>`;
  return `<style>${css}</style><body style="${Object.entries(v).map(([k, x]) => `--${k}:${x}`).join(";")};--fs:${fs1}px">${WIDE[a] || DARK[a] ? art.replace('<div class="fade">', hol + '<div class="fade">') : hol + art}<div class="b">${logo}</div><main><h1>${esc(t)}</h1><p>${esc(s)}</p></main>`;
};
const b = await require("playwright").chromium.launch(), g = await b.newPage({ viewport: { width: 1200, height: 630 } }); let big = 0;
for (const c of cards) {
  await g.setContent(page(c)); await g.evaluate(() => Promise.all([document.fonts.load("10px D"), document.fonts.load("700 10px B"), ...[...document.images].map((i) => i.decode())]));
  await g.evaluate((red) => {
    document.querySelectorAll(".g").forEach((e) => { const q = document.createRange(); q.selectNodeContents(e); const w = q.getBoundingClientRect().width; if (w > 236) e.style.fontSize = 190 * 236 / w + "px"; });
    if (!red) return; const i = document.querySelector("img.p"), k = document.createElement("canvas"); k.width = 40; k.height = 40; const x = k.getContext("2d"); x.drawImage(i, 0, 0, 40, 40); const d = x.getImageData(0, 0, 40, 18).data, m = [0, 0, 0]; let n = 0;
    for (let y = 2; y < 18; y++) for (const c of [0, 1, 38, 39]) { const j = (y * 40 + c) * 4; if (d[j] > 170 && d[j + 1] < 70) { n++; m.forEach((_, z) => { m[z] += d[j + z]; }); } } if (n) document.body.style.setProperty("--bg", `rgb(${m.map((v) => Math.round(v / n))})`);
  }, !DARK[c[3]] && !TOON[c[3]]);
  const o = await g.evaluate(() => { const h = document.querySelector("h1"), p = document.querySelector("main p"), r = document.createRange(); r.selectNodeContents(p); return [h.scrollWidth > 600, h.offsetHeight > 150, r.getBoundingClientRect().height > 40]; }); if (o.some(Boolean)) console.log("check", c[0], o.join());
  const f = path.join(OUT, c[0] + ".jpg"); await g.screenshot({ path: f, type: "jpeg", quality: 86 }); big = Math.max(big, fs.statSync(f).size);
}
if (!only.length || only.includes("home")) fs.copyFileSync(path.join(OUT, "home.jpg"), path.join(ROOT, "assets/img/og-home.jpg"));
await b.close(); console.log(`share pictures: ${cards.length}, largest ${Math.round(big / 1024)} KB`);
