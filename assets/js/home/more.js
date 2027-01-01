// Home page: what you get, try a question, sample notes, and the enquiry form.
{
const { select, ic, soon, $, $$ } = window.NXH;
// two crossing ribbons: the dark one links to each core subject's papers, the paper one says what you can do
{ const row = hid => window.NX_CORE.map(([n, k, c]) => `<a href="/past-papers/${NX_SLUGS[c]}"${hid ? ' aria-hidden="true" tabindex="-1"' : ''}><img src="/assets/img/m3/s/${k}.webp" alt="" width="32" height="32" loading="lazy" decoding="async">${n}</a>`).join('');
  const say = ['Past papers', 'Answers marked', 'Mark schemes', 'One-page notes', 'Mistake book', 'Study planner', 'O Level', 'A Level', 'Practice questions'].map(t => `<span>${t}</span>`).join('');
  $('#rib').innerHTML = `<div class="bn pa" aria-hidden="true"><div class="tr">${say.repeat(4)}</div></div><div class="bn ik"><div class="tr">${row(0)}${row(1)}</div></div>`; }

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
  const lay = () => { const C = $$('.sh', fan), N = C.length; C.forEach((c, i) => { let o = ((i - k) % N + N) % N; if (o > N / 2) o -= N; c.style.setProperty('--o', o); c.classList.toggle('far', Math.abs(o) > side); c.classList.toggle('mid', !o); }); };
  // sheets sit side by side, never on top of each other, and only whole lines are shown
  let side = 1, lastW = 0; const fit = () => { if (!fan.firstChild) return; const w = $('.nts2 .wrap'), q = getComputedStyle(w), W = innerWidth >= 1800 ? 1760 : w.clientWidth - parseFloat(q.paddingLeft) - parseFloat(q.paddingRight); side = innerWidth >= 1800 ? 2 : 1; const n = side * 2 + 1; fan.style.setProperty('--sw', Math.floor((W - (n - 1) * 22) / n) + 'px');
    $$('.sh', fan).forEach(c => { const L = [...c.querySelectorAll('li')]; L.forEach(l => (l.hidden = false)); for (let i = L.length - 1; i > 0 && c.scrollHeight > c.clientHeight + 1; i--) L[i].hidden = true; }); };
  const to = (n, quiet) => { const N = SB.length; k = (n + N) % N; lay(); if (!wide.matches) { const c = $$('.sh', fan)[k]; if (c) fan.scrollTo({ left: c.offsetLeft - (fan.clientWidth - c.offsetWidth) / 2, behavior: quiet ? 'auto' : 'smooth' }); } if (live) live(k); };
  const build = () => { const S = window.NX_SHEETS, esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); fan.innerHTML = SB.map((s, i) => { const [t, B] = S[s[0] + s[1]], a = NX_ART.get(s[0], s[1]); return `<a class="sh ${a.tone}" href="/notes/${NX_SLUGS[s[0] + s[1]]}" data-i="${i}"><header><span><small>${s[0]} Level ${s[1]}</small><em>${esc(s[2])}</em></span><img src="${a.s}" alt="" loading="lazy" decoding="async" width="120" height="120"></header><b>${esc(t)}</b><ul>${B[0][1].concat(B[1][1]).slice(0, 4).map(x => `<li>${esc(x).replace(/\([^()]{1,16}\)/g, m => m.replace(/ /g, '\u00a0'))}</li>`).join('')}</ul></a>`; }).join('');
    fan.addEventListener('click', e => { const c = e.target.closest('.sh'); if (c && wide.matches && !c.classList.contains('mid')) { e.preventDefault(); to(+c.dataset.i); } });
    fit(); to(k, 1); document.fonts.ready.then(fit); };
  const pickS = () => select($('#nsb'), NM.map((n, i) => [i, n]), k, v => to(v)); pickS(); live = n => { const b = $('#nsb button span'); if (b) b.textContent = NM[n]; };
  $$('[data-nt]').forEach(b => b.onclick = () => { hold = Date.now() + 15000; to(k + +b.dataset.nt); });
  let hold = 0, inV = false; const nts = $('.nts2'); new IntersectionObserver(e => { inV = e[0].isIntersecting; }, { threshold: .35 }).observe(fan); ['pointerdown', 'touchstart', 'wheel'].forEach(v => fan.addEventListener(v, () => { hold = Date.now() + 15000; }, { passive: true }));
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(function autoN() { if (inV && !document.hidden && Date.now() > hold && fan.firstChild && !nts.matches(':has(:focus-visible)') && !(wide.matches && fan.matches(':hover')) && !nts.querySelector('[aria-expanded=true]')) to(k + 1); }, 3800); addEventListener('resize', () => { if (innerWidth === lastW) return; lastW = innerWidth; fit(); to(k, 1); });
  new IntersectionObserver((e, io) => { if (!e[0].isIntersecting) return; io.disconnect(); const s = document.createElement('script'); s.src = '/assets/js/sheets-data.js?v=1'; s.onload = build; document.head.append(s); }, { rootMargin: '900px 0px' }).observe(fan); }

// details form: saved to the admin panel, then the demo opens
window.NX_LEAD($('#ef'));

// the hero card can be closed. It stays closed for the rest of the day
{ const h = $('.hx .hq'), K = 'nx-hq', d = new Date().toDateString(); let off = 0; try { off = localStorage.getItem(K) === d; } catch (e) {} if (off) h.hidden = true; $('.hq-x', h).onclick = () => { h.classList.add('bye'); setTimeout(() => { h.hidden = true; }, 300); try { localStorage.setItem(K, d); } catch (e) {} }; }
// the hero knows a returning student: papers finished and practice marks live on this device
try { const pp = JSON.parse(localStorage.getItem('nx-papers')) || {}, done = Object.values(pp).reduce((a, x) => a + Object.keys(x).filter(k => k[0] !== 't').length, 0), pr = Object.values(JSON.parse(localStorage.getItem('nx-practice')) || {}).filter(x => x.score != null).length, h = new Date().getHours(), hi = h < 5 ? 'Still up?' : h < 12 ? 'Good morning.' : h < 17 ? 'Good afternoon.' : 'Good evening.', p = $('.hx p');
  if (p && (done || pr)) p.textContent = `${hi} You've finished ${[done && `${done} past paper${done > 1 ? 's' : ''}`, pr && `${pr} practice question${pr > 1 ? 's' : ''}`].filter(Boolean).join(' and ')}. Pick up where you stopped.`; } catch (e) {}
}

// the moving hero comes after the page is ready. Until then its still picture is already in place, so nothing is missing while it loads.
{ const c = navigator.connection; let on = 0; const go = () => { if (on++ || (c && c.saveData) || matchMedia('(prefers-reduced-motion: reduce)').matches || (window.NX_WEAK && NX_WEAK())) return; import('/assets/js/home/hero.js').catch(() => {}); }, soon = () => (window.requestIdleCallback || ((f) => setTimeout(f, 200)))(go, { timeout: 1500 }), ready = () => (document.readyState === 'complete' ? soon() : addEventListener('load', soon)); document.prerendering ? document.addEventListener('prerenderingchange', ready, { once: true }) : ready(); }
