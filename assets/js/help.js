// The helper: answers from the site's own questions, prices and page list, and hands over to a person on WhatsApp.
// It does not guess: when nothing matches, it says so.
(function () {
  const dock = document.querySelector(".dock"), Q = window.NX_FAQ || []; if (!dock) return;
  const WA = "https://wa.me/923053687680?text=", esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  // [words that point here, answer, links]
  const X = [
    ["price fee fees cost plan plans rupees rs kitna kitni kitne paisa paise charges expensive monthly", "Free is Rs 0 with 3 checks a month. Student is Rs 999 a month with 25 checks, any length, and photos of handwriting. Pro is Rs 2,499 with 80 checks. Teachers pay Rs 500 a month for each student, plus a one-time setup fee.", [["Compare the plans", "/plans"], ["Start free", "/join"]]],
    ["free trial try demo sample test without account", "You can open all three portals with sample data, no account needed. The Free plan also gives you 3 checks a month.", [["Try the demo", "/demo"], ["Start free", "/join"]]],
    ["past paper papers yearly topical timer time clock papacambridge marking scheme", "There are 46 subjects, yearly and topical. Each paper opens in the paper room here, beside a clock and your answer sheet. Six papers are our own and open straight away; for the others you drop in the PDF once.", [["All subjects", "/past-papers"]]],
    ["check checker mark marked ai answer essay correct grade upload send how works kaise", "Pick your subject, paste or photograph your answer, and say how many marks it carries. You get a mark, notes on each line, what was missing and a model answer.", [["Open the checker", "/check"], ["See one marked", "/example"]]],
    ["practice question questions quiz mcq", "Practice has questions with mark schemes. Write first, then compare.", [["Practise now", "/practice"]]],
    ["notes note pdf resources", "Teachers publish notes by level, subject and syllabus code. Public ones are free for everyone.", [["Browse notes", "/notes"]]],
    ["planner plan week schedule timetable missed day study", "The planner spreads your week, and when you miss a day it moves the work to a lighter one. Teacher deadlines stay put.", [["Try a sample week", "/#planner"], ["My portal", "/portal"]]],
    ["parent parents mother father child son daughter mum dad ammi abbu", "Parents get their own login with attendance, marks and deadlines for each child who shares a code. Written answers stay private to the student.", [["For parents", "/for-parents"], ["See the parent demo", "/demo?as=parent"]]],
    ["teacher teachers sir miss tutor academy teach class panel register", "Teachers get a class panel, a register, assignments, live classes, AI marks they can change, and a public page.", [["What teachers get", "/for-teachers"], ["Try the panel", "/demo?as=teacher"], ["Apply to teach", "/join?as=teacher"]]],
    ["find teacher tutor directory near", "The directory lists teachers with their subjects and how to reach them.", [["Find a teacher", "/teachers"]]],
    ["login log signin sign password forgot reset account portal", "Sign in from the portal page. If you forgot your password, use the reset link there.", [["Go to my portal", "/portal"]]],
    ["human person whatsapp contact phone number email support help call talk problem complaint refund", "A person reads WhatsApp: +92 305 3687680. You can also email nexlyr.solutions@gmail.com.", []],
    ["cambridge official affiliated real caie", "Nexlyr isn't affiliated with Cambridge. The marks are careful estimates to practise with, not official results.", []]];
  const OPEN = [["How does the checker work?"], ["What does it cost?"], ["Physics past papers"], ["I'm a teacher"], ["Talk to a person"]];
  const STOP = new Set("a an the is are am i me my you your it to of in on for and or do does can how what when who which will with if be this that have has want need please bro sir hai ka ki ke ko mujhe".split(" "));
  const words = (s) => (s.toLowerCase().match(/[a-z0-9]+/g) || []).filter((w) => !STOP.has(w)).map((w) => w.replace(/(ing|ed|es|s)$/, (m, a, i) => (i > 2 ? "" : m)));
  const score = (ask, text) => { const T = new Set(words(text)); return ask.reduce((n, w) => n + (T.has(w) ? 2 : w.length > 3 && [...T].some((t) => t.length > 3 && (t.startsWith(w) || w.startsWith(t))) ? 1.2 : 0), 0); };
  let slugs = null; const load = () => { if (window.NX_SLUGS) return (slugs = window.NX_SLUGS); if (load.on) return; load.on = 1; const s = document.createElement("script"); s.src = "/assets/js/home/slugs.js"; s.onload = () => (slugs = window.NX_SLUGS); document.head.append(s); };
  const title = (s) => s.replace(/^(o|a)-level-/, "").replace(/-(\d{4})$/, "").replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  function subject(ask) { if (!slugs) return []; const A = { bio: "biology", chem: "chemistry", phy: "physic", math: "mathematic", maths: "mathematic", cs: "computer", isl: "islamiyat", eco: "economic", econ: "economic", accounts: "accounting" }; const W = ask.map((w) => A[w] || w);
    return Object.entries(slugs).map(([k, s]) => { const t = words(s.replace(/-/g, " ")); let n = 0; W.forEach((w) => { if (/^\d{4}$/.test(w) && k.endsWith(w)) n += 9; else if (w.length > 2 && !/^(level|paper|past)$/.test(w) && t.some((x) => x === w || (w.length > 4 && (x.startsWith(w) || w.startsWith(x)) && x.length > 4))) n += 3; }); return [n, k, s]; }).filter((x) => x[0]).sort((a, b) => b[0] - a[0]).filter((x, i, L) => x[0] === L[0][0]).slice(0, 4); }
  function reply(text) { const ask = words(text), low = text.toLowerCase();
    if (/^\s*(hi+|hey+|hello|salam|assalam|aoa|slm)\b/.test(low) && ask.length < 4) return ["Hey! What are you working on? Ask about marking, past papers, fees or classes.", [], OPEN];
    if (/\b(thanks|thank you|thx|shukria|jazak)/.test(low)) return ["Any time. Good luck with the paper.", []];
    const sub = subject(ask); const wantsPaper = /paper|topical|yearly|\d{4}/.test(low) || ask.length <= 2;
    if (sub.length && wantsPaper) return [`Here ${sub.length > 1 ? "are the pages" : "is the page"}, yearly and topical, with the timer.`, sub.map(([, k, s]) => [`${title(s)} ${k.slice(1)} · ${k[0]} Level`, "/past-papers/" + s])];
    const L = [...X.map(([k, a, l]) => [score(ask, k) * 1.15, a, l]), ...Q.map((q) => [score(ask, q[1]) + score(ask, q[2]) * .3, q[2], q[0] === "p" ? [["Fees and payment", "/plans"]] : q[0] === "t" ? [["For teachers", "/for-teachers"]] : q[0] === "h" ? [["For parents", "/for-parents"]] : []])].sort((a, b) => b[0] - a[0])[0];
    if (/\b(human|person|whatsapp|call|contact)\b/.test(low)) return [X[11][1], [["Message on WhatsApp", WA + encodeURIComponent("Hi Nexlyr, I have a question."), 1]]];
    if (L && L[0] >= 2) return [L[1], L[2]];
    return ["I don't have an answer to that, and I won't guess. A person on WhatsApp can help.", [["Ask on WhatsApp", WA + encodeURIComponent("Hi Nexlyr, my question: " + text.slice(0, 300)), 1]]]; }
  // ── the panel
  const FACE = '<img src="/assets/img/home/ask.webp" alt="" width="96" height="96">', b = document.createElement("button"), p = document.createElement("section");
  b.type = "button"; b.id = "dkH"; b.setAttribute("aria-expanded", "false"); b.setAttribute("aria-label", "Ask a question"); b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H11l-5 4v-4H4z"/><path d="M9 10.5h.01M12 10.5h.01M15 10.5h.01"/></svg><span class="tx">Ask</span>'; dock.prepend(b);
  p.className = "hp"; p.hidden = true; p.setAttribute("role", "dialog"); p.setAttribute("aria-label", "Ask Nexlyr");
  p.innerHTML = `<header>${FACE}<div><b>Ask Tick</b><small>Quick answers from this site</small></div><button type="button" class="hx2" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button></header><div class="hl" role="log" aria-live="polite" tabindex="0"></div><form><input type="text" maxlength="300" placeholder="Type your question" aria-label="Your question" autocomplete="off" enterkeyhint="send"><button type="submit" aria-label="Send"><svg viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7"/></svg></button></form>`;
  document.body.append(p); const log = p.querySelector(".hl"), form = p.querySelector("form"), inp = p.querySelector("input"), sound = (n) => window.NX_SOUND && window.NX_SOUND(n);
  const add = (h, me) => { const d = document.createElement("div"); d.className = "hm" + (me ? " me" : ""); d.innerHTML = h; log.append(d); log.scrollTop = 1e6; return d; };
  const links = (L) => (L && L.length ? `<div class="hk">${L.map(([t, u, x]) => `<a href="${esc(u)}"${x ? ' target="_blank" rel="noopener"' : ""}>${esc(t)}<svg viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7"/></svg></a>`).join("")}</div>` : "");
  const chips = (L) => { const d = document.createElement("div"); d.className = "hc"; d.innerHTML = L.map(([t]) => `<button type="button">${esc(t)}</button>`).join(""); log.append(d); log.scrollTop = 1e6; };
  const say = (text) => { if (!text.trim()) return; log.querySelectorAll(".hc").forEach((c) => c.remove()); add(`<p>${esc(text)}</p>`, true); const w = add('<p class="hd"><i></i><i></i><i></i></p>'); setTimeout(() => { const [a, l, c] = reply(text); w.innerHTML = `<p>${esc(a)}</p>${links(l)}`; if (c) chips(c); log.scrollTop = Math.min(1e6, w.offsetTop - 16); sound("tick"); }, 420); };
  const open = (on) => { p.hidden = !on; b.setAttribute("aria-expanded", on); document.documentElement.classList.toggle("hp-on", on); if (on) { load(); sound("open"); const m = dock.querySelector(".dkm"); if (m) m.hidden = true; if (!log.children.length) { add("<p>Hey, I'm Tick. Ask me about marking, past papers, fees or classes.</p>"); chips(OPEN); } if (matchMedia("(pointer:fine)").matches) inp.focus(); } else b.focus(); };
  b.onclick = () => open(p.hidden); p.querySelector(".hx2").onclick = () => open(false);
  form.onsubmit = (e) => { e.preventDefault(); const t = inp.value; inp.value = ""; say(t); }; log.onclick = (e) => { const c = e.target.closest(".hc button"); if (c) say(c.textContent); };
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !p.hidden) open(false); });
  document.addEventListener("click", (e) => { const a = e.target.closest("[data-ask]"); if (a) { e.preventDefault(); open(true); if (a.dataset.ask) say(a.dataset.ask); } });
})();
