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
$('#mode').onclick = () => { const m = root.dataset.mode === 'dark' ? 'light' : 'dark'; picked = true; try { localStorage.setItem('nx-mode', m); } catch (e) {} document.startViewTransition && !RM ? document.startViewTransition(() => setMode(m)) : setMode(m); };
new MutationObserver(() => { if (!picked && root.dataset.theme) setMode(root.dataset.theme); }).observe(root, { attributeFilter: ['data-theme'] });
$('#burger').onclick = e => { const o = $('#nav').classList.toggle('open'); e.currentTarget.setAttribute('aria-expanded', o); };
$$('#nav nav a').forEach(a => a.addEventListener('click', () => $('#nav').classList.remove('open')));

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
const ALT = ['Tick, a furry black creature, draws a huge cyan tick on an exam script while Rub the eraser checks it with a magnifying glass', 'Tick and Rub pin day cards onto a giant planner', 'Tick teaches from inside a television while Rub and an owl take notes', 'A parent creature with an arm around young Tick, looking up at Rub waving a flag on a staircase of books'];
$('#cards').innerHTML = CARDS.map(([w, c, h, p, ui], i) => `<article class="card ${c}" style="--i:${i};--n:${w.length}"><h3 class="word ${w.length > 5 ? 'lg' : ''}" aria-label="${w}">${[...w].map(l => `<span aria-hidden="true"><span class="o">${l}</span><span class="f">${l}</span></span>`).join('')}</h3><img class="art" src="/assets/img/home/${w.toLowerCase()}.webp" alt="${ALT[i]}" width="1584" height="${i === 3 ? 1036 : 1064}" loading="lazy" decoding="async"><div class="ft"><div><h3>${h}</h3><p>${p}</p></div><div class="ui" aria-label="Sample screen">${ui}</div></div></article>`).join('');

$$('[data-b]').forEach(dress);

// ── planner
const D = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], CAP = 120;
let T = [[0, 'Electricity: past paper', 'Physics', 45, 1], [0, 'Vectors', 'Mathematics', 40, 1], [1, 'Moles practice', 'Chemistry', 50], [1, 'Essay plan', 'English', 40], [2, 'Cell structure', 'Biology', 45], [3, 'Worksheet due', 'Set by teacher', 0, 0, 1], [3, 'Electrolysis', 'Chemistry', 60], [4, 'Live class, 7 pm', 'Set by teacher', 0, 0, 1], [5, 'Full Paper 2', 'Physics', 105], [6, 'Rest, or catch up', 'Your call', 0]].map(([d, t, s, m, done, fix], id) => ({ id, d, t, s, m, done: !!done, fix: !!fix }));
let fresh = new Set(), drag = null;
const board = $('#board'), say = t => $('#say').textContent = t;
const MV = '<svg class="dr" viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M5 6v12M9 12h11m-5-5 5 5-5 5"/></svg>';
const draw = () => { board.innerHTML = D.map((n, d) => { const L = T.filter(t => t.d === d), m = L.reduce((a, t) => a + (t.done ? 0 : t.m), 0); return `<div class="day ${d === 2 ? 'now' : ''}" data-d="${d}"><h3>${n}<small>${m ? m + ' min' : ''}</small></h3>${L.map(t => `<div class="tk ${t.done ? 'done' : ''} ${t.fix ? 'fix' : ''} ${fresh.has(t.id) ? 'new' : ''}" data-id="${t.id}" ${t.fix ? '' : 'draggable="true" tabindex="0"'}><button class="ck" type="button" aria-pressed="${t.done}" aria-label="Mark ${t.t} done"><svg class="dr" viewBox="0 0 34 34"><path pathLength="1" d="M5 20l8 9L31 5"/></svg></button><span><span class="t">${t.t}</span><small>${t.s}${t.m ? ', ' + t.m + ' min' : ''}</small></span>${t.fix ? '' : `<button class="mvb" type="button" aria-label="Move ${t.t}" aria-haspopup="menu">${MV}</button>`}</div>`).join('')}</div>`; }).join(''); fresh.clear(); };
draw();
board.addEventListener('click', e => { const b = e.target.closest('.ck'); if (!b) return; const el = b.closest('.tk'), t = T[+el.dataset.id]; t.done = !t.done; el.classList.toggle('done', t.done); b.setAttribute('aria-pressed', t.done); say(t.done ? `${t.t} is done.` : `${t.t} is back on the list.`); });
const mm = $('#mm'); let mt = null; const mmx = () => { mm.hidden = true; mt = null; };
board.addEventListener('click', e => { const b = e.target.closest('.mvb'); if (!b) return; const t = T[+b.closest('.tk').dataset.id]; if (mt === t) return mmx(); mt = t; mm.innerHTML = D.map((n, d) => `<button type="button" role="menuitem" data-d="${d}" ${d === t.d ? 'aria-selected="true"' : ''}>${['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][d]}</button>`).join(''); mm.hidden = false; const r = b.getBoundingClientRect(), h = mm.offsetHeight; mm.style.left = clamp(r.right - 170, 10, innerWidth - 180) + 'px'; mm.style.top = (r.bottom + h + 10 > innerHeight ? Math.max(80, r.top - h - 8) : r.bottom + 8) + 'px'; $('button', mm).focus({ preventScroll: true }); e.stopPropagation(); });
mm.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const t = mt; mmx(); move(t, +b.dataset.d); const el = $(`[data-id="${t.id}"]`, board); el.scrollIntoView({ block: 'nearest', inline: 'center', behavior: RM ? 'auto' : 'smooth' }); });
document.addEventListener('click', e => { if (!e.target.closest('#mm')) mmx(); }); addEventListener('scroll', mmx, { passive: true }); mm.addEventListener('keydown', e => { if (e.key === 'Escape') return mmx(); if (!/Arrow(Up|Down)/.test(e.key)) return; e.preventDefault(); const L = $$('button', mm); L[(L.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : -1) + L.length) % L.length].focus(); });
const move = (t, d) => { t.d = d; fresh.add(t.id); draw(); say(`${t.t} moved to ${D[d]}.`); };
board.addEventListener('keydown', e => { const el = e.target.closest('.tk'); if (!el || e.target !== el || !/Arrow(Left|Right)/.test(e.key)) return; e.preventDefault(); const t = T[+el.dataset.id]; move(t, clamp(t.d + (e.key === 'ArrowRight' ? 1 : -1), 0, 6)); $(`[data-id="${t.id}"]`, board).focus(); });
board.addEventListener('dragstart', e => { drag = e.target.closest('.tk'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', drag.dataset.id); });
board.addEventListener('dragover', e => { const d = e.target.closest('.day'); if (!d || !drag) return; e.preventDefault(); $$('.over', board).forEach(x => x !== d && x.classList.remove('over')); d.classList.add('over'); });
board.addEventListener('drop', e => { const d = e.target.closest('.day'); if (!d || !drag) return; e.preventDefault(); const t = T[+drag.dataset.id]; drag = null; move(t, +d.dataset.d); });
board.addEventListener('dragend', () => { drag = null; $$('.over', board).forEach(x => x.classList.remove('over')); });
$('#miss').onclick = () => { const L = T.filter(t => t.d === 1 && !t.done && !t.fix); if (!L.length) return say('Nothing left on Tuesday. Drag something there and try again.');
  const to = L.map(t => { const d = [2, 3, 4, 5, 6].find(d => T.filter(x => x.d === d && !x.done).reduce((a, x) => a + x.m, 0) + t.m <= CAP) ?? 6; t.d = d; fresh.add(t.id); return `${t.t} to ${D[d]}`; }); draw(); say(`Moved ${to.join(' and ')}. Nothing over two hours a day.`); };

// ── quick start: level, subjects, name. Ends with a week built from the choices.
{
const POP = ['4024', '5054', '5070', '5090', '1123', '2210', '2058', '2059', '7115', '2281', '9709', '9702', '9701', '9700', '9618', '9708', '9609', '9706'];
const dl = $('#join'), J = { step: 0, lv: '', ss: '', sj: [] };
const HD = [['What are you sitting?', 'Two taps. You can change this later.'], ['Pick your subjects.', 'Tap every one you want help with.']];
const LV = [['O', 'O Level'], ['A', 'A Level'], ['O+A', 'Both']], y = new Date().getFullYear(), m = new Date().getMonth();
const SS = [['May/June', m > 5 ? y + 1 : y], ['Oct/Nov', m > 10 ? y + 1 : y], ['May/June', m > 5 ? y + 2 : y + 1]].map(a => a.join(' ')).sort((a, b) => a.slice(-4) - b.slice(-4) || (a < b ? -1 : 1));
const go = $('#jg'), esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const ok = () => [J.lv && J.ss, J.sj.length][J.step];
const pick = (v, on, html) => `<button class="pk" type="button" data-v="${v}" aria-pressed="${on}">${html}</button>`;
const list = () => { const q = $('#sq').value.trim().toLowerCase(), rk = c => { const i = POP.indexOf(c); return i < 0 ? 99 : i; }; const L = NX_SUBJECTS.filter(s => J.lv.includes(s[0]) && (!q || (s[1] + ' ' + s[2]).toLowerCase().includes(q))).sort((a, b) => rk(a[1]) - rk(b[1])); $('#sj').innerHTML = L.map(s => pick(s[1], J.sj.includes(s[1]), `${esc(s[2])}<small>${J.lv === 'O+A' ? s[0] + ' Level ' : ''}${s[1]}</small>`)).join('') || '<p>No subject matches that. Try the syllabus code.</p>'; };
const lab = () => ['Next', J.sj.length ? `Build my week, ${J.sj.length} picked` : 'Build my week'][J.step];
const nav = () => { go.innerHTML = ''; go.textContent = lab(); dress(go); go.disabled = !ok(); };
const show = () => { [$('#jh').textContent, $('#js').textContent] = HD[J.step]; $$('[data-s]', dl).forEach(e => e.hidden = +e.dataset.s !== J.step); $$('#stp b').forEach((b, i) => b.classList.toggle('on', i <= J.step)); $('#jk').style.visibility = J.step ? '' : 'hidden';
  $('#lv').innerHTML = LV.map(([v, t]) => pick(v, J.lv === v, `<b>${v === 'O+A' ? '2' : v}</b>${t}`)).join(''); $('#ss').innerHTML = SS.map(v => pick(v, J.ss === v, v)).join(''); if (J.step === 1) list(); nav(); $('#jb').scrollTop = 0; };
const next = () => { if (!ok()) return; if (J.step < 1) { J.step++; show(); return; }
  const nm = J.sj.map(c => NX_SUBJECTS.find(s => s[1] === c)[2]), KIND = [['past paper', 60], ['weak topics', 45], ['notes and recall', 40]]; let id = 0; T = [];
  [0, 1, 2, 3, 4, 5].forEach(d => { for (let k = 0; k < (d === 5 ? 1 : 2); k++) { const i = id, K = KIND[(Math.floor(i / nm.length) + i % nm.length) % 3], s = nm[i % nm.length]; T.push({ id: id++, d, t: K[0][0].toUpperCase() + K[0].slice(1), s, m: K[1], done: false, fix: false }); fresh.add(id - 1); } });
  T.push({ id, d: 6, t: 'Rest, or catch up', s: 'Your call', m: 0, done: false, fix: false }); draw(); dl.close(); say(`Here's a first week for ${J.ss}. Drag anything you'd rather do another day.`); const kp = $('#keep'); kp.href = '/join?level=' + (J.lv === 'O+A' ? 'Both' : J.lv); kp.hidden = false; $('#planner').scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); };
$('#lv').onclick = e => { const b = e.target.closest('.pk'); if (!b) return; if (J.lv !== b.dataset.v) J.sj = J.sj.filter(c => b.dataset.v.includes(NX_SUBJECTS.find(s => s[1] === c)[0])); J.lv = b.dataset.v; show(); if (J.ss) next(); };
$('#ss').onclick = e => { const b = e.target.closest('.pk'); if (!b) return; J.ss = b.dataset.v; show(); if (J.lv) next(); };
$('#sj').onclick = e => { const b = e.target.closest('.pk'); if (!b) return; const c = b.dataset.v, on = !J.sj.includes(c); J.sj = on ? [...J.sj, c] : J.sj.filter(x => x !== c); b.setAttribute('aria-pressed', on); nav(); };
$('#sq').oninput = list; go.onclick = next; $('#jk').onclick = () => { J.step--; show(); }; $('#jx').onclick = () => dl.close(); dl.onclick = e => { if (e.target === dl) dl.close(); };
document.addEventListener('click', e => { if (e.target.closest('[data-join]')) { e.preventDefault(); show(); dl.showModal(); } });
}

// ── themes gallery
const G = { atom: '<ellipse cx="50" cy="50" rx="44" ry="16"/><ellipse cx="50" cy="50" rx="44" ry="16" transform="rotate(60 50 50)"/><ellipse cx="50" cy="50" rx="44" ry="16" transform="rotate(120 50 50)"/><circle cx="50" cy="50" r="6" fill="currentColor"/>',
  flask: '<path d="M38 8h24M42 8v30L16 84q-4 10 8 10h52q12 0 8-10L58 38V8M28 64h44"/><circle cx="46" cy="76" r="4"/><circle cx="58" cy="70" r="2.5"/>', quill: '<path d="M14 90C30 50 50 16 90 8 88 50 60 72 26 72M14 90 62 38M40 60l22 2M50 48l24 0"/>',
  graph: '<path d="M10 8v82h82M14 74C34 74 38 20 56 20s14 44 34 44"/><path d="M10 50h80" stroke-dasharray="3 5"/>', leaf: '<path d="M50 94V34M50 60C20 60 12 36 14 12c26 0 38 18 36 48ZM50 74c26 0 36-20 36-42-24 0-36 16-36 42Z"/>',
  coin: '<circle cx="50" cy="50" r="40"/><circle cx="50" cy="50" r="31"/><path d="M36 62l10-12 8 7 14-20M58 37h10v10"/>', globe: '<circle cx="50" cy="50" r="40"/><ellipse cx="50" cy="50" rx="17" ry="40"/><path d="M10 50h80M17 28h66M17 72h66"/>', code: '<path d="M30 26 8 50l22 24M70 26l22 24-22 24M58 14 42 86"/>',
  star: '<path d="M50 6l12 20 23-5-5 23 20 6-20 12 5 23-23-5-12 14-12-14-23 5 5-23L0 50l20-6-5-23 23 5Z" transform="translate(3 2) scale(.94)"/><circle cx="50" cy="50" r="13"/>' };
const TH = [['Physics', '5054', '#0E2A5A', '#DCE9FF', 'atom', ''], ['English', '1123', '#C53A0A', '#FFF4E8', 'quill', '700 2.7rem/1 Georgia,serif'], ['Chemistry', '5070', '#D8F24B', '#14180A', 'flask', ''], ['Maths', '4024', '#F3F4F1', '#07090D', 'graph', '700 2.8rem/1 "Courier New",monospace'], ['Biology', '5090', '#0D4A32', '#E9F5DC', 'leaf', ''], ['Business', '7115', '#F2B8C6', '#3A0D1C', 'coin', '700 2.5rem/1 Georgia,serif'], ['Geography', '2217', '#BFE3EE', '#0A2B38', 'globe', ''], ['Computing', '2210', '#111417', '#5CFFB1', 'code', '700 2.1rem/1 "Courier New",monospace'], ['Islamiyat', '2058', '#EDE3CC', '#1C4A35', 'star', '700 2.4rem/1 Georgia,serif'], ['Pak Studies', '2059', '#14532D', '#F7F3DC', 'moon', ''], ['Accounting', '7707', '#FFD84D', '#1A1608', 'ledger', ''], ['Economics', '2281', '#5A2A0C', '#FFE3F1', 'scale', '700 2.2rem/1 Georgia,serif'], ['Urdu', '3248', '#7A1F1F', '#FBE9D0', 'pen', '700 2.8rem/1 Georgia,serif'], ['Physics', '9702', '#07090D', '#7FEBFF', 'wave', '', 'A'], ['Maths', '9709', '#18C8F0', '#07090D', 'curve', '', 'A']];
Object.assign(G, { moon: '<path d="M66 14a38 38 0 1 0 20 52A32 32 0 0 1 66 14Z"/><path d="M76 26l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1Z" fill="currentColor"/>', ledger: '<path d="M16 12h68v76H16zM16 30h68M50 30v58M26 44h14M26 58h14M26 72h14M60 44h14M60 58h14M60 72h14"/>', scale: '<path d="M50 10v78M28 88h44M16 26h68M16 26 6 58h20ZM84 26 74 58h20Z"/><path d="M6 58a10 10 0 0 0 20 0M74 58a10 10 0 0 0 20 0"/>', pen: '<path d="M50 6 72 44 56 84H44L28 44ZM50 6v40M44 84h12v10H44Z"/><circle cx="50" cy="52" r="6"/>', wave: '<path d="M4 50c8-46 15-46 23 0s15 46 23 0 15-46 23 0 15 46 23 0M4 50h92"/><path d="M27 20v60M73 20v60" stroke-dasharray="3 5"/>', curve: '<path d="M10 8v82h82M14 84C40 84 52 60 60 38S76 12 90 12"/><path d="M38 90 78 6" stroke-dasharray="4 5"/><circle cx="59" cy="42" r="4" fill="currentColor"/>' });
const ring = $('#ring'); let at = 4, x0 = null, a0 = 0;
ring.innerHTML = TH.map(([n, c, a, b, g, f, v]) => `<div class="pn" data-u="/past-papers/${NX_SLUGS[(v || 'O') + c]}" style="--a:${a};--b:${b}"><h3 ${f ? `style='font:${f}'` : ''}>${n}</h3><div class="m"><svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${G[g]}</svg></div><footer><span>${v ? 'A' : 'O'} Level</span><span>${c}</span></footer></div>`).join('');
const pns = $$('.pn', ring), N = TH.length;
const lay = () => { const w = pns[0].offsetWidth; pns.forEach((p, i) => { let o = ((i - at) % N + N) % N; if (o > N / 2) o -= N; const s = Math.sign(o), m = Math.abs(o), k = clamp(m); p.style.transform = `translateX(${s * (k * w * .78 + Math.max(0, m - 1) * w * .44)}px) translateZ(${-Math.max(0, m - .2) * 95}px) rotateY(${-s * k * 58}deg)`; p.style.zIndex = 20 - Math.round(m * 2); p.style.filter = m > .5 ? `brightness(${1 - m * .09})` : ''; p.style.visibility = m > 4.4 ? 'hidden' : ''; }); };
const go = d => { at = Math.round(at) + d; lay(); }; $('#pv').onclick = () => go(-1); $('#nx').onclick = () => go(1);
ring.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); });
const enter = () => { location.href = pns[((Math.round(at) % N) + N) % N].dataset.u; }; let mvd = 0, hit = null;
ring.addEventListener('keydown', e => { if (e.key === 'Enter') enter(); });
ring.addEventListener('pointerdown', e => { mvd = 0; hit = e.target.closest('.pn'); x0 = e.clientX; a0 = at; ring.setPointerCapture(e.pointerId); pns.forEach(p => p.style.transitionDuration = '.12s'); });
ring.addEventListener('pointermove', e => { if (x0 === null) return; mvd = Math.max(mvd, Math.abs(e.clientX - x0)); at = a0 - (e.clientX - x0) / (pns[0].offsetWidth * .7); lay(); });
const up = () => { if (x0 === null) return; x0 = null; pns.forEach(p => p.style.transitionDuration = ''); at = Math.round(at); lay(); }; ring.addEventListener('pointerup', () => { up(); if (mvd < 6 && hit) { const i = pns.indexOf(hit), c = ((Math.round(at) % N) + N) % N; if (i === c) enter(); else { let d = ((i - c) % N + N) % N; if (d > N / 2) d -= N; go(d); } } }); ring.addEventListener('pointercancel', up); lay(); addEventListener('resize', lay);

// ── scroll: marking, hollow letters filling, footer word
const pinEl = $('.pin'), mk = $('#marking'), sheet = $('#sheet'), marks = $$('.ans mark'), sups = $$('.ans sup'), nts = $$('.nts li'), cards = $$('.card'), fills = cards.map(c => $$('.f', c)), big = $('#big'); let last = '';
const paint = () => { const vh = innerHeight, r = mk.getBoundingClientRect(), sr = sheet.getBoundingClientRect(), p = RM ? 1 : getComputedStyle(pinEl).position === 'sticky' ? clamp(-r.top / (r.height - vh)) : clamp((vh * .8 - sr.top) / sr.height), tops = cards.map(c => c.getBoundingClientRect().top), sk = cards.map(c => parseFloat(getComputedStyle(c).top)), bg = big.getBoundingClientRect();
  sheet.style.setProperty('--p', p); let s = 0;
  marks.forEach((m, i) => { const f = clamp((p - .06 - i * .2) / .16); [m, sups[i], nts[i]].forEach(e => e.style.setProperty('--f', f)); if (f > .85 && i !== 2) s++; }); if (String(s) !== last) $('#sc').textContent = last = String(s);
  const ar = tops.map((t, i) => RM ? 1 : clamp((vh - t) / (vh - sk[i]))); cards.forEach((c, i) => { const n = fills[i].length, q = clamp((ar[i] - .3) / .66) * n; fills[i].forEach((f, j) => f.style.clipPath = `inset(-10% ${(1 - clamp(q - j)) * 100}% -10% 0)`); c.style.setProperty('--a', ar[i]); c.classList.toggle('under', i < cards.length - 1 && ar[i + 1] > .995); });
  big.style.setProperty('--f', RM ? 1 : clamp((vh - bg.top) / (bg.height * 1.25))); };
let q = 0; const req = () => { if (!q) q = requestAnimationFrame(() => { q = 0; paint(); }); }; addEventListener('scroll', req, { passive: true }); addEventListener('resize', req); paint();

// ── cookies
const ck = $('#ckb'); let seen = null; try { seen = localStorage.getItem('nx-cookies'); } catch (e) {}
if (!seen) setTimeout(() => ck.classList.remove('off'), 2600);
$$('button', ck).forEach((b, i) => b.onclick = () => { try { localStorage.setItem('nx-cookies', i ? 'essential' : 'all'); } catch (e) {} ck.classList.add('off'); });
}
