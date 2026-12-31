{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches, root = document.documentElement;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const AR = '<svg class="dr" viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M4 12h16m-7-7 7 7-7 7"/></svg>';

// ── buttons: rolling label + swapping arrow
const dress = b => { const t = b.textContent.trim(); b.setAttribute('aria-label', t); b.innerHTML = `<span class="l" aria-hidden="true"><span>${t}</span><span>${t}</span></span><i aria-hidden="true">${AR}${AR}</i>`; };

// ── theme
let picked = false; try { picked = !!localStorage.getItem('nx-mode'); } catch (e) {}
const setMode = m => { root.dataset.mode = m; dispatchEvent(new Event('nx-mode')); };
new MutationObserver(() => { if (!picked && root.dataset.theme) setMode(root.dataset.theme); }).observe(root, { attributeFilter: ['data-theme'] });

// ── stars inside the ink shapes
const star = (n, x, y, w, h, s) => Array.from({ length: n }, (_, i) => { const r = k => { const v = Math.sin((i + 1) * k + s) * 43758.5; return v - Math.floor(v); }; return `<circle cx="${(x + r(12.9) * w).toFixed(0)}" cy="${(y + r(78.2) * h).toFixed(0)}" r="${(0.8 + r(37.7) * 2).toFixed(1)}"/>`; }).join('');
$('#s1').innerHTML = star(46, 1030, 20, 380, 320, 1); $('#s2').innerHTML = star(40, 0, 520, 380, 260, 5);

// ── stacking cards
const row = (a, b) => `<div><span>${a}</span><b>${b}</b></div>`, bar = (a, w) => `<div><span>${a}</span><span class="bar" style="--w:${w}%"></span></div>`;
const CARDS = [
  ['CHECK', '', 'Type it or photograph it.', "Marks, margin notes, what earned credit, what was missing, and a model answer you could write in the time.", row('Physics 5054, Q3(b)', '3 / 4') + row('Pakistan Studies 2059, Q2', '9 / 14') + row('Biology 5090, Q6', '5 / 6')],
  ['PLAN', 'w', 'A week that fixes itself.', 'Set your subjects, exam session and free hours. Weak topics from your checks ask for a slot.', bar('Physics', 72) + bar('Chemistry', 48) + bar('Mathematics', 86)],
  ['CLASS', 'c', "Your teacher's room, anywhere.", 'Live classes, recorded lectures, notes and assignments from every teacher you join, under one login.', row('Live class', '7:00 pm') + row('Assignment due', 'Thursday') + row('New notes', 'Electricity')],
  ['PARENT', '', 'Progress without the interrogation.', 'Parents follow attendance, marks and deadlines from their own portal, for each child.', row('Attendance this month', '18 of 20') + row('Assignments handed in', '6 of 7') + row('Average mark', '71%')]];
const ALT = ['Tick, a furry black creature, draws a huge red tick on an exam script while Rub the eraser checks it with a magnifying glass', 'Tick and Rub pin day cards onto a giant planner', 'Tick teaches from inside a television while Rub and an owl take notes', 'A parent creature with an arm around young Tick, looking up at Rub waving a flag on a staircase of books'];
$('#cards').innerHTML = CARDS.map(([w, c, h, p, ui], i) => `<article class="card ${c}" style="--i:${i};--n:${w.length}"><h3 class="word ${w.length > 5 ? 'wide' : ''}" aria-label="${w}">${[...w].map(l => `<span aria-hidden="true"><span class="o">${l}</span><span class="f">${l}</span></span>`).join('')}</h3><img class="art" src="/assets/img/art/card-${w.toLowerCase()}.webp" srcset="/assets/img/art/card-${w.toLowerCase()}-800.webp 800w, /assets/img/art/card-${w.toLowerCase()}.webp 1584w" sizes="(max-width:900px) 92vw, 50vw" alt="${ALT[i]}" width="1584" height="${i === 3 ? 1100 : 1128}" loading="lazy" decoding="async"><div class="ft"><div><h3>${h}</h3><p>${p}</p></div><div class="ui" aria-label="Sample screen">${ui}</div></div></article>`).join('');

const fitWords = () => $$('.word').forEach(w => { w.style.fontSize = '100px'; const need = [...w.children].reduce((a, x) => a + x.getBoundingClientRect().width / (x.closest('.card').getBoundingClientRect().width / x.closest('.card').offsetWidth || 1), 0), room = w.clientWidth; w.style.fontSize = Math.min(innerWidth < 861 ? 150 : 210, 100 * room / need * .985).toFixed(1) + 'px'; });
fitWords(); (document.fonts && document.fonts.ready || Promise.resolve()).then(fitWords); addEventListener('resize', fitWords);

$$('[data-b]').forEach(dress);

// ── planner
const D = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], CAP = 120;
let T = [[0, 'Electricity: past paper', 'Physics', 45, 1], [0, 'Vectors', 'Mathematics', 40, 1], [1, 'Moles practice', 'Chemistry', 50], [1, 'Essay plan', 'English', 40], [2, 'Cell structure', 'Biology', 45], [3, 'Worksheet due', 'Set by teacher', 0, 0, 1], [3, 'Electrolysis', 'Chemistry', 60], [4, 'Live class, 7 pm', 'Set by teacher', 0, 0, 1], [5, 'Full Paper 2', 'Physics', 105], [6, 'Rest, or catch up', 'Your call', 0]].map(([d, t, s, m, done, fix], id) => ({ id, d, t, s, m, done: !!done, fix: !!fix }));
let fresh = new Set(), drag = null;
const board = $('#board'), say = t => $('#say').textContent = t;
const MV = '<svg class="dr" viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M5 6v12M9 12h11m-5-5 5 5-5 5"/></svg>';
let sel = 2; const wk = $('#wk'), mins = d => T.filter(t => t.d === d && !t.done).reduce((a, t) => a + t.m, 0), hm = m => m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ' ' + m % 60 + ' min' : ''}` : m + ' min';
const strip = () => { const own = T.filter(t => t.m || t.fix), dn = own.filter(t => t.done).length, left = own.reduce((a, t) => a + (t.done ? 0 : t.m), 0); $('#wkt').innerHTML = `<b>${dn} of ${own.length} done</b><span>${left ? hm(left) + ' left this week' : 'Week finished'}</span><i style="--w:${dn / Math.max(1, own.length) * 100}%"></i>`;
  wk.innerHTML = D.map((n, d) => { const L = T.filter(t => t.d === d), m = mins(d), all = L.length && L.every(t => t.done); return `<button type="button" role="tab" aria-selected="${d === sel}" data-d="${d}" aria-label="${n}, ${m ? hm(m) + ' of work' : 'nothing left'}"><span>${n[0]}<em>${n.slice(1)}</em></span><i class="${all ? 'ok' : ''}" style="--h:${Math.min(1, m / CAP)}"></i><small>${m || (all ? '✓' : '0')}</small></button>`; }).join(''); $$('.day', board).forEach(x => x.classList.toggle('sel', +x.dataset.d === sel)); };
wk.onclick = e => { const b = e.target.closest('button'); if (b) { sel = +b.dataset.d; strip(); } };
let tx0 = null; board.addEventListener('touchstart', e => tx0 = [e.touches[0].clientX, e.touches[0].clientY], { passive: true }); board.addEventListener('touchend', e => { if (!tx0 || innerWidth > 760) return; const a = e.changedTouches[0].clientX - tx0[0], b = e.changedTouches[0].clientY - tx0[1]; tx0 = null; if (Math.abs(a) > 60 && Math.abs(a) > Math.abs(b) * 1.6) { sel = clamp(sel + (a < 0 ? 1 : -1), 0, 6); strip(); } });
const draw = () => { board.innerHTML = D.map((n, d) => { const L = T.filter(t => t.d === d), m = L.reduce((a, t) => a + (t.done ? 0 : t.m), 0); return `<div class="day ${d === 2 ? 'now' : ''}" data-d="${d}"><h3>${n}<small>${m ? hm(m) : ''}</small></h3>${L.map(t => `<div class="tk ${t.done ? 'done' : ''} ${t.fix ? 'fix' : ''} ${fresh.has(t.id) ? 'new' : ''}" data-id="${t.id}" ${t.fix ? '' : 'draggable="true" tabindex="0"'}><button class="ck" type="button" aria-pressed="${t.done}" aria-label="Mark ${t.t} done"><svg class="dr" viewBox="0 0 34 34"><path pathLength="1" d="M5 20l8 9L31 5"/></svg></button><span><span class="t">${t.t}</span><small>${t.s}${t.m ? ', ' + t.m + ' min' : ''}</small></span>${t.fix ? '' : `<button class="mvb" type="button" aria-label="Move ${t.t}" aria-haspopup="menu">${MV}</button>`}</div>`).join('')}</div>`; }).join(''); fresh.clear(); strip(); };
draw();
board.addEventListener('click', e => { const b = e.target.closest('.ck'); if (!b) return; const el = b.closest('.tk'), t = T[+el.dataset.id]; t.done = !t.done; el.classList.toggle('done', t.done); b.setAttribute('aria-pressed', t.done); strip(); say(t.done ? `${t.t} is done.` : `${t.t} is back on the list.`); });
const mm = $('#mm'); let mt = null; const mmx = () => { mm.hidden = true; mt = null; };
board.addEventListener('click', e => { const b = e.target.closest('.mvb'); if (!b) return; const t = T[+b.closest('.tk').dataset.id]; if (mt === t) return mmx(); mt = t; mm.innerHTML = D.map((n, d) => `<button type="button" role="menuitem" data-d="${d}" ${d === t.d ? 'aria-selected="true"' : ''}>${['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][d]}</button>`).join(''); mm.hidden = false; const r = b.getBoundingClientRect(), h = mm.offsetHeight; mm.style.left = clamp(r.right - 170, 10, innerWidth - 180) + 'px'; mm.style.top = (r.bottom + h + 10 > innerHeight ? Math.max(80, r.top - h - 8) : r.bottom + 8) + 'px'; $('button', mm).focus({ preventScroll: true }); e.stopPropagation(); });
mm.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const t = mt; mmx(); move(t, +b.dataset.d); const el = $(`[data-id="${t.id}"]`, board); el.scrollIntoView({ block: 'nearest', inline: 'center', behavior: RM ? 'auto' : 'smooth' }); });
document.addEventListener('click', e => { if (!e.target.closest('#mm')) mmx(); }); addEventListener('scroll', mmx, { passive: true }); mm.addEventListener('keydown', e => { if (e.key === 'Escape') return mmx(); if (!/Arrow(Up|Down)/.test(e.key)) return; e.preventDefault(); const L = $$('button', mm); L[(L.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : -1) + L.length) % L.length].focus(); });
const move = (t, d) => { t.d = sel = d; fresh.add(t.id); draw(); say(`${t.t} moved to ${D[d]}.`); };
board.addEventListener('keydown', e => { const el = e.target.closest('.tk'); if (!el || e.target !== el || !/Arrow(Left|Right)/.test(e.key)) return; e.preventDefault(); const t = T[+el.dataset.id]; move(t, clamp(t.d + (e.key === 'ArrowRight' ? 1 : -1), 0, 6)); $(`[data-id="${t.id}"]`, board).focus(); });
board.addEventListener('dragstart', e => { drag = e.target.closest('.tk'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', drag.dataset.id); });
board.addEventListener('dragover', e => { const d = e.target.closest('.day'); if (!d || !drag) return; e.preventDefault(); $$('.over', board).forEach(x => x !== d && x.classList.remove('over')); d.classList.add('over'); });
board.addEventListener('drop', e => { const d = e.target.closest('.day'); if (!d || !drag) return; e.preventDefault(); const t = T[+drag.dataset.id]; drag = null; move(t, +d.dataset.d); });
board.addEventListener('dragend', () => { drag = null; $$('.over', board).forEach(x => x.classList.remove('over')); });
const DAY = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
$('#cart').addEventListener('animationend', e => { if (e.animationName === 'cdash') $('#cart').classList.remove('go'); });
$('#miss').onclick = () => { $('#cart').classList.add('go'); const L = T.filter(t => t.d === 1 && !t.done && !t.fix); if (!L.length) return say('Nothing left on Tuesday. Drag something there and try again.');
  const to = L.map(t => { const d = [2, 3, 4, 5, 6].find(d => T.filter(x => x.d === d && !x.done).reduce((a, x) => a + x.m, 0) + t.m <= CAP) ?? 6; t.d = d; fresh.add(t.id); sel = d; return `${t.t} to ${D[d]}`; }); draw(); say(`Moved ${to.join(' and ')}. Nothing over two hours a day.`); };

// ── quick start: level, subjects, name. Ends with a week built from the choices.
{
const POP = ['4024', '5054', '5070', '5090', '1123', '2210', '2058', '2059', '7115', '2281', '9709', '9702', '9701', '9700', '9618', '9708', '9609', '9706'];
const dl = $('#join'), J = { step: 0, lv: '', ss: '', sj: [] };
const HD = [['What are you sitting?', 'Two taps. You can change this later.'], ['Pick your subjects.', 'Tap every one you want help with.'], ['Your first week.', 'Built from your subjects. Save it to a free account, or try it out first.']];
const LV = [['O', 'O Level'], ['A', 'A Level'], ['O+A', 'Both']], y = new Date().getFullYear(), m = new Date().getMonth();
const SS = [['May/June', m > 5 ? y + 1 : y], ['Oct/Nov', m > 10 ? y + 1 : y], ['May/June', m > 5 ? y + 2 : y + 1]].map(a => a.join(' ')).sort((a, b) => a.slice(-4) - b.slice(-4) || (a < b ? -1 : 1));
const go = $('#jg'), esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const ok = () => [J.lv && J.ss, J.sj.length, 1][J.step];
const pick = (v, on, html) => `<button class="pk" type="button" data-v="${v}" aria-pressed="${on}">${html}</button>`;
const list = () => { const q = $('#sq').value.trim().toLowerCase(), rk = c => { const i = POP.indexOf(c); return i < 0 ? 99 : i; }; const L = NX_SUBJECTS.filter(s => J.lv.includes(s[0]) && (!q || (s[1] + ' ' + s[2]).toLowerCase().includes(q))).sort((a, b) => rk(a[1]) - rk(b[1])); $('#sj').innerHTML = L.map(s => pick(s[1], J.sj.includes(s[1]), `<img class="${NX_ART.get(s[0], s[1]).tone}" src="${NX_ART.get(s[0], s[1]).s}" alt="" loading="lazy" decoding="async" width="56" height="56"><span>${esc(s[2])}<small>${J.lv === 'O+A' ? s[0] + ' Level ' : ''}${s[1]}</small></span>`)).join('') || '<p>No subject matches that. Try the syllabus code.</p>'; };
const lab = () => ['Next', J.sj.length ? `Build my week, ${J.sj.length} picked` : 'Build my week', 'Save it, free'][J.step];
const PICK = () => { $('#jp').innerHTML = J.sj.map(c => { const s = NX_SUBJECTS.find(x => x[1] === c); return `<button type="button" data-c="${c}" aria-label="Remove ${esc(s[2])}">${esc(s[2])}<b>×</b></button>`; }).join(''); $('#jp').hidden = J.step !== 1 || !J.sj.length; };
const nav = () => { go.innerHTML = ''; go.textContent = lab(); dress(go); go.disabled = !ok(); };
const show = () => { [$('#jh').textContent, $('#js').textContent] = HD[J.step]; $$('[data-s]', dl).forEach(e => e.hidden = +e.dataset.s !== J.step); $$('#stp b').forEach((b, i) => b.classList.toggle('on', i <= J.step)); $('#jk').style.visibility = J.step ? '' : 'hidden'; $('#jk').textContent = J.step === 2 ? 'Try it first' : 'Back';
  $('#lv').innerHTML = LV.map(([v, t]) => pick(v, J.lv === v, `<img src="/assets/img/m3/${{ O: 'masks', A: 'column', 'O+A': 'perspective' }[v]}.webp" alt="" width="120" height="120"><b>${t}</b>`)).join(''); $('#ss').innerHTML = SS.map(v => pick(v, J.ss === v, v)).join(''); if (J.step === 1) list(); PICK(); nav(); $('#jb').scrollTop = 0; };
const next = () => { if (!ok()) return; if (J.step === 2) { location.href = '/join?level=' + (J.lv === 'O+A' ? 'Both' : J.lv); return; } if (J.step < 1) { J.step++; show(); return; }
  const nm = J.sj.map(c => NX_SUBJECTS.find(s => s[1] === c)[2]), KIND = [['past paper', 60], ['weak topics', 45], ['notes and recall', 40]]; let id = 0; T = [];
  [0, 1, 2, 3, 4, 5].forEach(d => { for (let k = 0; k < (d === 5 ? 1 : 2); k++) { const i = id, K = KIND[(Math.floor(i / nm.length) + i % nm.length) % 3], s = nm[i % nm.length]; T.push({ id: id++, d, t: K[0][0].toUpperCase() + K[0].slice(1), s, m: K[1], done: false, fix: false }); fresh.add(id - 1); } });
  T.push({ id, d: 6, t: 'Rest, or catch up', s: 'Your call', m: 0, done: false, fix: false }); sel = 0; draw(); J.step = 2; $('#jw').innerHTML = DAY.map((n, d) => `<div style="--n:${d}"><b>${n.slice(0, 3)}</b><span>${T.filter(t => t.d === d).map(t => `<em>${esc(t.s)}<small>${t.t}${t.m ? ', ' + t.m + ' min' : ''}</small></em>`).join('')}</span></div>`).join(''); show(); say(`Here's a first week for ${J.ss}. Move anything you'd rather do another day.`); const kp = $('#keep'); kp.href = '/join?level=' + (J.lv === 'O+A' ? 'Both' : J.lv); kp.hidden = false; };
$('#lv').onclick = e => { const b = e.target.closest('.pk'); if (!b) return; if (J.lv !== b.dataset.v) J.sj = J.sj.filter(c => b.dataset.v.includes(NX_SUBJECTS.find(s => s[1] === c)[0])); J.lv = b.dataset.v; show(); if (J.ss) next(); };
$('#ss').onclick = e => { const b = e.target.closest('.pk'); if (!b) return; J.ss = b.dataset.v; show(); if (J.lv) next(); };
$('#sj').onclick = e => { const b = e.target.closest('.pk'); if (!b) return; const c = b.dataset.v, on = !J.sj.includes(c); J.sj = on ? [...J.sj, c] : J.sj.filter(x => x !== c); b.setAttribute('aria-pressed', on); nav(); PICK(); };
$('#jp').onclick = e => { const b = e.target.closest('button'); if (!b) return; J.sj = J.sj.filter(x => x !== b.dataset.c); list(); PICK(); nav(); };
$('#sq').oninput = list; go.onclick = next; $('#jk').onclick = () => { if (J.step === 2) { dl.close(); $('#planner').scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); return; } J.step--; show(); }; $('#jx').onclick = () => dl.close(); dl.onclick = e => { if (e.target === dl) dl.close(); };
document.addEventListener('click', e => { if (e.target.closest('[data-join]')) { e.preventDefault(); if (J.step === 2) J.step = 0; show(); dl.showModal(); } });
}

// ── themes gallery
const G = { atom: '<ellipse cx="50" cy="50" rx="44" ry="16"/><ellipse cx="50" cy="50" rx="44" ry="16" transform="rotate(60 50 50)"/><ellipse cx="50" cy="50" rx="44" ry="16" transform="rotate(120 50 50)"/><circle cx="50" cy="50" r="6" fill="currentColor"/>',
  flask: '<path d="M38 8h24M42 8v30L16 84q-4 10 8 10h52q12 0 8-10L58 38V8M28 64h44"/><circle cx="46" cy="76" r="4"/><circle cx="58" cy="70" r="2.5"/>', quill: '<path d="M14 90C30 50 50 16 90 8 88 50 60 72 26 72M14 90 62 38M40 60l22 2M50 48l24 0"/>',
  graph: '<path d="M10 8v82h82M14 74C34 74 38 20 56 20s14 44 34 44"/><path d="M10 50h80" stroke-dasharray="3 5"/>', leaf: '<path d="M50 94V34M50 60C20 60 12 36 14 12c26 0 38 18 36 48ZM50 74c26 0 36-20 36-42-24 0-36 16-36 42Z"/>',
  coin: '<circle cx="50" cy="50" r="40"/><circle cx="50" cy="50" r="31"/><path d="M36 62l10-12 8 7 14-20M58 37h10v10"/>', globe: '<circle cx="50" cy="50" r="40"/><ellipse cx="50" cy="50" rx="17" ry="40"/><path d="M10 50h80M17 28h66M17 72h66"/>', code: '<path d="M30 26 8 50l22 24M70 26l22 24-22 24M58 14 42 86"/>',
  star: '<path d="M50 6l12 20 23-5-5 23 20 6-20 12 5 23-23-5-12 14-12-14-23 5 5-23L0 50l20-6-5-23 23 5Z" transform="translate(3 2) scale(.94)"/><circle cx="50" cy="50" r="13"/>' };
const TH = [['Physics', '5054'], ['English', '1123'], ['Chemistry', '5070'], ['Mathematics', '4024'], ['Biology', '5090'], ['Business', '7115'], ['Computer Science', '2210'], ['Islamiyat', '2058'], ['Geography', '2217'], ['Pakistan Studies', '2059'], ['Accounting', '7707'], ['Economics', '2281'], ['Urdu', '3248'], ['History', '2147'], ['Add Maths', '4037'], ['Physics', '9702', 'A'], ['Law', '9084', 'A'], ['Chemistry', '9701', 'A'], ['Mathematics', '9709', 'A'], ['Biology', '9700', 'A'], ['Psychology', '9990', 'A'], ['Economics', '9708', 'A'], ['Business', '9609', 'A'], ['Media Studies', '9607', 'A'], ['Computer Science', '9618', 'A']];
const ring = $('#ring'); let at = 3, x0 = null, a0 = 0;
ring.innerHTML = TH.map(([n, c, v]) => { const x = NX_ART.get(v || 'O', c); return `<div class="pn ${x.tone}" data-u="/past-papers/${NX_SLUGS[(v || 'O') + c]}"><h3>${n}</h3><div class="m" data-k="${x.k}" data-n="${x.n}"><img src="${x.src}" alt="" loading="lazy" decoding="async" draggable="false"></div><footer><span>${v ? 'A' : 'O'} Level</span><b>${c}</b></footer></div>`; }).join('');
const pns = $$('.pn', ring), N = TH.length;
let wk3 = 0, near = false; const wake = () => { clearTimeout(wk3); if (!near || !window.NX_LIVE) return; const c = ((Math.round(at) % N) + N) % N, m = pns[c].querySelector('.m'); if (!m.classList.contains('live')) wk3 = setTimeout(() => NX_LIVE.mount(m, m.dataset.k), 420); };
new IntersectionObserver(e => { near = e[0].isIntersecting; if (near) wake(); }, { rootMargin: '300px 0px' }).observe(ring);
const lay = () => { const w = pns[0].offsetWidth; pns.forEach((p, i) => { let o = ((i - at) % N + N) % N; if (o > N / 2) o -= N; const s = Math.sign(o), m = Math.abs(o), k = clamp(m); p.style.transform = `translateX(${s * (k * w * .78 + Math.max(0, m - 1) * w * .44)}px) translateZ(${-Math.max(0, m - .2) * 95}px) rotateY(${-s * k * 58}deg)`; p.style.zIndex = 20 - Math.round(m * 2); p.style.filter = m > .5 ? `brightness(${1 - m * .09})` : ''; p.style.visibility = m > 4.4 ? 'hidden' : ''; }); wake(); };
const go = d => { at = Math.round(at) + d; lay(); }; $('#pv').onclick = () => go(-1); $('#nx').onclick = () => go(1);
ring.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); });
const enter = () => { location.href = pns[((Math.round(at) % N) + N) % N].dataset.u; }; let mvd = 0, hit = null;
ring.addEventListener('keydown', e => { if (e.key === 'Enter') enter(); });
ring.addEventListener('pointerdown', e => { mvd = 0; hit = e.target.closest('.pn'); x0 = e.clientX; a0 = at; ring.setPointerCapture(e.pointerId); pns.forEach(p => p.style.transitionDuration = '.12s'); });
ring.addEventListener('pointermove', e => { if (x0 === null) { const r = ring.getBoundingClientRect(); if (window.NX_LIVE) NX_LIVE.look(((e.clientX - r.left) / r.width - .5) * 2, ((e.clientY - r.top) / r.height - .5) * 2); return; } mvd = Math.max(mvd, Math.abs(e.clientX - x0)); at = a0 - (e.clientX - x0) / (pns[0].offsetWidth * .7); lay(); });
const up = () => { if (x0 === null) return; x0 = null; pns.forEach(p => p.style.transitionDuration = ''); at = Math.round(at); lay(); }; ring.addEventListener('pointerup', () => { up(); if (mvd < 6 && hit) { const i = pns.indexOf(hit), c = ((Math.round(at) % N) + N) % N; if (i === c) enter(); else { let d = ((i - c) % N + N) % N; if (d > N / 2) d -= N; go(d); } } }); ring.addEventListener('pointercancel', up); lay(); addEventListener('resize', lay);

// ── scroll: marking, hollow letters filling, footer word
const pinEl = $('.pin'), mk = $('#marking'), sheet = $('#sheet'), marks = $$('.ans mark'), sups = $$('.ans sup'), nts = $$('.nts li'), cards = $$('.card'), fills = cards.map(c => $$('.f', c)) ; let last = '';
// Positions are measured once (and again when the page changes size), then scrolling only does arithmetic.
// Every value glides to where the scroll is, so a jumpy mouse wheel still looks smooth.
{ let vh = innerHeight, G = null; const box0 = $('#cards'), topOf = e => e.getBoundingClientRect().top + scrollY;
const measure = () => { vh = innerHeight; const stick = getComputedStyle(pinEl).position === 'sticky'; let y = box0 ? topOf(box0) : 0; const C = cards.map(c => { const s = getComputedStyle(c), o = { y, sk: s.position === 'sticky' ? parseFloat(s.top) || 0 : 0, lift: innerWidth > 860 ? 70 : 0 }; y += c.offsetHeight + (parseFloat(s.marginBottom) || 0); return o; }); G = { stick, m0: topOf(stick ? mk : sheet), mh: (stick ? mk : sheet).offsetHeight, C }; };
const now = { p: 0, a: cards.map(() => 0) }, seen = { p: -1, a: cards.map(() => -1), f: fills.map(L => L.map(() => -1)) }, ease = x => x * x * (3 - 2 * x), arts = cards.map(c => $('.art', c));
const want = () => { const y = scrollY; return { p: RM ? 1 : G.stick ? clamp((y - G.m0) / Math.max(1, G.mh - vh)) : clamp((vh * .8 - G.m0 + y) / G.mh), a: G.C.map(c => (RM ? 1 : clamp((vh - (c.y - y)) / (vh - c.sk)))) }; };
const show = () => {
  if (Math.abs(now.p - seen.p) > .0004) { seen.p = now.p; const p = now.p; sheet.style.setProperty('--p', p.toFixed(4)); let s = 0; marks.forEach((m, i) => { const f = ease(clamp((p - .05 - i * .2) / .2)); [m, sups[i], nts[i]].forEach(e => e.style.setProperty('--f', f.toFixed(3))); if (f > .85 && i !== 2) s++; }); if (String(s) !== last) $('#sc').textContent = last = String(s); }
  cards.forEach((c, i) => { const a = now.a[i], u = i < cards.length - 1 ? now.a[i + 1] : 0, k = a + u * 10; if (Math.abs(k - seen.a[i]) < .0004) return; seen.a[i] = k;
    c.style.transform = u > 0 ? `scale(${(1 - .05 * ease(u)).toFixed(4)})` : 'none'; if (G.C[i].lift) arts[i].style.transform = `translate3d(0,${((1 - ease(a)) * G.C[i].lift).toFixed(1)}px,0)`;
    const L = fills[i], q = clamp((a - .3) / .62) * L.length; L.forEach((f, j) => { const v = Math.round((1 - clamp(q - j)) * 200) / 2; if (v !== seen.f[i][j]) { seen.f[i][j] = v; f.style.clipPath = `inset(-10% ${v}% -10% 0)`; } }); });
};
let raf = 0, was = 0; const glide = t => { raf = 0; const w = want(), k = 1 - Math.exp(-Math.min(50, was ? t - was : 16) / 95); let go = false; const to = (v, g) => { const d = g - v; if (Math.abs(d) < .0006) return g; go = true; return v + d * k; }; now.p = to(now.p, w.p); now.a = now.a.map((v, i) => to(v, w.a[i])); show(); was = go ? t : 0; if (go) raf = requestAnimationFrame(glide); };
const req = () => { if (!raf) raf = requestAnimationFrame(glide); }, again = () => { measure(); req(); };
measure(); Object.assign(now, want()); show(); addEventListener('scroll', req, { passive: true }); addEventListener('resize', again); new ResizeObserver(again).observe(document.body); if (document.fonts) document.fonts.ready.then(again); }


}
