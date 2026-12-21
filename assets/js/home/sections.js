// Home page sections: dropdowns, students, teacher panel sample, gallery, fees and questions.
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rs = n => 'Rs ' + n.toLocaleString('en-PK'), soon = '<span class="soon">Coming soon</span>', IMG = '/assets/img/home/';
const ic = d => `<svg class="dr" viewBox="0 0 24 24" aria-hidden="true">${d.split('|').map(p => `<path pathLength="1" d="${p}"/>`).join('')}</svg>`;
const DOWN = ic('M6 9l6 6 6-6'), GO = ic('M4 12h16m-7-7 7 7-7 7');
const label = (b, t) => { $$('.l span', b).forEach(x => x.textContent = t); b.setAttribute('aria-label', t); };

// ── dropdowns: menus in the nav, and pick-one lists
const shut = keep => $$('.dd > button[aria-expanded=true]').forEach(b => { if (b !== keep) { b.setAttribute('aria-expanded', 'false'); $('.dd-m', b.parentNode).hidden = true; } });
const flip = (b, on) => { shut(b); b.setAttribute('aria-expanded', on); $('.dd-m', b.parentNode).hidden = !on; };
document.addEventListener('click', e => { if (!e.target.closest('.dd')) shut(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { const o = $('.dd > button[aria-expanded=true]'); shut(); if (o) o.focus(); } });
$$('.nd').forEach(d => { const b = $('button', d), fine = matchMedia('(hover:hover) and (min-width:1121px)'); let t, at = 0;
  b.onclick = () => { if (Date.now() - at < 350) return; flip(b, b.getAttribute('aria-expanded') !== 'true'); };
  d.addEventListener('pointerenter', e => { if (fine.matches && e.pointerType === 'mouse') { clearTimeout(t); if (b.getAttribute('aria-expanded') !== 'true') { at = Date.now(); flip(b, true); } } });
  d.addEventListener('pointerleave', e => { if (fine.matches && e.pointerType === 'mouse') t = setTimeout(() => flip(b, false), 180); });
  d.addEventListener('keydown', e => { if (!/Arrow(Down|Up)/.test(e.key)) return; e.preventDefault(); if ($('.dd-m', d).hidden) flip(b, true); const L = $$('a', d), i = L.indexOf(document.activeElement); L[(i + (e.key === 'ArrowDown' ? 1 : -1) + L.length) % L.length].focus(); });
  $$('a', d).forEach(a => a.addEventListener('click', () => { flip(b, false); $('#nav').classList.remove('open'); $('#burger').setAttribute('aria-expanded', 'false'); })); });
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
  ['AI checker', 'Marks, margin notes and a model answer, laid out like an examiner report.', '/check', 'check', 'Every lost mark, explained.', 'M4 13l5 6L20 5'],
  ['Notes library', "Teachers' notes by level, subject and syllabus code. Public ones are free.", '/notes', 'notes', 'Notes from people who teach it.', 'M5 3h10l4 4v14H5z|M8 12h8M8 16h6'],
  ['Recorded lectures', 'Missed it, or need it twice? Watch inside your portal.', '/portal', 'lecture', 'Class, on your clock.', 'M3 5h18v14H3z|M10 9l5 3-5 3z'],
  ['Your reports', 'Every answer you have sent, with marks and teacher reviews, in one place.', '/portal', 'report', 'See yourself improve.', 'M4 20V10M10 20V4M16 20v-8M22 20H2'],
  ["A teacher's class", 'Type a class code and their notes, lectures and checks open for you.', '/join', 'class', 'Someone in your corner.', 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z|M4 21c0-5 4-6 8-6s8 1 8 6'],
  ['Study planner', 'Miss a day and the work moves to a lighter one. Saved in your portal.', '/portal#planner', 'plan', 'A plan that forgives you.', 'M4 6h16v14H4zM4 10h16|M8 3v4M16 3v4']];
const LOOK = { check: ['#07090D', '#F3F4F1'], notes: ['#F3F4F1', '#07090D'], lecture: ['#18C8F0', '#07090D'], report: ['#07090D', '#F3F4F1'], plan: ['#fff', '#07090D'], class: ['#18C8F0', '#07090D'] };
$('#rows').innerHTML = ROWS.map(([t, d, h, a, c, i], k) => `<a class="rw" href="${h}" data-k="${k}">${ic(i)}<span><b>${t}</b><span>${d}</span></span>${GO}</a>`).join('');
$('#pic').innerHTML = '<p></p>' + Object.keys(LOOK).map(k => `<img data-a="${k}" src="${IMG + k}.webp" alt="" width="1584" height="1064" loading="lazy">`).join('');
const look = k => { const r = ROWS[k], p = $('#pic'); $('p', p).textContent = r[4]; p.style.setProperty('--b', LOOK[r[3]][0]); p.style.setProperty('--f', LOOK[r[3]][1]); $$('img', p).forEach(i => i.classList.toggle('on', i.dataset.a === r[3])); }; look(0);
let act = 0; const rws = $$('.rw'), pickRow = k => { act = k; look(k); };
if (matchMedia('(max-width:900px)').matches) { const near = () => { const m = innerHeight * .62; let b = 0, d = 1e9; rws.forEach((r, i) => { const x = r.getBoundingClientRect(), y = Math.abs(x.top + x.height / 2 - m); if (y < d) { d = y; b = i; } }); if (b !== act) pickRow(b); rws.forEach((r, i) => r.classList.toggle('now', i === act)); }; new IntersectionObserver(e => e[0].isIntersecting ? (addEventListener('scroll', near, { passive: true }), near()) : removeEventListener('scroll', near)).observe($('#rows')); }
$$('.rw').forEach(r => ['pointerenter', 'focus'].forEach(n => r.addEventListener(n, () => look(+r.dataset.k))));

// ── teacher panel sample: every tab and button answers
const kp = L => `<div class="kp">${L.map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join('')}</div>`, ls = L => `<div class="ls">${L.join('')}</div>`;
const st = { p: [['Ali R.', 'Q3(b), Electricity', '3 / 4'], ['Sara K.', 'Q5, Forces', '6 / 9'], ['Hamza I.', 'Q2(a), Waves', '4 / 5']].map(x => [...x, 0]), n: [['Electricity, full notes', 'Everyone', 1], ['Forces, worked examples', 'Your class only', 1], ['Waves, one-page recall', 'Everyone', 0]] };
const TABS = { Overview: () => '<h3>Your class this month</h3>' + kp([['24', 'students'], ['186', 'answers checked'], ['68%', 'average mark'], ['3', 'papers to review']]) + '<p>Your class code</p><p class="cc">PHY7Q2</p><div class="ls"><div><span>Students type this when they join.<small>Sample code</small></span><button type="button" data-do="code">Copy code</button></div></div>',
  Students: () => '<h3>Your students</h3>' + ls([['Ali R.', 'NX-10001', '74%'], ['Sara K.', 'NX-10002', '61%'], ['Hamza I.', 'NX-10003', '82%'], ['Zainab A.', 'NX-10004', '57%']].map(([a, b, c]) => `<div><span>${a}<small>${b}</small></span><b>${c}</b></div>`)),
  Papers: () => '<h3>Marked by AI, waiting for you</h3>' + ls(st.p.map(([a, b, c, d], i) => `<div><span>${a}<small>${b}</small></span><b>${c}</b>${d ? '<span class="ok">Reviewed</span>' : `<button type="button" data-do="p${i}">Agree with mark</button>`}</div>`)),
  Notes: () => '<h3>Notes you publish</h3>' + ls(st.n.map(([a, b, c], i) => `<div><span>${a}<small>${b}</small></span><b>${c ? 'Live' : 'Hidden'}</b><button type="button" data-do="n${i}">${c ? 'Hide' : 'Publish'}</button></div>`)),
  Billing: () => '<h3>Your bill</h3>' + kp([['24', 'students counted'], ['Rs 500', 'for each'], ['Rs 12,000', 'this month']]) + '<p>You get one invoice on the 1st. Remove a student and they stop counting from the next month.</p>' };
let tab = 'Overview'; const side = $('#pt'), pw = $('#pw');
const pan = () => { const left = st.p.filter(x => !x[3]).length; $$('button', side).forEach(b => b.remove()); side.insertAdjacentHTML('beforeend', Object.keys(TABS).map(t => `<button type="button" role="tab" aria-selected="${t === tab}" data-t="${t}">${t}${t === 'Papers' && left ? `<small>${left}</small>` : ''}</button>`).join('')); pw.innerHTML = TABS[tab]().replace('<b>3</b><span>papers', `<b>${left}</b><span>papers`); };
side.onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; tab = b.dataset.t; pan(); $(`[data-t="${tab}"]`, side).focus({ preventScroll: true }); };
side.onkeydown = e => { if (!/Arrow/.test(e.key)) return; e.preventDefault(); const K = Object.keys(TABS), d = /Right|Down/.test(e.key) ? 1 : -1; tab = K[(K.indexOf(tab) + d + K.length) % K.length]; pan(); $(`[data-t="${tab}"]`, side).focus({ preventScroll: true }); };
pw.onclick = async e => { const d = e.target.dataset.do; if (!d) return; if (d === 'code') { try { await navigator.clipboard.writeText('PHY7Q2'); e.target.textContent = 'Copied'; } catch (x) { e.target.textContent = 'Select it above'; } setTimeout(() => { if (e.target.isConnected) e.target.textContent = 'Copy code'; }, 1600); return; } if (d[0] === 'p') st.p[+d.slice(1)][3] = 1; else st.n[+d.slice(1)][2] ^= 1; pan(); }; pan();

// ── gallery
const li = L => L.map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('');
const K = ['#07090D', '#F3F4F1'], W = ['#fff', '#07090D'], C = ['#18C8F0', '#07090D'];
const GAL = [
  ['Marking night', 'Tick finds the mark. Rub checks the working.', 'art', 'big', K, IMG + 'check.webp'],
  ['The report', 'Each point is credited or crossed where it was written.', 'student', 'tall', W, `<div class="xl">3 / 4</div>${li([['Kinetic energy', 'Credited'], ['Collisions', 'Credited'], ['Particles expand', 'Not credited'], ['Greater force', 'Credited']])}`],
  ['A week, planned', 'Topics spread over the days that have room.', 'student', '', C, li([['Mon', 'Electricity'], ['Tue', 'Moles'], ['Wed', 'Cells'], ['Thu', 'Electrolysis']])],
  ['Class code', 'How a student joins their teacher.', 'teacher', '', K, '<div class="xl">PHY7Q2</div><div><span>Join with this code</span></div>'],
  ['Building the week', 'Tick pins. Rub drags.', 'art', '', W, IMG + 'plan.webp'],
  ['Class averages', 'Where the whole class drops marks.', 'teacher', 'tall', K, `<div class="bars">${[52, 74, 61, 88, 45, 70].map(h => `<i style="height:${h}%"></i>`).join('')}</div>${li([['Strongest', 'Waves'], ['Needs a lesson', 'Electricity']])}`],
  ['Live from the television', 'Tick teaches, Rub takes notes, the owl has a question.', 'art', 'big', C, IMG + 'class.webp'],
  ['For parents', 'A month at a glance, in the parent portal.', 'parent', '', W, li([['Attendance', '18 of 20'], ['Handed in', '6 of 7'], ['Average', '71%']])],
  ['The staircase', 'One book at a time.', 'art', '', K, IMG + 'parent.webp'],
  ['One invoice', 'What a teacher pays, on one line.', 'teacher', '', C, `<div class="xl">12,000</div>${li([['24 students', 'Rs 500 each']])}`]];
const isImg = x => x.startsWith('/'), body = (g, full) => isImg(g[5]) ? `<img src="${g[5]}" alt="${full ? g[1] : ''}" width="1584" height="1064" loading="lazy">` : `<div class="scr">${g[5]}</div>`;
let show = GAL.map((_, i) => i), cur = 0; const mz = $('#mz'), lb = $('#lb');
const tiles = f => { show = GAL.map((_, i) => i).filter(i => f === 'all' || GAL[i][2] === f); mz.innerHTML = show.map((i, n) => { const g = GAL[i], size = f === 'all' ? g[3] : ['big', 'tall', '', '', ''][n % 5]; return `<button class="tl ${size}" type="button" data-i="${i}" style="--b:${g[4][0]};--f:${g[4][1]}"><span class="cap">${g[0]}</span><span class="zo" aria-hidden="true">${ic('M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5')}</span>${body(g)}</button>`; }).join(''); };
tiles('all'); select($('#gf'), [['all', 'Everything'], ['art', 'Artwork'], ['student', 'For students'], ['teacher', 'For teachers'], ['parent', 'For parents']], 'all', tiles);
const view = () => { const g = GAL[show[cur]]; $('#lv2').innerHTML = body(g, 1); $('#lc').innerHTML = `<b>${g[0]}</b>${g[1]}`; lb.style.setProperty('--b', g[4][0]); lb.style.setProperty('--f', g[4][1]); };
const turn = d => { cur = (cur + d + show.length) % show.length; view(); };
mz.onclick = e => { const t = e.target.closest('.tl'); if (!t) return; cur = show.indexOf(+t.dataset.i); view(); lb.showModal(); };
lb.onclick = e => { const b = e.target.closest('[data-g]'); if (e.target === lb || (b && b.dataset.g === 'x')) return lb.close(); if (b) turn(+b.dataset.g); };
lb.onkeydown = e => { if (e.key === 'ArrowRight') turn(1); if (e.key === 'ArrowLeft') turn(-1); };
let sx = null; lb.onpointerdown = e => sx = e.clientX; lb.onpointerup = e => { if (sx !== null && Math.abs(e.clientX - sx) > 60) turn(e.clientX < sx ? 1 : -1); sx = null; };
if (matchMedia('(hover:hover)').matches && !matchMedia('(prefers-reduced-motion:reduce)').matches) { mz.addEventListener('pointermove', e => { const t = e.target.closest('.tl'); if (!t) return; const r = t.getBoundingClientRect(); t.style.setProperty('--y', ((e.clientX - r.left) / r.width - .5) * 7 + 'deg'); t.style.setProperty('--x', -((e.clientY - r.top) / r.height - .5) * 7 + 'deg'); }); mz.addEventListener('pointerout', e => { const t = e.target.closest('.tl'); if (t && !t.contains(e.relatedTarget)) { t.style.setProperty('--x', '0deg'); t.style.setProperty('--y', '0deg'); } }); }

// ── fees (same numbers as the database plans)
const P = [['free', 'Free', 0, 3, 'Questions up to 10 marks, typed answers, every public note'], ['student', 'Student', 999, 25, 'Any length, handwriting, lectures, members-only notes'], ['pro', 'Pro', 2499, 80, 'Everything in Student, full papers, priority checking']];
let pl = 1, mon = 1; const ns = $('#ns'), nt = $('#nt'), pct = r => r.style.setProperty('--v', (r.value - r.min) / (r.max - r.min) * 100 + '%');
$('#tix').innerHTML = P.map((p, i) => `<button class="tk1" type="button" data-p="${i}"><span><b>${p[1]}</b><small>${p[4]}</small></span><span><span class="p">${p[2] ? rs(p[2]) : 'Rs 0'}</span><small>${p[3]} checks a month</small></span></button>`).join('');
const fees = () => { const p = P[pl], n = +ns.value, free = !p[2], m = free ? 1 : mon; pct(ns); $('#nv').textContent = n; $$('.tk1').forEach((b, i) => b.setAttribute('aria-pressed', i === pl));
  $('#nn').textContent = n > p[3] ? `${p[1]} covers ${p[3]} of these` : free ? 'covered by the Free plan' : `covered by ${p[1]}, about ${rs(Math.round(p[2] / p[3]))} an answer if you use them all`;
  $('#bn').textContent = free ? 'Free, for as long as you like' : `${p[1]}, ${rs(p[2])} a month`; $('#mo').hidden = free; $('#bt').textContent = rs(p[2] * m); const g = $('#bg'); g.href = free ? '/join' : `/join?plan=${p[0]}&months=${m}`; label(g, free ? 'Start free' : `Choose ${p[1]}`); };
select($('#mo'), [[1, '1 month'], [3, '3 months'], [6, '6 months'], [12, '12 months']], 1, v => { mon = v; fees(); });
ns.oninput = () => { const n = +ns.value; pl = n <= 3 ? 0 : n <= 25 ? 1 : 2; fees(); }; $('#tix').onclick = e => { const b = e.target.closest('.tk1'); if (b) { pl = +b.dataset.p; fees(); } };
const cls = () => { const n = +nt.value; pct(nt); $('#tv').textContent = n; $('#tl1').textContent = `${n} ${n === 1 ? 'student' : 'students'} at Rs 500`; $('#tl2').textContent = $('#tt').textContent = rs(n * 500); $('#tl3').textContent = `${(n * 20).toLocaleString('en-PK')} a month, 20 each`; }; nt.oninput = cls;
$('#sg').onclick = e => { const b = e.target.closest('button'); if (!b) return; const t = b === $('#sg').lastElementChild; $('#sg').classList.toggle('t', t); $$('#sg button').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#fs').hidden = t; $('#ft').hidden = !t; };
const Y = '<span class="y">Yes</span>', N = 'No';
$('#ct').innerHTML = `<thead><tr><th></th>${['Free', 'Student', 'Pro', 'Teacher'].map(x => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${[['Price', 'Rs 0', 'Rs 999 a month', 'Rs 2,499 a month', 'Rs 500 a student'], ['AI checks a month', '3', '25', '80', '20 a student'], ['Longest question', '10 marks', 'Any', 'Any', 'Any'], ['Handwriting', N, Y, Y, Y], ['Recorded lectures', N, Y, Y, "The teacher's"], ['Members-only notes', N, Y, Y, "The teacher's"], ['Teacher review', N, N, N, Y]].map(r => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>`;
fees(); cls();

// ── questions
const Q = [
  ['s', 'Who marks my answer?', "AI, told to mark point by point in an examiner's style and to follow the mark scheme when you give one. If you're in a teacher's class, your teacher can review and change any mark."],
  ['s', 'Can I send handwriting?', "Yes, on Student, Pro and class plans. Take a clear photo of each page. If a word can't be read, the report should say so instead of guessing."],
  ['s', 'Which subjects can it mark?', 'O Level and AS & A Level syllabuses, from Mathematics and the sciences to Islamiyat, Pakistan Studies, Business and Law. Search by name or syllabus code when you start.'],
  ['s', 'What if a check fails?', "It doesn't count. If the checker hits an error, that check goes back to you and you can send the answer again."],
  ['s', 'Is the mark the same as my real grade?', "No. It's a careful estimate to practise with, not an official result. Nexlyr isn't affiliated with Cambridge."],
  ['s', 'Do unused checks carry over?', 'No. Your checks start again each calendar month.'],
  ['p', 'How do I pay?', 'Bank transfer, JazzCash, Easypaisa or Raast. Send the slip or the transaction ID when you sign up, and the plan starts once Nexlyr approves it.'],
  ['p', 'Will I be charged again automatically?', 'No. You pay for the months you choose. When they end, your account goes back to the Free plan and your reports stay.'],
  ['p', 'Can I renew before my plan ends?', 'Yes. The new time is added after the days you still have, so nothing is lost.'],
  ['p', 'My slip was rejected. Why?', "You'll see the reason in your portal. It's usually a different amount, an unreadable photo or a payment that hasn't arrived. Send it again or message us."],
  ['t', 'How do I join as a teacher?', 'Apply with your subjects and experience. Nexlyr reviews each application, then sends your login, your class code and your public page.'],
  ['t', 'What does it cost me?', 'A one-time setup fee, agreed with you before anything starts, then Rs 500 a month for each student in your class. Each student gets 20 AI checks.'],
  ['t', "Can other teachers see my class?", 'No. Your students, notes, lectures and marks open only for you and Nexlyr, who runs the platform.'],
  ['t', 'Can someone copy my notes or lectures?', "We make it hard, not impossible. Lectures play inside the portal with the student's ID moving across the screen, and members-only notes need a paid plan or your class. No website can fully block a screenshot."],
  ['t', "What if I disagree with the AI's mark?", 'Change it and add a comment. The student is told, and your correction helps the checker mark that subject more like you.'],
  ['h', 'What can parents see?', 'Attendance, marks, deadlines and teacher comments for each child who shares their code. Written answers and planner tasks stay private to the student.'],
  ['h', 'Is my child told what to write?', 'They write first, then get marked. The model answer comes afterwards, so they can compare it with their own.']];
const CAT = [['', 'Everything'], ['s', 'Students'], ['t', 'Teachers'], ['h', 'Parents'], ['p', 'Payments']]; let cat = '', q = '';
$('#fqt').innerHTML = CAT.map(([k, t]) => `<button type="button" data-c="${k}" aria-pressed="${k === ''}">${t}<span>${Q.filter(x => !k || x[0] === k).length}</span></button>`).join('');
const faq = () => { const L = Q.filter(x => (!cat || x[0] === cat) && (!q || (x[1] + ' ' + x[2]).toLowerCase().includes(q))); $('#qa').innerHTML = L.map((x, i) => `<details ${i === 0 ? 'open' : ''}><summary>${x[1]}<i aria-hidden="true"></i></summary><p>${x[2]}</p></details>`).join('') || '<p style="padding:24px 0">Nothing matches that yet. Ask us on WhatsApp below.</p>'; };
$('#fqt').onclick = e => { const b = e.target.closest('button'); if (!b) return; cat = b.dataset.c; $$('#fqt button').forEach(x => x.setAttribute('aria-pressed', x === b)); faq(); }; $('#fqs').oninput = e => { q = e.target.value.trim().toLowerCase(); faq(); }; faq();
$('#qa').addEventListener('toggle', e => { if (e.target.open) $$('#qa details[open]').forEach(d => { if (d !== e.target) d.open = false; }); }, true);
window.NXH = { select, ic, soon, $, $$ };
}
