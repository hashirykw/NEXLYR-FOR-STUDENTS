/* AI checker page. */
(async function () {
  const { api, $, $$, esc, btn, toast, openModal, closeModal, dropZone, user, qs, wait } = window.NX;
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
  (async () => { if (!api.live || !(await user())) return; const L = (await api.checks().catch(() => [])).filter((c) => c.status === "done").slice(0, 3); if (!L.length) return; const X = window.NX_DASH, lab = await Promise.all(L.map((c) => window.NX.subjectLabel(c.subject_id))); $("#recentL").innerHTML = L.map((c, i) => { const p = Math.round((c.marks_awarded / c.max_marks) * 100); return `<a class="dp d-row" href="/report?id=${esc(c.id)}"><span class="d-mini">${X.ring(p / 100, 54, 6)}<b>${p}</b></span><span><b>${esc(lab[i])}</b><small>${esc([c.question_label, X.day(c.created_at)].filter(Boolean).join(", "))}</small></span><span class="n">${esc(c.marks_awarded)} / ${esc(c.max_marks)}</span></a>`; }).join(""); $("#recent").hidden = false; })();

  // ───────── plan & quota ─────────
  async function paintQuota() {
    account = await api.account().catch(() => null);
    const q = $("#quotaText"), bar = $("#quotaBar"), up = $("#quotaUp");
    if (!account) { q.textContent = api.live ? "Sign in to use your free checks" : "Preview mode: checks are not counted"; bar.style.width = "0"; up.hidden = !api.live; return; }
    const p = account.plan, left = Math.max(0, p.checks_limit - account.checks_used);
    q.innerHTML = `<b>${left}</b> of ${p.checks_limit} checks left this month, ${esc(p.name)} plan`;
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

  // ───────── states ─────────
  const show = (k) => { $("#resEmpty").hidden = k !== "empty"; $("#resWait").hidden = k !== "wait"; $("#resErr").hidden = k !== "err"; $("#resActions").hidden = k !== "done"; if (k !== "done") $("#resReport").innerHTML = ""; };
  let stepTimer;
  function runSteps() {
    const li = $$(".steps-live li"); let i = 0; li.forEach((x) => (x.className = ""));
    li[0].className = "now";
    clearInterval(stepTimer);
    stepTimer = setInterval(() => { if (i < li.length - 1) { li[i].className = "done"; li[++i].className = "now"; } }, 3200);
  }
  const REASON = {
    too_big: () => "Those files are too heavy together. Send fewer pages at a time, or photos in place of a scan.",
    confirm_email: () => '<div id="cfmC"></div>',
    not_ready: () => `AI marking isn't switched on yet. Your answer is saved here and no check was used. Until then, sit a <a class="link" href="/past-papers">YourExaminer paper</a> and mark it with its own mark scheme.`,
    quota: (r) => `You've used all ${r.limit} checks on the ${esc(r.plan)} plan this month. <div class="row"><a class="btn btn-primary btn-sm" href="/portal#billing">Upgrade</a><a class="btn btn-ghost btn-sm" href="/plans">Compare plans</a></div>`,
    too_long: (r) => `The ${esc(r.plan)} plan marks questions up to ${r.max} marks. Split the question into parts, or upgrade for full-length answers. <div class="row"><a class="btn btn-primary btn-sm" href="/portal#billing">Upgrade</a></div>`,
    photos: (r) => `Handwritten answers are on the Student and Pro plans. Type your answer instead, or upgrade. <div class="row"><a class="btn btn-primary btn-sm" href="/portal#billing">Upgrade</a></div>`,
    paused: (r) => esc(r.message || "The checker is paused for an upgrade. Try again soon."),
    suspended: () => "Your account is paused. Message us on WhatsApp to sort it out.",
    slow_down: () => "That was quick. Wait a few seconds, then try again.",
    upload: () => "The photos didn't upload. Check your connection and try again.",
    network: () => "No connection. Your answer is saved here; try again when you're back online.",
    ai_error: () => "The examiner couldn't finish this one. It hasn't been counted. Try again in a minute.",
    question: () => "Add the question so the examiner knows what you were answering.",
    answer: () => "Add your answer first."
  };

  async function submit() {
    if (!validate()) return;
    if (api.live && !(await user())) { openModal("signinModal"); return; }
    const go = $("#go"); btn(go, "loading"); show("wait"); runSteps();
    if (window.innerWidth < 980) $("#result").scrollIntoView({ behavior: "smooth", block: "start" });
    const s = subjects.find((x) => x.id === +subjectSel.value);
    const photo = form.ansMode.value === "photo";
    const payload = { subject_id: +subjectSel.value, paper: paperSel.value, question_label: form.question_label.value.trim(), max_marks: +form.max_marks.value,
      question: form.question.value.trim(), mark_scheme: form.mark_scheme.value.trim(), task, answer: photo ? "" : form.answer.value };
    let r;
    try { r = await api.runCheck(payload, { answer: photo ? aDrop.files() : [], question: qDrop.files() }); } catch (e) { r = { ok: false, reason: "network" }; }
    clearInterval(stepTimer); btn(go, null);
    if (!r || !r.ok) {
      show("err"); const f = REASON[r && r.reason] || (() => "Something went wrong. Your answer is saved; try again.");
      $("#resErr").innerHTML = `<b>Not marked yet.</b><div>${f(r || {})}</div>`; const cb = $("#cfmC"); if (cb) { const a = await api.account().catch(() => null); window.NX_CONFIRM(cb, { email: a && a.email }); } btn(go, "error", 1600); return;
    }
    $$(".steps-live li").forEach((x) => (x.className = "done")); await wait(250);
    show("done");
    window.NX_REPORT.render($("#resReport"), { ...payload, id: r.id, report: r.report, answer_text: payload.answer, subject: s ? `${s.level === "A" ? "A Level" : "O Level"} ${s.name} ${s.code}` : "", created_at: new Date().toISOString(), student_code: account && account.code, is_demo: r.demo });
    $("#openBtn").href = api.live ? "/report?id=" + r.id : "/portal#checks";
    $("#result").scrollIntoView({ behavior: "smooth", block: "start" });
    paintQuota();
  }
  form.addEventListener("submit", (e) => { e.preventDefault(); submit(); });
  $("#printBtn").addEventListener("click", () => window.print());
  $("#againBtn").addEventListener("click", () => {
    form.answer.value = ""; form.question.value = ""; form.mark_scheme.value = ""; form.question_label.value = ""; aDrop.clear(); qDrop.clear(); wc(); saveDraft(); script(); show("empty");
    form.scrollIntoView({ behavior: "smooth" }); form.question.focus({ preventScroll: true });
  });

  $("#signinForm").addEventListener("submit", async (e) => {
    e.preventDefault(); const b = e.submitter || e.target.querySelector("button[type=submit]"); btn(b, "loading");
    const r = await api.signIn($("#siEmail").value.trim(), $("#siPass").value); btn(b, null);
    if (!r.ok) { $("#siErr").hidden = false; return; }
    closeModal(); await paintQuota(); submit();
  });
})();
