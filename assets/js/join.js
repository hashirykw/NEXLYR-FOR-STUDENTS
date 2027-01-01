/* Join: student sign-up (account + plan + payment slip). */
(async function () {
  const { api, $, $$, esc, btn, qs, rs, dropZone } = window.NX;
  const sForm = $("#studentForm");


  if (["O", "A", "Both"].includes(qs("level"))) { const l = $(`input[name=level][value=${qs("level")}]`, sForm); if (l) l.checked = true; }

  // ───────── student ─────────
  const plans = (await api.plans().catch(() => [])).filter((p) => p.audience === "student");
  const want = qs("plan") && plans.some((p) => p.id === qs("plan")) ? qs("plan") : "free";
  $("#planPick").innerHTML = plans.map((p) => `<label class="pp"><input type="radio" name="plan" value="${esc(p.id)}" ${p.id === want ? "checked" : ""}>
    <span><b>${esc(p.name)}</b><small>${esc((p.features || []).slice(0, 3).join(" · "))}</small></span><span class="price">${p.price_pkr ? rs(p.price_pkr) + `<small>${p.whole_period ? " once" : " /mo"}</small>` : "Free"}</span></label>`).join("");
  const plan = () => plans.find((p) => p.id === (sForm.plan ? sForm.plan.value : "free")) || plans[0];
  const exam = $("#sExam"), iso = (n) => new Date(Date.now() + n * 864e5).toLocaleDateString("en-CA"); exam.min = iso(1); exam.max = iso(240); if (/^\d{4}-\d\d-\d\d$/.test(qs("exam") || "")) exam.value = qs("exam");
  // a friend's link: kept on this device until the account is made
  let from = ""; try { from = (qs("from") || localStorage.getItem("nx-from") || "").replace(/[^a-z0-9-]/gi, "").slice(0, 20); if (from) localStorage.setItem("nx-from", from); } catch (e) {} if (from) { $("#fromBox").hidden = false; }
  const paid = () => plan() && plan().price_pkr > 0;
  function total() {
    const p = plan(), once = !!p.whole_period, m = once ? 1 : +sForm.months.value || 1;
    $("#monthsBox").hidden = !paid() || once; $("#examBox").hidden = !once; exam.required = once;
    $("#planTotal").textContent = once ? `One payment of ${rs(p.price_pkr)}. ${p.checks_per_month} papers until your last exam.` : paid() ? `Total ${rs(p.price_pkr * m)} for ${m} month${m > 1 ? "s" : ""}.` : "Free forever. Upgrade any time from your portal.";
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
    email_taken: "That email already has an account. Sign in instead, or reset the password from the sign-in page.", phone_taken: "That phone number already has an account. Sign in to it, or message us if the number is shared.", device_taken: "This device already has a free account. Sign in to it. If a brother or sister uses the same device, message us and we'll open a second one.",
    too_many: "Too many tries from this connection. Wait an hour, or message us on WhatsApp.",
    email: "Check the email address.", phone: "Check the WhatsApp number.", name: "Check your name.", password: "Use a password of 8 to 72 characters.",
    exam_date: "Choose the date of your last exam, in the next eight months.", proof: "Add the payment slip, or type the transaction ID.", plan: "That plan isn't available. Pick another.", network: "No connection. Check your internet and try again."
  };
  async function sendStudent(b) {
    btn(b, "loading"); $("#sErr").hidden = true;
    const fd = new FormData(sForm); if (from) fd.set("from", from); if (!plan().whole_period) fd.delete("exam_date");
    fd.delete("proof"); const f = slip.files()[0]; if (f && paid()) fd.set("proof", f);
    if (!paid()) { ["months", "method", "reference", "note"].forEach((k) => fd.delete(k)); }
    let r; try { r = await api.register(fd); } catch (e) { r = { ok: false, reason: "network" }; }
    btn(b, null);
    if (!r.ok) { $("#sErr").textContent = (r.reason === "network" ? window.NX.away("What you typed is still here. ") : WHY[r.reason]) || "Something went wrong. Try again, or message us on WhatsApp."; $("#sErr").hidden = false; btn(b, "error", 1600); return; }
    sForm.hidden = true; const d = $("#done"); d.hidden = false;
    $("#doneH").textContent = "Your account is ready.";
    $("#doneBody").innerHTML = `<p><b>We've received your registration.</b> Our team will contact you within 1 to 2 working hours. You can start now.</p><div class="idcard"><div><small class="muted">Your student ID</small><div class="mono">${esc(r.code || "")}</div></div></div>
      ${r.pending ? `<p>Your payment slip is with YourExaminer. Your <b>${esc(plan().name)}</b> starts as soon as it's confirmed; you'll get a notification. Meanwhile you're on the Free plan.</p>` : `<p>You have <b>3 free checks</b> each month.</p>`}
      ${r.slip === "bad" ? `<p class="note note-warn">The slip file couldn't be read. Upload it again from your portal under Plan &amp; billing.</p>` : ""}`;
    $("#doneBody").insertAdjacentHTML("beforeend", '<div id="cfmBox"></div>'); if (api.live) window.NX_CONFIRM($("#cfmBox"), { email: fd.get("email"), sent: r.mailed });
    if (r.friend) $("#doneBody").insertAdjacentHTML("beforeend", "<p>You joined from a friend's link. Confirm your email and you both get 5% more papers.</p>"); try { localStorage.removeItem("nx-from"); } catch (e) {}
    window.NX_VISIT && NX_VISIT("signup");
    $("#doneCta").innerHTML = `<a class="btn btn-primary btn-lg" href="/check">Mark an answer</a><a class="btn btn-line btn-lg" href="/portal">Go to my portal</a>`;
    d.scrollIntoView({ behavior: "smooth", block: "start" });
  }

})();
