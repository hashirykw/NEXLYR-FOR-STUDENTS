// Home page planner: add your own work, see it by week or month, and move what you missed. Kept on this device.
{
const { select, ic, $, $$ } = window.NXH, KEY = 'nx-home-plan', CAP = 120, RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const D = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], LONG = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], M = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// ── dates are plain "2027-01-31" strings, always in the visitor's own time
const str = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, day = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const plus = (s, n) => { const d = day(s); d.setDate(d.getDate() + n); return str(d); }, wd = s => (day(s).getDay() + 6) % 7, monday = s => plus(s, -wd(s));
const today = str(new Date()), nice = s => `${D[wd(s)]} ${day(s).getDate()} ${M[day(s).getMonth()].slice(0, 3)}`, hm = m => m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ' ' + m % 60 + ' min' : ''}` : m + ' min';

const sample = () => { const w = monday(today); return [[0, 'Electricity: past paper', 'Physics', 45, 1], [0, 'Vectors', 'Mathematics', 40, 1], [1, 'Moles practice', 'Chemistry', 50, 1], [2, 'Cell structure', 'Biology', 45, 1], [3, 'Worksheet due', 'Set by teacher', 0, 0, 1], [3, 'Electrolysis', 'Chemistry', 60, 1], [4, 'Live class, 7 pm', 'Set by teacher', 0, 0, 1], [4, 'Essay plan', 'English', 40], [5, 'Full Paper 2', 'Physics', 105], [6, 'Rest, or catch up', 'Your call', 0], [8, 'Organic revision', 'Chemistry', 60], [10, 'Worksheet due', 'Set by teacher', 0, 0, 1], [12, 'Full Paper 4', 'Mathematics', 110]].map(([n, t, s, m, done, fix], id) => ({ id, d: plus(w, n), t, s, m, done: !!done, fix: !!fix })); };
let T = sample(), mine = false, view = 'week', sel = today, page = today, undo = null; const fresh = new Set();
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && Array.isArray(o.T)) { T = o.T.filter(t => t && /^\d{4}-\d\d-\d\d$/.test(t.d)); mine = true; if (o.view === 'month') view = 'month'; } } catch (e) {}
const keep = () => { if (mine) try { localStorage.setItem(KEY, JSON.stringify({ T, view })); } catch (e) {} };
const uid = () => T.reduce((a, t) => Math.max(a, t.id), 0) + 1, on = d => T.filter(t => t.d === d), load = d => on(d).reduce((a, t) => a + (t.done ? 0 : t.m), 0), by = id => T.find(t => t.id === +id);
const board = $('#board'), wk = $('#wk'), mm = $('#mm'), miss = $('#miss'), label = (b, t) => { $$('.l span', b).forEach(x => x.textContent = t); b.setAttribute('aria-label', t); };
const say = (t, back) => { $('#say').textContent = t; undo = back || null; $('#plu').hidden = !undo; }, snap = () => { const a = T.map(t => ({ ...t })), m = mine; return () => { T = a; mine = m; if (!m) try { localStorage.removeItem(KEY); } catch (e) {} draw(); say('Put back as it was.'); }; };

// ── drawing
const TICK = '<svg class="dr" viewBox="0 0 34 34"><path pathLength="1" d="M5 20l8 9L31 5"/></svg>', DOTS = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>';
const card = t => `<div class="tk ${t.done ? 'done' : ''} ${t.fix ? 'fix' : ''} ${fresh.has(t.id) ? 'new' : ''}" data-id="${t.id}" ${t.fix ? '' : 'draggable="true" tabindex="0"'}><button class="ck" type="button" aria-pressed="${t.done}" aria-label="Mark ${esc(t.t)} done">${TICK}</button><span><span class="t">${esc(t.t)}</span>${t.s || t.m ? `<small>${[esc(t.s || ''), t.m ? hm(t.m).replace(/ /g, '\u00a0') : ''].filter(Boolean).join(', ')}</small>` : ''}</span>${t.fix ? '' : `<button class="mvb" type="button" aria-label="Move or delete ${esc(t.t)}" aria-haspopup="menu">${DOTS}</button>`}</div>`;
const head = d => `<button class="dyh" type="button" data-pick="${d}" aria-pressed="${d === sel}"><b>${D[wd(d)]}</b><span>${day(d).getDate()}</span><small>${load(d) ? hm(load(d)) : ''}</small></button>`;
const days = () => Array.from({ length: 7 }, (_, i) => plus(monday(page), i));
const week = () => { const L = days(); wk.hidden = false; wk.innerHTML = L.map(d => { const m = load(d), all = on(d).length && on(d).every(t => t.done); return `<button type="button" role="tab" aria-selected="${d === sel}" data-pick="${d}" aria-label="${nice(d)}, ${m ? hm(m) + ' of work' : 'nothing left'}"><span>${D[wd(d)][0]}</span><i class="${all ? 'ok' : ''}" style="--h:${Math.min(1, m / CAP)}"></i><small>${day(d).getDate()}</small></button>`; }).join('');
  board.className = 'board'; board.innerHTML = L.map(d => `<div class="day ${d === today ? 'now' : ''} ${d === sel ? 'sel' : ''}" data-d="${d}">${head(d)}${on(d).map(card).join('')}<button class="add" type="button" data-add="${d}" aria-label="Add to ${nice(d)}">+ Add</button></div>`).join(''); };
const month = () => { wk.hidden = true; const f = day(page), first = str(new Date(f.getFullYear(), f.getMonth(), 1)), last = str(new Date(f.getFullYear(), f.getMonth() + 1, 0)), n = Math.ceil((wd(first) + day(last).getDate()) / 7) * 7, st = monday(first);
  board.className = 'board mon'; board.innerHTML = `<div class="mgr"><div class="mgh" aria-hidden="true">${D.map(x => `<span>${x}</span>`).join('')}</div><div class="mgd">${Array.from({ length: n }, (_, i) => plus(st, i)).map(d => { const L = on(d), left = L.filter(t => !t.done).length; return `<div class="mc ${d < first || d > last ? 'out' : ''} ${d === today ? 'now' : ''} ${d === sel ? 'sel' : ''}" data-d="${d}"><button type="button" data-pick="${d}" aria-pressed="${d === sel}" aria-label="${nice(d)}, ${left ? left + ' to do' : L.length ? 'all done' : 'free'}">${day(d).getDate()}</button>${L.slice(0, 2).map(t => `<i class="${t.done ? 'done' : ''} ${t.fix ? 'fix' : ''}" data-id="${t.id}" ${t.fix ? '' : 'draggable="true"'}>${esc(t.t)}</i>`).join('')}${L.length > 2 ? `<em>+${L.length - 2}</em>` : ''}</div>`; }).join('')}</div></div><div class="day sel mdy" data-d="${sel}"><h3>${LONG[wd(sel)]}, ${day(sel).getDate()} ${M[day(sel).getMonth()]}</h3>${on(sel).map(card).join('') || '<p class="mt">Nothing planned yet.</p>'}<button class="add" type="button" data-add="${sel}" aria-label="Add to ${nice(sel)}">+ Add</button></div>`; };
const draw = () => { const w = days(), a = day(w[0]), b = day(w[6]), p = day(page), sm = m => M[m].slice(0, 3);
  $('#plt').textContent = view === 'month' ? `${M[p.getMonth()]} ${p.getFullYear()}` : a.getMonth() === b.getMonth() ? `${a.getDate()} to ${b.getDate()} ${M[b.getMonth()]}` : `${a.getDate()} ${sm(a.getMonth())} to ${b.getDate()} ${sm(b.getMonth())}`;
  $$('#plv button').forEach(x => x.setAttribute('aria-pressed', x.dataset.v === view)); $('#plv').classList.toggle('t', view === 'month'); $('.pltd').hidden = view === 'month' ? page.slice(0, 7) === today.slice(0, 7) : w.includes(today);
  (view === 'month' ? month : week)(); fresh.clear(); label($('#pla'), `Add to ${sel === today ? 'today' : nice(sel)}`); label(miss, sel === today ? 'I missed today' : `I missed ${LONG[wd(sel)]}`); $('#plc').textContent = mine ? 'Clear all' : 'Clear the sample'; $('#plc').hidden = !T.length; keep(); };
const own = () => { mine = true; };

// ── changing things
const pick = d => { sel = d; if (view === 'month' ? d.slice(0, 7) !== page.slice(0, 7) : !days().includes(d)) page = d; draw(); };
const move = (t, d) => { const back = snap(); own(); t.d = d; fresh.add(t.id); pick(d); say(`${t.t} moved to ${nice(d)}.`, back); };
const lighter = (d, m) => { for (let i = 1; i < 29; i++) { const x = plus(d, i), l = load(x); if (l + m <= CAP || (!l && m > CAP)) return x; } return plus(d, 1); };
const missed = () => { const L = on(sel).filter(t => !t.done && !t.fix && t.m); if (!L.length) return say(`Nothing left to move on ${nice(sel)}. Pick another day, or add something first.`);
  const back = snap(), from = sel; own(); const C = $('#cart'); C.classList.remove('go'); void C.offsetWidth; C.classList.add('go'); const to = L.map(t => { let d = lighter(from, t.m); if (d < today) d = load(today) + t.m <= CAP ? today : lighter(today, t.m); t.d = d; fresh.add(t.id); return `${t.t} to ${nice(d)}`; }); draw(); say(`Moved ${to.length > 3 ? to.length + ' things to days with room' : to.join(' and ')}.`, back); };
miss.onclick = missed; $('#cart').addEventListener('animationend', e => { if (e.animationName === 'cdash') $('#cart').classList.remove('go'); });
$('#plu').onclick = () => { if (undo) undo(); };
$('#plc').onclick = () => { const back = snap(), was = mine; own(); T = []; draw(); say(was ? 'Cleared.' : 'Sample cleared. This planner is yours now.', back); $('#plw').focus({ preventScroll: true }); };

let len = 45, rep = 'once'; select($('#pll'), [[20, '20 min'], [30, '30 min'], [45, '45 min'], [60, '1 hour'], [90, '1 h 30 min'], [120, '2 hours']], 45, v => { len = v; }); select($('#plp'), [['once', 'Just once'], ['daily', 'Every day, 7 days'], ['weekly', 'Every week, 8 weeks']], 'once', v => { rep = v; });
$('#plf').onsubmit = e => { e.preventDefault(); const i = $('#plw'), t = i.value.trim(); if (!t) { say('Type what you want to study first.'); return i.focus(); }
  const back = snap(), first = !mine; if (first) T = []; own(); const n = rep === 'daily' ? 7 : rep === 'weekly' ? 8 : 1, step = rep === 'weekly' ? 7 : 1; for (let k = 0; k < n; k++) { const id = uid(); T.push({ id, d: plus(sel, k * step), t, s: '', m: len, done: false, fix: false }); fresh.add(id); }
  i.value = ''; draw(); say(`${first ? 'Sample cleared, this planner is yours. ' : ''}${t} added to ${nice(sel)}${n > 1 ? ` and ${n - 1} more ${step === 7 ? 'weeks' : 'days'}` : ''}. Saved on this device.`, back); $('#keep').hidden = false; };
$('#plv').onclick = e => { const b = e.target.closest('button'); if (!b) return; view = b.dataset.v; page = sel; draw(); };
$$('[data-pg]').forEach(b => b.onclick = () => { const n = +b.dataset.pg; if (!n) return pick(today); if (view === 'month') { const p = day(page), d = new Date(p.getFullYear(), p.getMonth() + n, 1); page = sel = str(d); } else { page = plus(monday(page), n * 7); sel = page; } draw(); });
wk.onclick = e => { const b = e.target.closest('[data-pick]'); if (b) pick(b.dataset.pick); };

// ── the move menu
let mt = null; const shut = () => { mm.hidden = true; mt = null; };
const menu = (b, t) => { if (mt === t) return shut(); mt = t; const base = t.d < today ? plus(today, -1) : t.d, O = [[t.d < today ? 'Today' : 'Next day', plus(base, 1)], ['Next day with room', lighter(base, t.m)], ['Same day next week', plus(t.d, 7)]].filter((o, i, A) => A.findIndex(x => x[1] === o[1]) === i);
  mm.innerHTML = O.map(([n, d]) => `<button type="button" role="menuitem" data-to="${d}"><span>${n}<small>${nice(d)}</small></span></button>`).join('') + '<button type="button" role="menuitem" data-del>Delete</button>'; mm.hidden = false; const r = b.getBoundingClientRect(), h = mm.offsetHeight, w = mm.offsetWidth; mm.style.left = Math.max(10, Math.min(innerWidth - w - 10, r.right - w)) + 'px'; mm.style.top = (r.bottom + h + 10 > innerHeight ? Math.max(80, r.top - h - 8) : r.bottom + 8) + 'px'; $('button', mm).focus({ preventScroll: true }); };
mm.onclick = e => { const b = e.target.closest('button'), t = mt; if (!b || !t) return; shut(); if (b.dataset.to) return move(t, b.dataset.to); const back = snap(); own(); T = T.filter(x => x !== t); draw(); say(`${t.t} deleted.`, back); };
mm.onkeydown = e => { if (e.key === 'Escape') { const t = mt; shut(); const el = t && $(`.tk[data-id="${t.id}"] .mvb`, board); return el && el.focus(); } if (!/Arrow(Up|Down)/.test(e.key)) return; e.preventDefault(); const L = $$('button', mm); L[(L.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : -1) + L.length) % L.length].focus(); };
document.addEventListener('click', e => { if (!e.target.closest('#mm,.mvb')) shut(); }); addEventListener('scroll', shut, { passive: true });

board.addEventListener('click', e => { const k = e.target.closest('.ck'), v = e.target.closest('.mvb'), p = e.target.closest('[data-pick]'), a = e.target.closest('[data-add]'), c = e.target.closest('.mc');
  if (k) { const el = k.closest('.tk'), t = by(el.dataset.id); own(); t.done = !t.done; el.classList.toggle('done', t.done); k.setAttribute('aria-pressed', t.done); keep(); setTimeout(draw, 480); return say(t.done ? `${t.t} is done.` : `${t.t} is back on the list.`); }
  if (v) return menu(v, by(v.closest('.tk').dataset.id)); if (a) { pick(a.dataset.add); return $('#plw').focus({ preventScroll: matchMedia('(min-width:901px)').matches && $('#plf').getBoundingClientRect().top > 80 }); } if (p || c) pick((p || c).dataset.pick || c.dataset.d); });
board.addEventListener('keydown', e => { const el = e.target.closest('.tk'); if (!el || e.target !== el || !/Arrow(Left|Right)/.test(e.key)) return; e.preventDefault(); const t = by(el.dataset.id); move(t, plus(t.d, e.key === 'ArrowRight' ? 1 : -1)); const n = $(`.tk[data-id="${t.id}"]`, board); if (n) n.focus(); });

// ── drag a piece of work to another day, in either view
let drag = null; const over = x => $$('.over', board).forEach(o => o !== x && o.classList.remove('over'));
board.addEventListener('dragstart', e => { const el = e.target.closest('[data-id]'); if (!el) return; drag = by(el.dataset.id); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', el.dataset.id); });
board.addEventListener('dragover', e => { const d = e.target.closest('.day,.mc'); if (!d || !drag) return; e.preventDefault(); over(d); d.classList.add('over'); });
board.addEventListener('drop', e => { const d = e.target.closest('.day,.mc'), t = drag; if (!d || !t) return; e.preventDefault(); drag = null; over(); if (d.dataset.d !== t.d) move(t, d.dataset.d); });
board.addEventListener('dragend', () => { drag = null; over(); });
// on a phone, swipe the day to see the next one
let x0 = null; board.addEventListener('touchstart', e => { x0 = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true }); board.addEventListener('touchend', e => { if (!x0 || innerWidth > 900 || view !== 'week') return; const a = e.changedTouches[0].clientX - x0[0], b = e.changedTouches[0].clientY - x0[1]; x0 = null; if (Math.abs(a) > 60 && Math.abs(a) > Math.abs(b) * 1.6) pick(plus(sel, a < 0 ? 1 : -1)); }, { passive: true });

draw(); say(mine ? 'Welcome back. Your plan is where you left it.' : 'This is a sample. Add your own work and it becomes yours.');
// the quick start hands over a ready-made first week, Monday to Sunday
window.NX_PLAN = { say, week: L => { const st = wd(today) ? plus(monday(today), 7) : today; if (!mine) T = []; own(); L.forEach(t => { const id = uid(); T.push({ ...t, id, d: plus(st, t.d) }); }); view = 'week'; page = sel = st; draw(); } };
}
