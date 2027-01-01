/* Paper checker page. */
(async function () {
  const { api, $, $$, esc, btn, toast, openModal, closeModal, dropZone, user, qs } = window.NX;
  const form = $("#checkForm"), subjectSel = $("#subject"), paperSel = $("#paper");
  const DRAFT = "nx-check-draft";
  let subjects = [], account = null;

  const qDrop = dropZone($("#qPhotoBox .drop"), { thumbs: $("#qThumbs"), accept: /^(image\/|application\/pdf$)/i });
  const aDrop = dropZone($("#ansPhoto .drop"), { thumbs: $("#aThumbs"), accept: /^(image\/|application\/pdf$)/i, onChange: () => clearInvalid($("#ansErr").closest(".field")) });

  // ───────── subjects ─────────
  const level = () => form.level.value;
  function fillSubjects(keep) {
    const list = subjects.filter((s) => s.level === level());
    subjectSel.innerHTML = `<option value="">Choose a subject</option>` + list.map((s) => `<option value="${s.id}">${esc(s.name)} · ${esc(s.code)}</option>`).join("");
    if (keep && list.some((s) => s.id === +keep)) subjectSel.value = keep;
    fillPapers();
  }
  function fillPapers(keep) {
    const s = subjects.find((x) => x.id === +subjectSel.value);
    paperSel.innerHTML = s ? s.papers.map((p) => `<option>${esc(p)}</option>`).join("") + `<option>Other / not sure</option>` : `<option value="">Choose a subject first</option>`;
    if (keep) paperSel.value = keep;
    paintTasks();
  }
  $$("input[name=level]").forEach((r) => r.addEventListener("change", () => fillSubjects()));
  subjectSel.addEventListener("change", () => { fillPapers(); clearInvalid(subjectSel.closest(".field")); });

  // ───────── English and Islamiyat are marked by question type ─────────
  const TASK = { O1123: [["composition", "Composition", 25, "Content 10, style 15"], ["directed", "Directed writing", 25, "Reading 10, writing 15"], ["summary", "Summary", 20, "Content 10, writing 10"], ["short", "Short answers", "", "One mark a point"]],
    O2058: [["part_a", "Part (a)", 10, "Knowledge, 4 levels"], ["part_b", "Part (b)", 4, "Understanding"], ["whole", "Whole question", 14, "(a) 10 and (b) 4"], ["q1", "Question 1", 8, "Passages or Hadiths"]] };
  let task = "";
  function paintTasks() {
    const s = subjects.find((x) => x.id === +subjectSel.value), L = s && TASK[s.level + s.code]; $("#taskBox").hidden = !L; if (!L || !L.some((t) => t[0] === task)) task = "";
    $("#tasks").innerHTML = (L || []).map(([k, n, m, d]) => `<button type="button" data-t="${k}" data-m="${m}" aria-pressed="${k === task}"><b>${n}</b><small>${m ? m + " marks. " : ""}${d}</small></button>`).join("");
  }
  $("#tasks").onclick = (e) => { const b = e.target.closest("[data-t]"); if (!b) return; task = b.dataset.t; if (b.dataset.m) { form.max_marks.value = b.dataset.m; clearInvalid(form.max_marks.closest(".field")); } paintTasks(); script(); saveDraft(); };

  // ───────── answer mode ─────────
  const showMode = () => { const photo = form.ansMode.value === "photo"; $("#ansType").hidden = photo; $("#ansPhoto").hidden = !photo; };
  $$("input[name=ansMode]").forEach((r) => r.addEventListener("change", showMode));
  const wc = () => { $("#wc").textContent = (form.answer.value.trim().match(/\S+/g) || []).length; };

  // ───────── draft (kept while the student signs in or refreshes) ─────────
  function saveDraft() {
    try { sessionStorage.setItem(DRAFT, JSON.stringify({ level: level(), subject: subjectSel.value, paper: paperSel.value, question_label: form.question_label.value,
      max_marks: form.max_marks.value, question: form.question.value, mark_scheme: form.mark_scheme.value, answer: form.answer.value })); } catch (e) {}
  }
  let t; form.addEventListener("input", (e) => { clearTimeout(t); t = setTimeout(saveDraft, 300); if (e.target === form.answer) wc(); clearInvalid(e.target.closest(".field")); });

  try { subjects = await api.subjects(); } catch (e) { toast("Subjects could not load. Refresh to try again."); }
  let d = null; try { d = JSON.parse(sessionStorage.getItem(DRAFT)); } catch (e) {}
  if (d && d.code && !d.subject) { const s = subjects.find((x) => x.level === d.level && x.code === d.code); if (s) d.subject = String(s.id); }
  const pre = qs("subject");                     // e.g. O-5054 from the home page index
  if (pre) { const [lv, code] = pre.split("-"); const s = subjects.find((x) => x.level === lv && x.code === code); if (s) d = { ...(d || {}), level: lv, subject: String(s.id), paper: "" }; }
  if (d) {
    form.querySelector(`input[name=level][value="${d.level || "O"}"]`).checked = true;
    fillSubjects(d.subject); if (d.paper) fillPapers(d.paper);
    ["question_label", "max_marks", "question", "mark_scheme", "answer"].forEach((k) => { if (d[k]) form[k].value = d[k]; });
    if (d.mark_scheme) form.querySelector("details.scheme").open = true;
  } else fillSubjects();
  wc(); showMode();

  // ───────── the script on the right writes itself as you type ─────────
  const put = (id, v, ghost) => { const n = $(id); n.textContent = v || ghost; n.classList.toggle("gh", !v); }; let was = "";
  function script() {
    const s = subjects.find((x) => x.id === +subjectSel.value), m = +form.max_marks.value, photo = form.ansMode.value === "photo", pages = aDrop.files().length, A = photo ? (pages ? `${pages} file${pages > 1 ? "s" : ""} ready to read.` : "") : form.answer.value.trim();
    put("#sSub", s && `${s.name} ${s.code}`, "Your subject"); put("#sPap", [s && paperSel.value, form.question_label.value.trim() && "Question " + form.question_label.value.trim()].filter(Boolean).join(", "), "Paper and question"); $("#sMax").textContent = "/ " + (m >= 1 && m <= 300 ? m : "?");
    put("#sQ", form.question.value.trim() || (qDrop.files().length ? `${qDrop.files().length} ${qDrop.files().length > 1 ? "files" : "file"} of the question attached.` : ""), "The question you type appears here, the way it will reach the examiner."); put("#sA", A, "And your answer goes here, line by line."); const sa = $("#sA"); sa.scrollTop = sa.scrollHeight;
    const ok = { s: !!s, m: m >= 1 && m <= 300, q: !!(form.question.value.trim() || qDrop.files().length), a: A.length > 1 }, k = Object.values(ok).filter(Boolean).length; $$(".rdy li").forEach((l) => l.classList.toggle("on", ok[l.dataset.r])); const say = k === 4 ? "Ready to mark." : ""; if (say !== was) { was = say; $("#sSay").textContent = say; }
    $$("[data-mk]").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.mk === m)); $("#go").classList.toggle("hot", k === 4);
  }
  const grow = (a) => { a.style.height = "auto"; a.style.height = Math.min(innerHeight * 0.7, a.scrollHeight + 4) + "px"; }, areas = $$("textarea", form); form.addEventListener("input", (e) => { if (e.target.tagName === "TEXTAREA") grow(e.target); }); areas.forEach((a) => a.value && grow(a));
  form.addEventListener("input", script); form.addEventListener("change", () => setTimeout(script, 60));
  $(".mk").onclick = (e) => { const b = e.target.closest("[data-mk]"); if (!b) return; form.max_marks.value = b.dataset.mk; clearInvalid(form.max_marks.closest(".field")); window.NX_SOUND && NX_SOUND("tick"); script(); saveDraft(); };
  script();
  // ───────── plan & quota ─────────
  async function paintQuota() {
    account = await api.account().catch(() => null);
    const q = $("#quotaText"), bar = $("#quotaBar"), up = $("#quotaUp");
    if (!account) { q.textContent = api.live ? "Sign in to use your free papers" : "Preview mode: papers are not counted"; bar.style.width = "0"; up.hidden = !api.live; return; }
    const p = account.plan, left = Math.max(0, p.checks_limit - account.checks_used);
    q.innerHTML = `<b>${left}</b> of ${p.checks_limit} papers left${p.whole_period ? "" : p.id === "free" ? " this month" : " in this 30 days"}, ${esc(p.name)}${p.whole_period ? "" : " plan"}`;
    bar.style.width = (left / Math.max(1, p.checks_limit)) * 100 + "%";
    up.hidden = p.id === "pro" || left > 3;
  }
  paintQuota();

  // ───────── validation ─────────
  function invalid(field) { field.classList.add("invalid"); return false; }
  function clearInvalid(field) { field && field.classList.remove("invalid"); }
  function validate() {
    let ok = true, first = null;
    const bad = (f) => { ok = invalid(f); first = first || f; };
    if (!subjectSel.value) bad(subjectSel.closest(".field"));
    const m = +form.max_marks.value; if (!(m >= 1 && m <= 300)) bad(form.max_marks.closest(".field"));
    if (!form.question.value.trim() && !qDrop.files().length) bad(form.question.closest(".field"));
    const photo = form.ansMode.value === "photo";
    if (photo ? !aDrop.files().length : form.answer.value.trim().length < 2) bad($("#ansErr").closest(".field"));
    if (first) first.scrollIntoView({ behavior: "smooth", block: "center" });
    return ok;
  }

  // ───────── marking depth ─────────
  const dep = $("#depth"), Z = (d) => (d <= 40 ? "q" : d <= 70 ? "b" : "d"), LV = { q: ["Quick", "Fastest. Easier on borderline points."], b: ["Balanced", "Decides borderline points the way an examiner would."], d: ["Deep", "Strict, with the most detail."] };
  let mk = { on: false }, noDeep = false;
  function depth() {
    const v = +dep.value, z = Z(v); $("#dpt").dataset.z = z; dep.style.setProperty("--v", ((v - 1) / 99) * 100 + "%"); $("#dpN").textContent = v + "%"; $("#dpT").textContent = LV[z][0];
    $("#dpD").textContent = LV[z][1] + (mk.on && z !== "q" ? " Usually back in 15 minutes." : ""); dep.setAttribute("aria-valuetext", `${v}%, ${LV[z][0]}`);
    $$(".dpt-b button").forEach((b) => b.setAttribute("aria-pressed", Z(+b.dataset.d) === z));
    const h = $("#dpH"), left = Math.max(0, (mk.deep_limit || 0) - (mk.deep_used || 0)); noDeep = z !== "q" && !!account && api.live && !mk.deep_open; h.hidden = z === "q" || !account || !api.live;
    h.innerHTML = noDeep ? (mk.deep_limit ? `You've used your Balanced and Deep papers for now. Quick still works.` : `Balanced and Deep are on the Student and Pro plans. <a class="link" href="/plans">See the plans</a>`) : `${left} Balanced or Deep paper${left === 1 ? "" : "s"} left this month.`;
  }
  dep.addEventListener("input", depth); $(".dpt-b").onclick = (e) => { const b = e.target.closest("[data-d]"); if (b) { dep.value = b.dataset.d; window.NX_SOUND && NX_SOUND("tick"); depth(); } };
  async function limits() { mk = (await api.marking()) || { on: false }; depth(); }
  depth();

  // ───────── how many papers an upload counts as ─────────
  async function pagesOf(files) { let n = 0; for (const f of files) { if (f.type !== "application/pdf") { n++; continue; } let k = 0; try { k = ((await f.text()).match(/\/Type\s*\/Page(?![a-zA-Z])/g) || []).length; } catch (e) {} n += k || Math.max(1, Math.min(20, Math.ceil(f.size / 3e5))); } return n; }
  const unitsOf = (pages, text) => Math.min(20, Math.max(1, Math.ceil(pages / 6), Math.ceil(text.length / 15000)));
  async function counts() { const photo = form.ansMode.value === "photo", n = photo ? unitsOf(await pagesOf(aDrop.files()), "") : unitsOf(0, form.answer.value); $("#goH").textContent = n > 1 ? `This is a long one, so it counts as ${n} papers.` : "You can send the next one straight away."; }
  form.addEventListener("input", () => { clearTimeout(counts.t); counts.t = setTimeout(counts, 400); }); form.addEventListener("change", () => setTimeout(counts, 80));

  // ───────── what went wrong ─────────
  const plans = '<div class="row"><a class="btn btn-primary btn-sm" href="/plans">See the plans</a></div>';
  const REASON = {
    confirm_email: () => '<div id="cfmC"></div>',
    soon: () => `Sending opens very soon. Your answer stays saved on this device. Until then, sit a <a class="link" href="/past-papers">past paper</a> and mark it with its own mark scheme.`,
    quota: (r) => r.needs > 1 && r.used < r.limit ? `This one counts as ${r.needs} papers, and you have ${r.limit - r.used} left. ${plans}` : `You've used all ${r.limit} papers on your plan: ${esc(r.plan)}. ${plans}`,
    deep: (r) => r.limit ? `You've used your Balanced and Deep papers for now. Move the bar to Quick to send this one.` : `Balanced and Deep are on the Student and Pro plans. Move the bar to Quick to send this one free. ${plans}`,
    pages: (r) => `A paper can be up to ${r.limit} pages on ${esc(r.plan)}. Send fewer pages, or pick a bigger plan. ${plans}`,
    photos: () => `Handwritten answers are on the Student and Pro plans. Type your answer instead, or pick a plan. ${plans}`,
    paused: (r) => esc(r.message || "Paper checking is paused for a short while. Try again soon."),
    suspended: () => "Your account is paused. Message us on WhatsApp to sort it out.",
    slow_down: () => "That was quick. Wait a minute, then send the next one.",
    upload: () => "The pages didn't upload. Check your connection and try again.",
    network: () => window.NX.away("Your answer is saved here. "),
    question: () => "Add the question so Y-Star knows what you were answering.",
    answer: () => "Add your answer first."
  };

  // ───────── sending ─────────
  async function submit() {
    if (!validate()) return;
    if (api.live && !(await user())) { openModal("signinModal"); return; }
    const go = $("#go"), er = $("#resErr"), photo = form.ansMode.value === "photo"; btn(go, "loading"); er.hidden = true;
    const files = photo ? aDrop.files() : [], pages = await pagesOf(files);
    const payload = { subject_id: +subjectSel.value, paper: paperSel.value, question_label: form.question_label.value.trim(), max_marks: +form.max_marks.value, depth: +dep.value, pages,
      question: form.question.value.trim(), mark_scheme: form.mark_scheme.value.trim(), task, answer: photo ? "" : form.answer.value };
    let r; try { r = await api.sendPaper(payload, { answer: files, question: qDrop.files() }); } catch (e) { r = { ok: false, reason: "network" }; }
    if (!r || !r.ok) {
      btn(go, "error", 1600); er.innerHTML = `<b>Not sent yet.</b><div>${(REASON[r && r.reason] || (() => "Something went wrong. Your answer is saved, so try again."))(r || {})}</div>`; er.hidden = false;
      const cb = $("#cfmC"); if (cb) { const a = await api.account().catch(() => null); window.NX_CONFIRM(cb, { email: a && a.email }); }
      er.scrollIntoView({ behavior: "smooth", block: "center" }); return;
    }
    btn(go, "success", 1400); if ("on" in r) mk.on = r.on;
    // ready for the next one: the subject stays, the rest clears
    form.answer.value = ""; form.question.value = ""; form.mark_scheme.value = ""; form.question_label.value = ""; aDrop.clear(); qDrop.clear(); wc(); saveDraft(); script(); counts();
    toast("Sent. Add the next one whenever you're ready."); if (mk.on) api.nudge(r.id).then(refresh); paintQuota().then(limits); await refresh();
    if (innerWidth < 980) $("#qu").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  form.addEventListener("submit", (e) => { e.preventDefault(); submit(); });

  // ───────── your papers, live ─────────
  // The steps come from the paper's real status. Between two steps the bar moves with the time, and never reaches the end by itself.
  const STEP = ["Received", "Being read", "Being marked", "Ready"], AT = { queued: 0, received: 0, marking: 1, checking: 2, done: 3 }, busy = (c) => c.status in AT && c.status !== "done";
  let list = [], seen = null, poll = 0;
  const mins = (c) => Math.max(0, (Date.now() - new Date(c.created_at)) / 60000), clock = (d) => d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  function line(c) {
    if (c.status === "done") return "";
    if (c.status === "failed") return "This one came back unmarked. It wasn't counted, so please send it again.";
    if (!mk.on) return "It's with us. You'll be told here and in your portal when it's marked.";
    if ((c.depth || 40) <= 40) return mins(c) < 3 ? "Quick papers are first in line." : "Taking a little longer than usual. It's still being marked.";
    const m = mins(c); return m < 15 ? `Usually back in 15 minutes, around ${clock(new Date(+new Date(c.created_at) + 9e5))}.` : `Taking a little longer. Expect it by ${clock(new Date(+new Date(c.created_at) + 18e5))}. If it can't be marked, it comes back uncounted.`;
  }
  const fill = (c) => { const s = AT[c.status] || 0; if (s === 3) return 100; if (!mk.on) return 8; const T = (c.depth || 40) <= 40 ? 1 : 12, base = [6, 34, 67][s]; return Math.min([30, 63, 95][s], base + (1 - Math.exp(-mins(c) / T)) * 28); };
  function draw() {
    $("#qu").hidden = !list.length; $("#resEmpty").classList.toggle("sm", !!list.length);
    $("#quL").innerHTML = list.map((c) => { const s = subjects.find((x) => x.id === +c.subject_id), i = AT[c.status], ok = c.status === "done", z = LV[Z(c.depth || 40)][0];
      return `<li class="${ok ? "ok" : c.status === "failed" ? "no" : "go"}"><div class="qu-h"><span><b>${esc(s ? s.name : "Paper")}</b><small>${esc([c.question_label ? "Question " + c.question_label.replace(/^Q/i, "") : c.paper, z, clock(new Date(c.created_at))].filter(Boolean).join(", "))}</small></span>${ok ? `<strong>${esc(c.marks_awarded)}<i>/ ${esc(c.max_marks)}</i></strong>` : ""}</div>${c.status === "failed" ? "" : `<div class="qu-b" role="progressbar" aria-label="Progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(fill(c))}"><i style="width:${fill(c)}%"></i></div><ol class="qu-s">${STEP.map((n, k) => `<li class="${k < i || ok ? "done" : k === i ? "now" : ""}">${n}</li>`).join("")}</ol>`}${ok ? `<a class="btn btn-line btn-sm" href="/report?id=${esc(c.id)}">Open the report</a>` : `<p>${line(c)}</p>`}</li>`; }).join("");
  }
  async function refresh() {
    if (api.live && !(await user())) return; let L; try { L = await api.papers(); } catch (e) { return; } list = L;
    const done = L.filter((c) => c.status === "done").map((c) => c.id); if (seen) L.filter((c) => c.status === "done" && !seen.has(c.id)).forEach((c) => { const m = `Marked: ${c.marks_awarded} out of ${c.max_marks}.`; $("#quS").textContent = m; toast(m); window.NX_SOUND && NX_SOUND("tick"); }); seen = new Set(done);
    draw(); clearTimeout(poll); if (list.some(busy)) poll = setTimeout(async () => { if (!document.hidden && mk.on) await Promise.all(list.filter(busy).slice(0, 4).map((c) => api.nudge(c.id))); refresh(); }, mk.on ? 15000 : 60000);
  }
  setInterval(() => { if (!document.hidden && list.some(busy) && mk.on) draw(); }, 5000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && list.some(busy)) refresh(); });
  limits().then(refresh);

  $("#signinForm").addEventListener("submit", async (e) => {
    e.preventDefault(); const b = e.submitter || e.target.querySelector("button[type=submit]"); btn(b, "loading");
    const r = await api.signIn($("#siEmail").value.trim(), $("#siPass").value); btn(b, null);
    if (!r.ok) { if (r.said) $("#siErr").textContent = r.said; $("#siErr").hidden = false; return; }
    closeModal(); await paintQuota(); await limits(); submit();
  });
})();
