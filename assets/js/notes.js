/* Notes library + in-page PDF reader (PDF.js, so it also works on phones). */
(async function () {
  const { api, $, $$, esc, qs, openModal, toast, date } = window.NX, K = window.NX_CARDS;
  const form = $("#filters"), list = $("#list");
  let subjects = [], notes = [], seen = false;
  try { subjects = (await api.subjects()) || []; } catch (e) {}
  const teachers = (await api.teachers().catch(() => [])) || [];

  const fillSubjects = () => {
    const lv = form.level.value, keep = form.subject.value;
    form.subject.innerHTML = `<option value="">Every subject</option>` + subjects.filter((s) => !lv || s.level === lv)
      .map((s) => `<option value="${s.id}">${s.level === "A" ? "A" : "O"} · ${esc(s.name)} ${esc(s.code)}</option>`).join("");
    if ([...form.subject.options].some((o) => o.value === keep)) form.subject.value = keep;
  };
  form.teacher.innerHTML += teachers.map((t) => `<option value="${esc(t.slug)}">${esc(t.name)}</option>`).join("");
  if (qs("teacher")) form.teacher.value = qs("teacher");
  if (qs("q")) form.q.value = qs("q");
  fillSubjects();

  async function load() {
    const f = { q: form.q.value.trim(), level: form.level.value, subject: form.subject.value, teacher: form.teacher.value };
    // files added in the admin panel. Until there are some, and when they cannot be reached, this part of the page stays out of sight
    try { notes = (await api.notes(f)) || []; } catch (e) { if (!seen) return; list.innerHTML = `<li class="empty">Notes could not load. Refresh to try again.</li>`; return; }
    if (!seen) { if (!notes.length) return; seen = true; [form, list, $("#count"), $(".tnh")].forEach((x) => x && (x.hidden = false)); }
    $("#count").textContent = notes.length ? `${notes.length} note${notes.length === 1 ? "" : "s"}` : "";
    list.innerHTML = notes.length ? notes.map((n) => K.noteRow(n, subjects.find((s) => s.id === n.subject_id))).join("")
      : `<li class="empty">No notes match yet. Try another subject, or clear the search.</li>`;
  }
  let t; form.addEventListener("input", (e) => { if (e.target.name === "level") fillSubjects(); clearTimeout(t); t = setTimeout(load, e.target.name === "q" ? 250 : 0); });
  form.addEventListener("submit", (e) => e.preventDefault());
  await load();

  // ───────── reader ─────────
  let pdfjs = null, job = 0;
  async function open(id) {
    const n = notes.find((x) => String(x.id) === String(id)); if (!n) return;
    const s = subjects.find((x) => x.id === n.subject_id), body = $("#rdBody"), my = ++job;
    $("#rdTitle").textContent = n.title;
    $("#rdMeta").textContent = [s && `${s.level === "A" ? "A Level" : "O Level"} ${s.name} ${s.code}`, n.teacher, n.pages && n.pages + " pages", date(n.created_at)].filter(Boolean).join(" · ");
    $("#rdTeacher").hidden = true; const ga = await api.account().catch(() => null); if (my === job && window.NX_GUARD) NX_GUARD($("#rdBody").parentElement, n.visibility === "members" && !n.locked, ga ? ga.code : "YourExaminer");
    history.replaceState(null, "", "?open=" + n.id);
    openModal("reader");
    if (n.locked) {
      body.innerHTML = `<div class="reader-msg"><h3>Members-only note</h3><p class="muted">Open it with the Student or Pro plan.</p><div class="row"><a class="btn btn-primary" href="/plans">See plans</a></div></div>`; return;
    }
    const url = await api.noteUrl(n).catch(() => null);
    if (!url) { body.innerHTML = `<div class="reader-msg"><h3>${api.live ? "File not found" : "Preview mode"}</h3><p class="muted">${api.live ? "This note's file is missing. Tell us on WhatsApp and we'll fix it." : "Sample notes have no file. Once Supabase is connected, PDFs open here page by page."}</p></div>`; return; }
    body.innerHTML = `<div class="skel" style="width:100%;max-width:880px;height:70vh"></div>`;
    try {
      pdfjs = pdfjs || await import("/assets/js/vendor/pdfjs/pdf.min.mjs");
      pdfjs.GlobalWorkerOptions.workerSrc = "/assets/js/vendor/pdfjs/pdf.worker.min.mjs";
      const doc = await pdfjs.getDocument(url).promise; if (my !== job) return;
      body.innerHTML = "";
      const width = Math.min(880, body.clientWidth - 32), dpr = Math.min(2, window.devicePixelRatio || 1);
      const io = new IntersectionObserver((es) => es.forEach(async (e) => {
        if (!e.isIntersecting || e.target.dataset.done) return; e.target.dataset.done = 1; io.unobserve(e.target);
        const page = await doc.getPage(+e.target.dataset.p), v = page.getViewport({ scale: 1 }), sc = (width / v.width) * dpr, vp = page.getViewport({ scale: sc });
        e.target.width = vp.width; e.target.height = vp.height;
        await page.render({ canvasContext: e.target.getContext("2d"), viewport: vp }).promise;
      }), { root: body, rootMargin: "800px 0px" });
      for (let i = 1; i <= doc.numPages; i++) {
        const c = document.createElement("canvas"); c.dataset.p = i; c.setAttribute("aria-label", `Page ${i} of ${doc.numPages}`);
        c.width = width; c.height = Math.round(width * 1.414); body.appendChild(c); io.observe(c);
      }
    } catch (e) { body.innerHTML = `<div class="reader-msg"><h3>Couldn't open this PDF</h3><p class="muted">Check your connection and try again.</p><a class="btn btn-line" href="${esc(url)}" target="_blank" rel="noopener">Open the file directly</a></div>`; }
  }
  list.addEventListener("click", (e) => { const b = e.target.closest("[data-note]"); if (b) open(b.dataset.note); });
  $("#reader").addEventListener("closed", () => { job++; window.NX_GUARD && NX_GUARD($("#rdBody").parentElement, false); history.replaceState(null, "", location.pathname); });
  if (qs("open")) open(qs("open"));
})();
// O Level or A Level: the page opens on the one you used last, also after going back
{ const K = "nx-level", B = document.querySelectorAll(".shs button"), set = (l) => { B.forEach((x) => x.setAttribute("aria-pressed", x.dataset.l === l)); document.querySelectorAll(".shx [data-lv]").forEach((u) => (u.hidden = u.dataset.lv !== l)); }; B.forEach((b) => (b.onclick = () => { set(b.dataset.l); try { localStorage.setItem(K, b.dataset.l); } catch (e) {} })); try { if (localStorage.getItem(K) === "A") set("A"); } catch (e) {} }
