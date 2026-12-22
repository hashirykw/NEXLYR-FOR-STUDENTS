// Home page: what you get, try a question, sample notes, and the enquiry form.
{
const { select, ic, soon, $, $$ } = window.NXH;
const DK = [
  ['Practise.', 'Questions, against the clock.', 'plan', [['Past papers with a timer', '/past-papers', 'M12 8v5l3 2|M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM9 2h6'], ['Quick practice questions', '/practice', 'M4 20l4-1L20 7l-3-3L5 16z|M14 7l3 3'], ['Notes by syllabus code', '/notes', 'M5 3h10l4 4v14H5z|M8 12h8M8 16h6'], ['Recorded lectures', '/portal#lectures', 'M3 5h18v14H3z|M10 9l5 3-5 3z']]],
  ['Get it marked.', 'Every lost mark comes with a reason.', 'class', [['Answer checker', '/check', 'M4 13l5 6L20 5'], ['Watch a paper get checked', '/example', 'M6 3h12v18H6z|M9 9l2 2 4-4M9 16h6'], ['Your reports', '/portal#checks', 'M4 20V10M10 20V4M16 20v-8M22 20H2'], ["Your teacher's corrections", '/for-teachers', 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z|M4 21c0-5 4-6 8-6s8 1 8 6']]],
  ['Stay on track.', 'The plan bends. You keep going.', 'parent', [['Study planner', '/portal#planner', 'M4 6h16v14H4z|M4 10h16M8 3v4M16 3v4'], ['Assignments', '/portal#work', 'M9 4h6v3H9z|M7 5H5v16h14V5h-2M9 12h6M9 16h4'], ['Live classes', '/portal#live', 'M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z|M7 17a7 7 0 0 1 0-10M17 7a7 7 0 0 1 0 10'], ['A page for parents', '/for-parents', 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6z|M17 13a2 2 0 1 0 0-4 2 2 0 0 0 0 4z|M2 20c0-4 3-6 6-6s6 2 6 6M15 16c4-1 7 1 7 4']]]];
$('#og').innerHTML = DK.map(([t, d, a, L]) => `<article><h3>${t}</h3><p>${d}</p>${L.map(([n, h, i]) => `<a href="${h}">${ic(i)}<span>${n}</span>${ic('M4 12h16m-7-7 7 7-7 7')}</a>`).join('')}<div class="im"><img src="/assets/img/home/${a}.webp" srcset="/assets/img/home/${a}-800.webp 800w, /assets/img/home/${a}.webp 1584w" sizes="(max-width:900px) 92vw, 50vw" alt="" width="1584" height="1064" loading="lazy"></div></article>`).join('');

// try a question: the draft format is the one the checker already restores
const Q = window.NX_PRACTICE, KEY = 'nx-practice'; let q = Q[0], saved = {}; try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
const ta = $('#ta'), put = id => { q = Q.find(x => x[0] === id); $('#tqq').textContent = q[5]; ta.value = (saved[id] || {}).answer || ''; $('#te').textContent = ''; };
const TRY = Q.filter(x => ['phy-lift', 'chem-salt', 'bio-villus', 'math-sale', 'eco-demand', 'acc-machine', 'aphy-cliff', 'achem-ie'].includes(x[0]));
select($('#tsb'), TRY.map(x => [x[0], `${x[1] === 'A' ? 'A Level' : 'O Level'} ${x[3]}, ${x[6]} marks`]), q[0], put); put(q[0]);
ta.oninput = () => { (saved[q[0]] = saved[q[0]] || {}).answer = ta.value; $('#te').textContent = ''; try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {} };
$('#tf').onsubmit = async e => { e.preventDefault(); if (ta.value.trim().length < 2) { $('#te').textContent = 'Write something first, even one line.'; return ta.focus(); }
  try { sessionStorage.setItem('nx-check-draft', JSON.stringify({ level: q[1], subject: '', code: q[2], paper: 'Other / not sure', question_label: '', max_marks: q[6], question: q[5], mark_scheme: q[7].map(([m, t]) => `${t} [${m}]`).join('\n'), answer: ta.value })); } catch (x) {} location.href = '/check'; };

// one page of notes for every subject: the text only loads when the section is close
{ const fan = $('#fan'), SB = window.NX_SUBJECTS, NM = SB.map(s => `${s[2]}, ${s[0]} Level`); let k = SB.findIndex(s => s[1] === '4024'), live = null; const wide = matchMedia('(min-width:901px)');
  const lay = () => { const C = $$('.sh', fan), N = C.length; C.forEach((c, i) => { let o = ((i - k) % N + N) % N; if (o > N / 2) o -= N; c.style.setProperty('--o', o); c.classList.toggle('far', Math.abs(o) > 2); c.classList.toggle('mid', !o); }); };
  const to = (n, quiet) => { const N = SB.length; k = (n + N) % N; lay(); if (!wide.matches) { const c = $$('.sh', fan)[k]; if (c) fan.scrollTo({ left: c.offsetLeft - (fan.clientWidth - c.offsetWidth) / 2, behavior: quiet ? 'auto' : 'smooth' }); } if (live) live(k); };
  const build = () => { const S = window.NX_SHEETS, esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); fan.innerHTML = SB.map((s, i) => { const [t, B] = S[s[0] + s[1]], a = NX_ART.get(s[0], s[1]); return `<a class="sh ${a.tone}" href="/notes/${NX_SLUGS[s[0] + s[1]]}" data-i="${i}"><header><span><small>${s[0]} Level ${s[1]}</small><em>${esc(s[2])}</em></span><img src="${a.s}" alt="" loading="lazy" decoding="async" width="120" height="120"></header><b>${esc(t)}</b><ul>${B[0][1].concat(B[1][1]).slice(0, 4).map(x => `<li>${esc(x)}</li>`).join('')}</ul></a>`; }).join('');
    fan.addEventListener('click', e => { const c = e.target.closest('.sh'); if (c && wide.matches && !c.classList.contains('mid')) { e.preventDefault(); to(+c.dataset.i); } });
    to(k, 1); };
  const pickS = () => select($('#nsb'), NM.map((n, i) => [i, n]), k, v => to(v)); pickS(); live = n => { const b = $('#nsb button span'); if (b) b.textContent = NM[n]; };
  $$('[data-nt]').forEach(b => b.onclick = () => to(k + +b.dataset.nt)); addEventListener('resize', () => to(k, 1));
  new IntersectionObserver((e, io) => { if (!e[0].isIntersecting) return; io.disconnect(); const s = document.createElement('script'); s.src = '/assets/js/sheets-data.js?v=1'; s.onload = build; document.head.append(s); }, { rootMargin: '900px 0px' }).observe(fan); }

// details form: saved to the admin panel, then the demo opens
window.NX_LEAD($('#ef'));

// the hero knows a returning student: papers finished and practice marks live on this device
try { const pp = JSON.parse(localStorage.getItem('nx-papers')) || {}, done = Object.values(pp).reduce((a, x) => a + Object.keys(x).filter(k => k[0] !== 't').length, 0), pr = Object.values(JSON.parse(localStorage.getItem('nx-practice')) || {}).filter(x => x.score != null).length, h = new Date().getHours(), hi = h < 5 ? 'Still up?' : h < 12 ? 'Good morning.' : h < 17 ? 'Good afternoon.' : 'Good evening.', p = $('.hx p');
  if (p && (done || pr)) p.textContent = `${hi} You've finished ${[done && `${done} past paper${done > 1 ? 's' : ''}`, pr && `${pr} practice question${pr > 1 ? 's' : ''}`].filter(Boolean).join(' and ')}. Pick up where you stopped.`; } catch (e) {}
}
