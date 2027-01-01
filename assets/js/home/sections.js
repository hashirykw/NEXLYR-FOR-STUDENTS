// Home page sections: dropdowns, students, gallery, fees and questions.
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rs = n => 'Rs ' + n.toLocaleString('en-PK'), soon = '<span class="soon">Coming soon</span>', IMG = '/assets/img/art/';
const ia = d => { const z = d.split('|').find(p => /z\s*$/i.test(p)); return z ? `<path class="ia" d="${z}"/>` : ''; };
const ic = d => `<svg class="dr" viewBox="0 0 24 24" aria-hidden="true">${ia(d)}${d.split('|').map(p => `<path pathLength="1" d="${p}"/>`).join('')}</svg>`;
const DOWN = ic('M6 9l6 6 6-6'), GO = ic('M4 12h16m-7-7 7 7-7 7');
const label = (b, t) => { $$('.l span', b).forEach(x => x.textContent = t); b.setAttribute('aria-label', t); };

// ── dropdowns: menus in the nav, and pick-one lists
const shut = keep => $$('.dd > button[aria-expanded=true]').forEach(b => { if (b !== keep) { b.setAttribute('aria-expanded', 'false'); $('.dd-m', b.parentNode).hidden = true; } });
const flip = (b, on) => { shut(b); b.setAttribute('aria-expanded', on); $('.dd-m', b.parentNode).hidden = !on; };
document.addEventListener('click', e => { if (!e.target.closest('.dd')) shut(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { const o = $('.dd > button[aria-expanded=true]'); shut(); if (o) o.focus(); } });
const select = (el, opts, val, on) => { let at = opts.findIndex(o => o[0] === val); const id = el.id;
  el.innerHTML = `<button type="button" role="combobox" aria-haspopup="listbox" aria-expanded="false" aria-controls="${id}-l" aria-label="${el.dataset.label}"><span></span>${DOWN}</button><ul class="dd-m" id="${id}-l" role="listbox" hidden>${opts.map((o, i) => `<li role="option" id="${id}-${i}" data-i="${i}">${o[1]}</li>`).join('')}</ul>`;
  const b = $('button', el), ul = $('ul', el), li = $$('li', ul); let cur = at;
  const paint = () => { b.firstElementChild.textContent = opts[at][1]; li.forEach((l, i) => { l.setAttribute('aria-selected', i === at); l.classList.toggle('at', i === cur); }); b.setAttribute('aria-activedescendant', id + '-' + cur); };
  const set = i => { at = cur = i; paint(); flip(b, false); on(opts[i][0]); };
  b.onclick = () => { cur = at; paint(); flip(b, b.getAttribute('aria-expanded') !== 'true'); };
  ul.onclick = e => { const l = e.target.closest('li'); if (l) { set(+l.dataset.i); b.focus(); } };
  b.onkeydown = e => { const open = b.getAttribute('aria-expanded') === 'true'; if (/Arrow(Down|Up)|Home|End/.test(e.key)) { e.preventDefault(); if (!open) return b.click(); cur = e.key === 'Home' ? 0 : e.key === 'End' ? opts.length - 1 : Math.min(opts.length - 1, Math.max(0, cur + (e.key === 'ArrowDown' ? 1 : -1))); paint(); li[cur].scrollIntoView({ block: 'nearest' }); } else if (open && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); set(cur); } else if (e.key === 'Tab') flip(b, false); };
  paint(); };

// ── for students: the list changes the picture beside it
const ROWS = [
  ['Paper checker', 'Marks, margin notes and a model answer, laid out like an examiner report.', '/check', 'check', 'Every lost mark, explained.', 'M4 13l5 6L20 5'],
  ['One-page notes', 'A clear sheet for every subject, free to read and print.', '/notes', 'notes', 'The whole topic, one page.', 'M5 3h10l4 4v14H5z|M8 12h8M8 16h6'],
  ['Flashcards', 'By subject and by topic. The ones you miss come back tomorrow.', '/cards', 'lecture', 'Say it before you see it.', 'M3 5h18v14H3z|M10 9l5 3-5 3z'],
  ['Your reports', 'Every answer you have sent, with its marks and notes, in one place.', '/portal', 'report', 'See yourself improve.', 'M4 20V10M10 20V4M16 20v-8M22 20H2'],
  ['Mistake book', 'Every point you lose comes back until you know it.', '/mistakes', 'class', 'Lose a mark once.', 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z|M4 21c0-5 4-6 8-6s8 1 8 6'],
  ['Study planner', 'Miss a day and the work moves to a lighter one. Saved in your portal.', '/portal#planner', 'plan', 'A plan that forgives you.', 'M4 6h16v14H4zM4 10h16|M8 3v4M16 3v4']];
const LOOK = { check: ['#07090D', '#F3F4F1'], notes: ['#F3F4F1', '#07090D'], lecture: ['#F3F4F1', '#07090D'], report: ['#07090D', '#F3F4F1'], plan: ['#fff', '#07090D'], class: ['#F3F4F1', '#07090D'] };
$('#rows').innerHTML = ROWS.map(([t, d, h, a, c, i], k) => `<a class="rw" href="${h}" data-k="${k}" style="--b:${LOOK[a][0]};--f:${LOOK[a][1]}">${ic(i)}<span><b>${t}</b><span>${d}</span></span>${GO}<img class="rwi" src="${IMG + a}.webp" srcset="${IMG + a}-800.webp 800w, ${IMG + a}.webp 1584w" sizes="(max-width:900px) 92vw, 50vw" alt="" width="1584" height="1064" loading="lazy" decoding="async"></a>`).join('');
$('#pic').innerHTML = '<p></p>' + Object.keys(LOOK).map(k => `<img data-a="${k}" src="${IMG + k}.webp" srcset="${IMG + k}-800.webp 800w, ${IMG + k}.webp 1584w" sizes="(max-width:900px) 92vw, 50vw" alt="" width="1584" height="1064" loading="lazy">`).join('');
const look = k => { const r = ROWS[k], p = $('#pic'); $('p', p).textContent = r[4]; p.style.setProperty('--b', LOOK[r[3]][0]); p.style.setProperty('--f', LOOK[r[3]][1]); $$('img', p).forEach(i => i.classList.toggle('on', i.dataset.a === r[3])); }; look(0);
$$('.rw').forEach(r => ['pointerenter', 'focus'].forEach(n => r.addEventListener(n, () => look(+r.dataset.k))));

// ── gallery: one large picture, and a strip of small ones to pick from
const GP = '/assets/img/shots/', INKY = ['#07090D', '#F3F4F1'], PAPR = ['#fff', '#07090D'], CYAN = ['#F0382B', '#07090D'];
const GAL = [
  ['A marked answer', 'Each point credited or crossed where it was written.', 'student', GP + 'marked.webp', PAPR, 1],
  ['Student home', 'Marks, streak and what to do next.', 'student', GP + 'student.webp', PAPR, 1],
  ['Marking night', 'Tick finds the mark. Rub checks the working.', 'art', IMG + 'check.webp', INKY],
  ['The paper room', 'The paper, a clock and your answer sheet.', 'student', GP + 'room.webp', PAPR, 1],
  ['Building the week', 'Tick pins. Rub drags.', 'art', IMG + 'plan.webp', PAPR],
  ['Parent portal', 'Marks, practice and deadlines.', 'parent', GP + 'parent.webp', PAPR, 1],
  ['One-page notes', 'A sheet for each of the 46 subjects.', 'student', GP + 'notes.webp', PAPR, 1],
  ['Live from the television', 'Tick teaches, Rub takes notes, the owl has a question.', 'art', IMG + 'class.webp', PAPR],
  ['Marks to review', 'The first mark is done for you. The teacher has the last word.', 'teacher', GP + 'review.webp', PAPR, 1],
  ['The staircase', 'One book at a time.', 'art', IMG + 'parent.webp', INKY]];
let show = GAL.map((_, i) => i), cur = 0; const mz = $('#mz'), lb = $('#lb'), stg = $('#gs'), pic = (g, a) => `<img class="${g[5] ? 'sc' : ''}" src="${g[3]}" alt="${a ? g[0] : ''}" loading="lazy" decoding="async">`, skin = (el, g) => { el.style.setProperty('--b', g[4][0]); el.style.setProperty('--f', g[4][1]); };
const put = first => { const g = GAL[show[cur]]; stg.innerHTML = pic(g, 1) + `<span class="zo" aria-hidden="true">${ic('M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5')}</span>`; skin(stg, g); $('#gc').innerHTML = `<b>${g[0]}</b><span>${g[1]}</span>`; $('#gn').textContent = `${cur + 1} of ${show.length}`; $$('.tl', mz).forEach((t, i) => t.setAttribute('aria-pressed', i === cur)); const t = $$('.tl', mz)[cur]; if (!first && t) mz.scrollTo({ left: t.offsetLeft - mz.clientWidth / 2 + t.offsetWidth / 2, behavior: 'smooth' }); if (lb.open) view(); };
const tiles = f => { show = GAL.map((_, i) => i).filter(i => f === 'all' || GAL[i][2] === f); cur = 0; mz.innerHTML = show.map((i, n) => `<button class="tl" type="button" data-n="${n}" aria-label="${GAL[i][0]}" style="--b:${GAL[i][4][0]};--f:${GAL[i][4][1]}">${pic(GAL[i])}</button>`).join(''); put(1); };
const view = () => { const g = GAL[show[cur]]; $('#lv2').innerHTML = pic(g, 1); $('#lc').innerHTML = `<b>${g[0]}</b>${g[1]}`; skin(lb, g); };
const turn = d => { cur = (cur + d + show.length) % show.length; put(); };
tiles('all'); select($('#gf'), [['all', 'Everything'], ['student', 'For students'], ['parent', 'For parents'], ['art', 'Artwork']], 'all', tiles);
mz.onclick = e => { const t = e.target.closest('.tl'); if (t) { cur = +t.dataset.n; put(); } };
$$('[data-gt]').forEach(b => b.onclick = () => turn(+b.dataset.gt));
let gx = null, slid = 0; stg.onpointerdown = e => { gx = e.clientX; slid = 0; }; stg.onpointerup = e => { if (gx !== null && Math.abs(e.clientX - gx) > 44) { slid = 1; turn(e.clientX < gx ? 1 : -1); } gx = null; };
stg.onclick = () => { if (slid) return void (slid = 0); view(); lb.showModal(); };
lb.onclick = e => { const b = e.target.closest('[data-g]'); if (e.target === lb || (b && b.dataset.g === 'x')) return lb.close(); if (b) turn(+b.dataset.g); };
lb.onkeydown = e => { if (e.key === 'ArrowRight') turn(1); if (e.key === 'ArrowLeft') turn(-1); };
let sx = null; lb.onpointerdown = e => sx = e.clientX; lb.onpointerup = e => { if (sx !== null && Math.abs(e.clientX - sx) > 60) turn(e.clientX < sx ? 1 : -1); sx = null; };

// ── fees (same numbers as the database plans)
const P = [['free', 'Free', 0, 3, 'Photos, handwriting and PDFs, up to 4 pages a paper'], ['student', 'Student', 2500, 80, 'Handwriting, photos and PDFs, 25 papers at Balanced or Deep'], ['pro', 'Pro', 5000, 180, '125% more papers for twice the price, 60 at Balanced or Deep']];
let pl = 1, mon = 1; const ns = $('#ns'), nt = $('#nt'), pct = r => r.style.setProperty('--v', (r.value - r.min) / (r.max - r.min) * 100 + '%');
$('#tix').innerHTML = P.map((p, i) => `<button class="tk1" type="button" data-p="${i}"><i class="rd" aria-hidden="true"></i><span><b>${p[1]}</b><small>${p[4]}</small></span><span><span class="p">${p[2] ? rs(p[2]) : 'Rs 0'}</span><small>${p[2] ? "Up to " : ""}${p[3]} papers a month</small></span></button>`).join('');
const fees = () => { const p = P[pl], n = +ns.value, free = !p[2], m = free ? 1 : mon; pct(ns); $('#nv').textContent = n; $$('.tk1').forEach((b, i) => b.setAttribute('aria-pressed', i === pl));
  $('#nn').textContent = n > p[3] ? `${p[1]} covers ${p[3]} of these` : free ? 'covered by the Free plan' : `covered by ${p[1]}, up to ${p[3]} papers a month`;
  $('#bn').textContent = free ? 'Free, for as long as you like' : `${p[1]}, ${rs(p[2])} a month`; $('#mo').hidden = free; $('#bt').textContent = rs(p[2] * m); const g = $('#bg'); g.href = free ? '/join' : `/join?plan=${p[0]}&months=${m}`; label(g, free ? 'Start free' : `Choose ${p[1]}`); };
select($('#mo'), [[1, '1 month'], [3, '3 months'], [6, '6 months'], [12, '12 months']], 1, v => { mon = v; fees(); });
ns.oninput = () => { const n = +ns.value; pl = n <= 3 ? 0 : n <= 80 ? 1 : 2; fees(); }; $('#tix').onclick = e => { const b = e.target.closest('.tk1'); if (b) { pl = +b.dataset.p; fees(); } };

if ($('#sg')) $('#sg').onclick = e => { const b = e.target.closest('button'); if (!b) return; const t = b === $('#sg').lastElementChild; $('#sg').classList.toggle('t', t); $$('#sg button').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#fs').hidden = t; $('#ft').hidden = !t; };
const Y = '<span class="y">Yes</span>', N = 'No';
$('#ct').innerHTML = `<thead><tr><th></th>${['Free', 'Student', 'Pro', 'Season pass'].map(x => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${[['Price', 'Rs 0', 'Rs 2,500 a month', 'Rs 5,000 a month', 'Rs 9,900 once'], ['Papers checked', '3 a month', 'Up to 80 a month', 'Up to 180 a month', '500 until your last exam'], ['Balanced or Deep', N, '25', '60', '160'], ['Pages in one paper', 'Up to 4', 'About 6', 'About 6', 'About 6'], ['Handwriting, photos and PDFs', Y, Y, Y, Y], ['Examiner-style report', Y, Y, Y, Y], ['One-page notes', Y, Y, Y, Y]].map(r => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>`;
fees();

// ── questions
const Q = window.NX_FAQ.filter(x => x[0] !== 't');
const CAT = [['', 'Everything'], ['s', 'Students'], ['h', 'Parents'], ['p', 'Payments']]; let cat = '', q = '';
$('#fqt').innerHTML = CAT.map(([k, t]) => `<button type="button" data-c="${k}" aria-pressed="${k === ''}">${t}<span>${Q.filter(x => !k || x[0] === k).length}</span></button>`).join('');
// two columns that open on their own, so an open answer never leaves a hole beside it
let all = false; const two = matchMedia('(min-width:901px)'), FIRST = 8;
const faq = () => { const hits = Q.filter(x => (!cat || x[0] === cat) && (!q || (x[1] + ' ' + x[2]).toLowerCase().includes(q))), L = all || q ? hits : hits.slice(0, two.matches ? FIRST : 6), n = two.matches ? 2 : 1;
  $('#qa').innerHTML = L.length ? Array.from({ length: n }, (_, c) => `<div>${L.slice(c * Math.ceil(L.length / n), (c + 1) * Math.ceil(L.length / n)).map(x => `<details><summary>${x[1]}<i aria-hidden="true"></i></summary><p>${NX_YST(x[2])}</p></details>`).join('')}</div>`).join('') : '<p>Nothing matches that yet. Ask us on WhatsApp below.</p>';
  $('#fqm').hidden = L.length === hits.length; };
$('#fqt').onclick = e => { const b = e.target.closest('button'); if (!b) return; cat = b.dataset.c; all = false; $$('#fqt button').forEach(x => x.setAttribute('aria-pressed', x === b)); faq(); }; $('#fqs').oninput = e => { q = e.target.value.trim().toLowerCase(); faq(); }; $('#fqm').onclick = () => { all = true; faq(); }; two.addEventListener('change', faq); faq();
window.NXH = { select, ic, soon, $, $$ };
}
