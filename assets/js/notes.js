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
// The shelf: O Level or A Level (the one used last), one subject open at a time, and a search over every topic
{ const K = "nx-level", $$ = (q, r = document) => [...r.querySelectorAll(q)], shelf = document.getElementById("shelf"), B = $$(".shs button", shelf), G = $$(".ng", shelf), res = document.getElementById("nres"), q = document.getElementById("nq"), calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const level = (l) => { B.forEach((x) => x.setAttribute("aria-pressed", x.dataset.l === l)); if (!q.value.trim()) G.forEach((u) => (u.hidden = u.dataset.lv !== l)); };
  const open = (b, go) => { const on = b.getAttribute("aria-expanded") !== "true"; $$("[aria-expanded=true]", shelf).forEach((x) => { x.setAttribute("aria-expanded", "false"); document.getElementById(x.getAttribute("aria-controls")).hidden = true; });
    if (on) { b.setAttribute("aria-expanded", "true"); document.getElementById(b.getAttribute("aria-controls")).hidden = false; } history.replaceState(null, "", on ? "#" + b.dataset.s : location.pathname + location.search);
    if (on || go) { const y = b.getBoundingClientRect().top; if (go || y < 90 || y > innerHeight * .45) scrollTo({ top: scrollY + y - 96, behavior: go || calm ? "instant" : "smooth" }); } };
  B.forEach((b) => (b.onclick = () => { level(b.dataset.l); try { localStorage.setItem(K, b.dataset.l); } catch (e) {} }));
  shelf.addEventListener("click", (e) => { const b = e.target.closest("[data-s]"); if (b) open(b); });
  const all = $$(".nt", shelf).flatMap((n) => { const sub = n.querySelector("h3").childNodes[0].data, lv = n.querySelector("h3 small").textContent, img = n.previousElementSibling.querySelector("img").src; return $$(".nt-in ul a", n).map((a) => ({ u: a.getAttribute("href"), t: a.querySelector("b").textContent, d: a.querySelector("small").textContent, sub, lv, img })); });
  q.addEventListener("input", () => { const w = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean), cur = (B.find((x) => x.getAttribute("aria-pressed") === "true") || B[0]).dataset.l; res.hidden = !w.length; G.forEach((u) => (u.hidden = w.length ? true : u.dataset.lv !== cur)); if (!w.length) return;
    const score = (x) => { const t = x.t.toLowerCase(), h = (x.t + " " + x.d + " " + x.sub + " " + x.lv).toLowerCase(); return w.every((k) => h.includes(k)) ? (t.startsWith(w[0]) ? 0 : t.includes(w[0]) ? 1 : x.sub.toLowerCase().includes(w[0]) ? 2 : 3) : 9; };
    const hit = all.map((x) => [score(x), x]).filter((x) => x[0] < 9).sort((a, b) => a[0] - b[0]).slice(0, 18);
    res.innerHTML = ""; if (!hit.length) { const li = document.createElement("li"); li.className = "nf-0"; li.textContent = "No note on that yet. Try another word, or pick a subject."; res.append(li); }
    hit.forEach(([, x]) => { const li = document.createElement("li"), a = document.createElement("a"), im = new Image(), s = document.createElement("span"), b = document.createElement("b"), m = document.createElement("small"); a.href = x.u; im.src = x.img; im.alt = ""; im.width = im.height = 52; b.textContent = x.t; m.textContent = x.sub + ", " + x.lv; s.append(b, m); a.append(im, s); li.append(a); res.append(li); }); });
  let l = "O"; try { l = localStorage.getItem(K) || "O"; } catch (e) {} const at = location.hash.slice(1), b0 = at && shelf.querySelector(`[data-s="${CSS.escape(at)}"]`); if (b0) l = b0.closest(".ng").dataset.lv; level(l === "A" ? "A" : "O"); if (b0) open(b0, true); }
