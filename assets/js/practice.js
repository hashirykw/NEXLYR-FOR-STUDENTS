// Practice: choose a question, time it, tick off the mark scheme, or hand it to the checker.
(async function () {
  const { api, $, $$, esc, qs } = window.NX, Q = window.NX_PRACTICE.map(([id, level, code, name, topic, q, max, pts]) => ({ id, level, code, name, topic, q, max, pts }));
  const KEY = "nx-practice", list = $("#pql"), desk = $("#desk"), sel = $("#pqs"); let saved = {}; try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {} }, plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  let at = Q.find((x) => x.id === qs("q")) || Q[0], shown = [], timer = 0, left = 0;
  const lv = () => $("input[name=lv]:checked").value;
  const subjects = () => { const L = [...new Map(Q.filter((x) => !lv() || x.level === lv()).map((x) => [x.level + "-" + x.code, x])).entries()]; sel.innerHTML = '<option value="">Every subject</option>' + L.map(([k, x]) => `<option value="${k}">${esc(x.name)} ${x.code}</option>`).join(""); };
  const rows = () => { shown = Q.filter((x) => (!lv() || x.level === lv()) && (!sel.value || sel.value === x.level + "-" + x.code)); $("#pqc").textContent = plural(shown.length, "question");
    list.innerHTML = shown.map((x) => { const s = saved[x.id] || {}; return `<li><button type="button" data-q="${x.id}" ${x === at ? 'aria-current="true"' : ""}><span><b>${esc(x.topic)}</b><small>${x.level === "A" ? "A Level" : "O Level"} ${esc(x.name)} ${x.code}</small></span><i>${s.score != null ? `${s.score}/${x.max}` : x.max}<small>${s.score != null ? "your mark" : "marks"}</small></i></button></li>`; }).join(""); };
  const clock = () => { const b = $(".clk"); if (!b) return; const a = Math.abs(left); b.firstChild.textContent = (left < 0 ? "+" : "") + Math.floor(a / 60) + ":" + String(a % 60).padStart(2, "0"); b.classList.toggle("run", !!timer && left >= 0); b.classList.toggle("late", left < 0); b.lastChild.textContent = timer ? "Pause" : "Start"; b.setAttribute("aria-label", (timer ? "Pause" : "Start") + " the timer"); };
  const stop = () => { clearInterval(timer); timer = 0; };
  function open(x, focus) {
    stop(); at = x; left = x.max * 90; const s = saved[x.id] || (saved[x.id] = {});
    desk.innerHTML = `<header><p><b>${esc(x.topic)}</b>${x.level === "A" ? "A Level" : "O Level"} ${esc(x.name)} ${x.code}</p><button class="clk" type="button"><em style="font-style:normal"></em><span></span></button></header>
      <div class="in"><p class="qq">${esc(x.q)}</p><div><label class="sr" for="pa">Your answer</label><textarea id="pa" placeholder="Write it as you would in the exam."></textarea></div>
      <div class="row"><button class="btn btn-primary" type="button" id="send">Send to the examiner</button><button class="btn" type="button" id="own" aria-expanded="false">Mark it myself</button></div>
      <div class="sm" id="sm" hidden><p><span>Tick each point your answer makes.</span><output id="sc"></output></p>${x.pts.map(([m, t], i) => `<label class="pt"><input type="checkbox" data-i="${i}" ${(s.ticks || []).includes(i) ? "checked" : ""}><i><svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M4 13l5 6L20 5"/></svg></i><span>${esc(t)}</span><b>${plural(m, "mark")}</b></label>`).join("")}</div></div>`;
    const ta = $("#pa"); ta.value = s.answer || ""; let started = false;
    const go = () => { timer = setInterval(() => { left--; clock(); }, 1000); clock(); };
    ta.oninput = () => { s.answer = ta.value; keep(); if (!started && !timer) { started = true; go(); } };
    $(".clk").onclick = () => { started = true; if (timer) { stop(); clock(); } else go(); };
    const total = () => { const t = $$(".pt input:checked", desk).map((c) => +c.dataset.i); $("#sc").textContent = `${t.reduce((a, i) => a + x.pts[i][0], 0)} / ${x.max}`; return t; };
    $("#own").onclick = () => { const m = $("#sm"), o = m.hidden; m.hidden = !o; $("#own").textContent = o ? "Hide the mark scheme" : "Mark it myself"; $("#own").setAttribute("aria-expanded", o); if (o) { stop(); clock(); total(); } };
    $("#sm").onchange = () => { s.ticks = total(); s.score = s.ticks.reduce((a, i) => a + x.pts[i][0], 0); keep(); rows(); };
    $("#send").onclick = async () => { let id = ""; try { const f = (await api.subjects()).find((u) => u.level === x.level && u.code === x.code); id = f ? String(f.id) : ""; } catch (e) {}
      try { sessionStorage.setItem("nx-check-draft", JSON.stringify({ level: x.level, code: x.code, subject: id, paper: "Other / not sure", question_label: "", max_marks: x.max, question: x.q, mark_scheme: x.pts.map(([m, t]) => `${t} [${m}]`).join("\n"), answer: ta.value })); } catch (e) {} location.href = "/check"; };
    clock(); rows(); if (focus) { if (innerWidth <= 900) desk.scrollIntoView({ behavior: "smooth", block: "start" }); else ta.focus({ preventScroll: true }); }
  }
  list.onclick = (e) => { const b = e.target.closest("[data-q]"); if (b) open(Q.find((x) => x.id === b.dataset.q), true); };
  $$("input[name=lv]").forEach((r) => (r.onchange = () => { subjects(); sel.value = ""; rows(); if (shown.length && !shown.includes(at)) open(shown[0]); }));
  sel.addEventListener("change", () => { rows(); if (shown.length && !shown.includes(at)) open(shown[0]); });
  $("#any").onclick = () => { const L = shown.filter((x) => x !== at); open((L.length ? L : Q.filter((x) => x !== at))[Math.floor(Math.random() * (L.length || Q.length - 1))], true); };
  subjects(); open(at);
})();
