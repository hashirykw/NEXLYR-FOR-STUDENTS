// Home page: what you get, try a question, sample notes, and the enquiry form.
{
const { select, ic, soon, $, $$ } = window.NXH;
const OF = [
  ['Answer checker', 'Marks, margin notes and a model answer for any question.', '/check', 'M4 13l5 6L20 5'],
  ['Practice questions', 'Short questions with a timer and a mark scheme.', '/practice', 'M4 20l4-1L20 7l-3-3L5 16z|M14 7l3 3'],
  ['Sample paper', 'See a full test marked line by line.', '/example', 'M6 3h12v18H6z|M9 9l2 2 4-4M9 16h6'],
  ['Notes library', 'By level, subject and syllabus code.', '/notes', 'M5 3h10l4 4v14H5z|M8 12h8M8 16h6'],
  ['Recorded lectures', "Your teacher's lessons, played inside your portal.", '/portal', 'M3 5h18v14H3z|M10 9l5 3-5 3z'],
  ['Teacher panel', 'Students, papers, notes and billing in one place.', '#for-teachers', 'M3 5h18v12H3z|M8 21h8M12 17v4'],
  ['Study planner ' + soon, 'Miss a day and your week rearranges itself.', '#planner', 'M4 6h16v14H4z|M4 10h16M8 3v4M16 3v4'],
  ['Live classes ' + soon, 'Join from your portal, with the board and the chat.', '#for-teachers', 'M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z|M7 17a7 7 0 0 1 0-10M17 7a7 7 0 0 1 0 10|M4 20a11 11 0 0 1 0-16M20 4a11 11 0 0 1 0 16'],
  ['Parent portal ' + soon, "Marks, attendance and teachers' comments, without the nagging.", '#ask', 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6z|M17 13a2 2 0 1 0 0-4 2 2 0 0 0 0 4z|M2 20c0-4 3-6 6-6s6 2 6 6M15 16c4-1 7 1 7 4']];
$('#og').innerHTML = OF.map(([t, d, h, i]) => `<a class="of" href="${h}">${ic(i)}<b>${t}</b><span>${d}</span></a>`).join('');
$('#og').addEventListener('pointerover', e => { const a = e.target.closest('.of'); if (!a || a.contains(e.relatedTarget)) return; const r = a.getBoundingClientRect(); a.style.setProperty('--mx', e.clientX - r.left + 'px'); a.style.setProperty('--my', e.clientY - r.top + 'px'); });

// try a question: the draft format is the one the checker already restores
const Q = window.NX_PRACTICE, KEY = 'nx-practice'; let q = Q[0], saved = {}; try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
const ta = $('#ta'), put = id => { q = Q.find(x => x[0] === id); $('#tqq').textContent = q[5]; ta.value = (saved[id] || {}).answer || ''; $('#te').textContent = ''; };
const TRY = Q.filter(x => ['phy-lift', 'chem-salt', 'bio-villus', 'math-sale', 'eco-demand', 'acc-machine', 'aphy-cliff', 'achem-ie'].includes(x[0]));
select($('#tsb'), TRY.map(x => [x[0], `${x[1] === 'A' ? 'A Level' : 'O Level'} ${x[3]}, ${x[6]} marks`]), q[0], put); put(q[0]);
ta.oninput = () => { (saved[q[0]] = saved[q[0]] || {}).answer = ta.value; $('#te').textContent = ''; try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {} };
$('#tf').onsubmit = async e => { e.preventDefault(); if (ta.value.trim().length < 2) { $('#te').textContent = 'Write something first, even one line.'; return ta.focus(); }
  try { sessionStorage.setItem('nx-check-draft', JSON.stringify({ level: q[1], subject: '', code: q[2], paper: 'Other / not sure', question_label: '', max_marks: q[6], question: q[5], mark_scheme: q[7].map(([m, t]) => `${t} [${m}]`).join('\n'), answer: ta.value })); } catch (x) {} location.href = '/check'; };

// sample notes
$('#fan').innerHTML = [['Forces and motion', 'O Level Physics 5054', '14 pages'], ['Directed writing', 'O Level English 1123', '6 pages'], ['Business objectives', 'O Level Business 7115', '11 pages'], ['Kinematics methods', 'A Level Physics 9702', '8 pages'], ['Circuits', 'O Level Physics 5054', '9 pages']].map(([t, s, p], i) => `<a class="sh" href="/notes" style="--n:${i}"><small>Sample</small><b>${t}</b><p>${s}<br>${p}</p></a>`).join('');

// enquiry: builds a WhatsApp message, sends nothing by itself
let who = 'student', lvl = 'O Level', top = 'Joining as a student'; const TOP = ['Joining as a student', 'Fees and payment', 'Bringing my class', "My child's progress", 'Something else'];
const lv2 = () => select($('#el'), ['O Level', 'AS Level', 'A Level', 'IGCSE'].map(x => [x, x]), lvl, v => lvl = v), tp = () => select($('#et'), TOP.map(x => [x, x]), top, v => top = v); lv2(); tp();
$$('#ew button').forEach((b, i) => b.onclick = () => { who = b.textContent.toLowerCase(); $('#ew').style.setProperty('--k', i); $$('#ew button').forEach(x => x.setAttribute('aria-pressed', x === b)); top = [TOP[0], TOP[3], TOP[2]][i]; tp(); });
$('#en').oninput = () => $('#ee').textContent = '';
$('#ef').onsubmit = e => { e.preventDefault(); const n = $('#en').value.trim(), m = $('#em').value.trim(); if (!n) { $('#ee').textContent = 'Add your name so we know who to reply to.'; return $('#en').focus(); }
  open('https://wa.me/923053687680?text=' + encodeURIComponent(`Hi Nexlyr, I'm ${n}, a ${who}.\nLevel: ${lvl}\nAbout: ${top}${m ? '\n' + m : ''}`), '_blank', 'noopener'); };
}
