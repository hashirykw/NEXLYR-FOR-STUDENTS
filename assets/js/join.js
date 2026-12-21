/* Join: student sign-up (account + optional class code + plan + payment slip) and teacher application. */
(async function () {
  const { api, $, $$, esc, btn, qs, rs, dropZone } = window.NX;
  const sForm = $("#studentForm"), tForm = $("#teacherForm");

  // who
  const setWho = (w) => { sForm.hidden = w !== "student"; tForm.hidden = w !== "teacher"; $("#done").hidden = true; history.replaceState(null, "", w === "teacher" ? "?as=teacher" : location.pathname + (qs("plan") ? "?plan=" + qs("plan") : "")); };
  $$("input[name=who]").forEach((r) => r.addEventListener("change", () => setWho(r.value)));
  if (qs("as") === "teacher") { $("input[name=who][value=teacher]").checked = true; setWho("teacher"); }
  if (qs("class")) sForm.class_code.value = qs("class").toUpperCase();

  if (["O", "A", "Both"].includes(qs("level"))) { const l = $(`input[name=level][value=${qs("level")}]`, sForm); if (l) l.checked = true; }

  // ───────── student ─────────
  const plans = (await api.plans().catch(() => [])).filter((p) => p.audience === "student");
  const want = qs("plan") && plans.some((p) => p.id === qs("plan")) ? qs("plan") : "free";
  $("#planPick").innerHTML = plans.map((p) => `<label class="pp"><input type="radio" name="plan" value="${esc(p.id)}" ${p.id === want ? "checked" : ""}>
    <span><b>${esc(p.name)}</b><small>${esc((p.features || []).slice(0, 3).join(" · "))}</small></span><span class="price">${p.price_pkr ? rs(p.price_pkr) + "<small> /mo</small>" : "Free"}</span></label>`).join("");
  const plan = () => plans.find((p) => p.id === (sForm.plan ? sForm.plan.value : "free")) || plans[0];
  const paid = () => plan() && plan().price_pkr > 0;
  function total() {
    const p = plan(), m = +sForm.months.value || 1;
    $("#monthsBox").hidden = !paid();
    $("#planTotal").textContent = paid() ? `Total ${rs(p.price_pkr * m)} for ${m} month${m > 1 ? "s" : ""}.` : "Free forever. Upgrade any time from your portal.";
    $("#payAmount").textContent = paid() ? rs(p.price_pkr * m) : "";
    steps.paint && steps.paint();
  }
  if (qs("months") && [...sForm.months.options].some((o) => o.value === qs("months"))) sForm.months.value = qs("months");
  const slip = dropZone($("#slipField .drop"));
  const steps = window.NX_STEPS(sForm, {
    skip: (s) => s.hasAttribute("data-paid") && !paid(),
    finalLabel: () => (paid() ? "Create account and send slip" : "Create my free account"),
    validate: (s) => {
      if (s.hasAttribute("data-paid") && !slip.files().length && !sForm.reference.value.trim()) { $("#slipField").classList.add("invalid"); return $("#slipField input"); }
      return null;
    },
    onSubmit: sendStudent
  });
  sForm.addEventListener("change", (e) => { if (e.target.name === "plan" || e.target.name === "months") total(); });
  slip && sForm.addEventListener("change", () => { if (slip.files().length) $("#slipField").classList.remove("invalid"); });
  total();
  window.NX_ACCOUNTS.paint($("#accounts"));

  const WHY = {
    email_taken: "That email already has an account. Sign in instead, or reset the password from the sign-in page.",
    too_many: "Too many tries from this connection. Wait an hour, or message us on WhatsApp.",
    email: "Check the email address.", phone: "Check the WhatsApp number.", name: "Check your name.", password: "Use a password of 8 to 72 characters.",
    proof: "Add the payment slip, or type the transaction ID.", plan: "That plan isn't available. Pick another.", network: "No connection. Check your internet and try again."
  };
  async function sendStudent(b) {
    btn(b, "loading"); $("#sErr").hidden = true;
    const fd = new FormData(sForm);
    fd.delete("proof"); const f = slip.files()[0]; if (f && paid()) fd.set("proof", f);
    if (!paid()) { ["months", "method", "reference", "note"].forEach((k) => fd.delete(k)); }
    fd.set("class_code", (fd.get("class_code") || "").toString().trim().toUpperCase());
    let r; try { r = await api.register(fd); } catch (e) { r = { ok: false, reason: "network" }; }
    btn(b, null);
    if (!r.ok) { $("#sErr").textContent = WHY[r.reason] || "Something went wrong. Try again, or message us on WhatsApp."; $("#sErr").hidden = false; btn(b, "error", 1600); return; }
    sForm.hidden = true; $(".who").hidden = true; const d = $("#done"); d.hidden = false;
    $("#doneH").textContent = "Your account is ready.";
    $("#doneBody").innerHTML = `<div class="idcard"><div><small class="muted">Your student ID</small><div class="mono">${esc(r.code || "")}</div></div></div>
      ${r.teacher ? `<p>You're in <b>${esc(r.teacher)}</b>'s class. Your checks count on their class.</p>` : ""}
      ${r.pending ? `<p>Your payment slip is with Nexlyr. Your <b>${esc(plan().name)}</b> plan starts as soon as it's confirmed; you'll get a notification. Meanwhile you're on the Free plan.</p>` : `<p>You have <b>3 free checks</b> this month. Use one now.</p>`}
      ${r.slip === "bad" ? `<p class="note note-warn">The slip file couldn't be read. Upload it again from your portal under Plan &amp; billing.</p>` : ""}`;
    $("#doneCta").innerHTML = `<a class="btn btn-primary btn-lg" href="/check">Mark an answer</a><a class="btn btn-line btn-lg" href="/portal">Go to my portal</a>`;
    d.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // ───────── teacher ─────────
  const subjects = await api.subjects().catch(() => []);
  function paintSubjects() {
    const lv = $$("input[name=lv]:checked", tForm).map((x) => x.value), keep = $$("input[name=sub]:checked", tForm).map((x) => x.value);
    $("#tSubjects").innerHTML = subjects.filter((s) => lv.includes(s.level)).map((s) => `<label class="chip"><input type="checkbox" name="sub" value="${esc(s.code)}" ${keep.includes(s.code) ? "checked" : ""}><span>${esc(s.name)} <i>${esc(s.code)}</i></span></label>`).join("") || `<p class="hint">Pick a level first.</p>`;
  }
  paintSubjects();
  tForm.addEventListener("change", (e) => { if (e.target.name === "lv") paintSubjects(); if (e.target.name === "sub") $("#tSubField").classList.remove("invalid"); });
  window.NX_STEPS(tForm, {
    finalLabel: () => "Send application",
    validate: (s) => (s.dataset.title === "Teaching" && !$$("input[name=sub]:checked", tForm).length) ? ($("#tSubField").classList.add("invalid"), $("#tSubjects input")) : null,
    onSubmit: async (b) => {
      btn(b, "loading"); $("#tErr").hidden = true;
      const fd = new FormData(tForm);
      fd.set("subjects", $$("input[name=sub]:checked", tForm).map((x) => x.value).join(","));
      fd.set("levels", $$("input[name=lv]:checked", tForm).map((x) => x.value).join(","));
      fd.delete("sub"); fd.delete("lv");
      let r; try { r = await api.register(fd); } catch (e) { r = { ok: false, reason: "network" }; }
      btn(b, null);
      if (!r.ok) { $("#tErr").textContent = WHY[r.reason] || "Something went wrong. Try again, or message us on WhatsApp."; $("#tErr").hidden = false; return; }
      tForm.hidden = true; $(".who").hidden = true; $("#done").hidden = false;
      $("#doneH").textContent = "Application sent.";
      $("#doneBody").innerHTML = `<p>Thank you, ${esc(fd.get("name"))}. Nexlyr will look at your application and message you on WhatsApp at <b>${esc(fd.get("phone"))}</b>.</p><p class="muted">Once approved you get a login for the teacher panel, your class code and your public page.</p>`;
      $("#doneCta").innerHTML = `<a class="btn btn-line btn-lg" href="/teachers">See teachers on Nexlyr</a>`;
    }
  });
})();
