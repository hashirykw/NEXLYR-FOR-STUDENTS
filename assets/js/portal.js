/* Student portal. */
(async function () {
  const { api, $, $$, esc, date, ago, rs, btn, toast, user, dropZone, subjectLabel, C } = window.NX, K = window.NX_CARDS;
  const show = (id) => ["signin", "staff", "app"].forEach((k) => ($("#" + k).hidden = k !== id));
  const initials = (n) => (n || "?").split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  let acct = null, subjects = [];

  $$("[data-signout]").forEach((b) => b.addEventListener("click", async () => { await api.signOut(); location.href = "/portal"; }));

  // ───────── sign in / reset ─────────
  const inForm = $("#signinForm");
  inForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const em = $("#inEmail"), pw = $("#inPass");
    em.closest(".field").classList.toggle("invalid", !em.value.includes("@")); pw.closest(".field").classList.toggle("invalid", !pw.value);
    if (!em.value.includes("@") || !pw.value) return;
    const b = inForm.querySelector("[type=submit]"); btn(b, "loading");
    const r = await api.signIn(em.value.trim(), pw.value); btn(b, null);
    if (!r.ok) { $("#inErr").textContent = r.reason === "confirm" ? "Confirm your email first: check your inbox." : "That email and password don't match."; $("#inErr").hidden = false; return; }
    start();
  });
  $("#forgot").addEventListener("click", async () => {
    const em = $("#inEmail").value.trim();
    if (!em.includes("@")) { $("#inEmail").closest(".field").classList.add("invalid"); $("#inEmail").focus(); toast("Type your email first, then tap Forgot password."); return; }
    const r = await api.resetPassword(em); toast(r.ok ? "Check your email for a link to set a new password." : "That didn't work. Try again in a minute.");
  });
  if (location.hash === "#reset" && api.live) { show("signin"); inForm.hidden = true; $("#resetForm").hidden = false; }
  $("#resetForm").addEventListener("submit", async (e) => {
    e.preventDefault(); const pw = $("#newPass"); if (pw.value.length < 8) { pw.closest(".field").classList.add("invalid"); return; }
    const r = await api.setPassword(pw.value); if (!r.ok) { toast("The reset link has expired. Ask for a new one."); return; }
    toast("Password saved."); location.hash = "overview"; start();
  });

  // ───────── tabs ─────────
  const TABS = ["overview", "planner", "work", "live", "checks", "lectures", "notes", "billing", "class", "profile"];
  const loaded = {};
  function tab() {
    const t = TABS.includes(location.hash.slice(1)) ? location.hash.slice(1) : "overview";
    TABS.forEach((k) => { $("#t-" + k).hidden = k !== t; });
    $$(".tabs a").forEach((a) => a.setAttribute("aria-current", a.dataset.tab === t ? "true" : "false"));
    const nv = $(".tabs"), cu = $('.tabs [aria-current="true"]'); if (cu && nv.scrollWidth > nv.clientWidth) nv.scrollLeft = cu.offsetLeft - nv.offsetLeft - (nv.clientWidth - cu.offsetWidth) / 2;
    // set work, classes and the plan change while the page is open: read them again on every visit, unless an answer is half written
    const box = $("#t-" + t), draft = $("textarea", box);
    if (["planner", "work", "live"].includes(t) && !(draft && draft.value.trim())) loaded[t] = false;
    if (!loaded[t]) { loaded[t] = true; (LOAD[t] || (() => {}))(); }
  }
  window.addEventListener("hashchange", () => { if (!$("#app").hidden) tab(); });

  const pcClass = (p) => (p >= 70 ? "pc-hi" : p >= 50 ? "pc-mid" : "pc-lo");
  async function checksTable(rows) {
    if (!rows.length) return `<div class="empty">No reports yet. <a class="link" href="/check">Mark your first answer</a>.</div>`;
    const lab = {}; for (const r of rows) if (r.subject_id && !lab[r.subject_id]) lab[r.subject_id] = await subjectLabel(r.subject_id);
    return `<div class="table-wrap"><table class="table"><thead><tr><th>Date</th><th>Subject</th><th>Question</th><th>Marks</th><th>%</th></tr></thead><tbody>${rows.map((r) => {
      const p = r.max_marks ? Math.round((r.marks_awarded / r.max_marks) * 100) : 0;
      return `<tr><td>${esc(date(r.created_at, { day: "numeric", month: "short" }))}</td><td><a href="/report?id=${esc(r.id)}">${esc(lab[r.subject_id] || r.subject || "—")}</a></td><td>${esc(r.question_label || r.paper || "—")}</td>
        <td class="num">${r.status === "done" ? `${esc(r.marks_awarded)} / ${esc(r.max_marks)}` : r.status === "failed" ? '<span class="tag tag-bad">Not marked</span>' : '<span class="tag">Marking</span>'}</td><td class="pc ${pcClass(p)}">${r.status === "done" ? p + "%" : ""}</td></tr>`;
    }).join("")}</tbody></table></div>`;
  }

  const LOAD = {
    async overview() {
      const p = acct.plan, left = Math.max(0, p.checks_limit - acct.checks_used);
      $("#ovLeft").textContent = `${left} / ${p.checks_limit}`; $("#ovBar").style.width = Math.min(100, (acct.checks_used / Math.max(1, p.checks_limit)) * 100) + "%";
      $("#ovPlan").innerHTML = `${esc(p.name)} plan${p.ends_at ? " · until " + esc(date(p.ends_at)) : ""}${p.id !== "pro" ? ' · <a class="link" href="#billing">Upgrade</a>' : ""}`;
      const rows = await api.checks().catch(() => []);
      const done = rows.filter((r) => r.status === "done").slice(0, 10);
      $("#ovCount").textContent = rows.filter((r) => r.status === "done").length;
      if (done.length) { const avg = Math.round(done.reduce((a, r) => a + r.marks_awarded / r.max_marks, 0) / done.length * 100); $("#ovAvg").textContent = avg + "%"; $("#ovAvgSub").textContent = `across your last ${done.length} report${done.length > 1 ? "s" : ""}`; }
      $("#ovChecks").innerHTML = await checksTable(rows.slice(0, 5));
      const nots = await api.notifications().catch(() => []);
      const ups = [...(acct.pending_payments ? [{ title: "Payment slip under review", body: "Your plan starts when it's confirmed.", created_at: new Date().toISOString() }] : []), ...nots];
      $("#ovUpdates").innerHTML = ups.length ? ups.slice(0, 8).map((n) => `<li class="${n.read_at === null ? "un" : ""}"><b>${esc(n.title)}</b>${n.body ? `<span>${esc(n.body)}</span><br>` : ""}<small>${esc(ago(n.created_at))}</small></li>`).join("")
        : `<li class="muted">Payment confirmations, teacher reviews and new lectures show up here.</li>`;
      api.readNotifications(nots.filter((n) => !n.read_at).map((n) => n.id));
    },
    async checks() { $("#checksTable").innerHTML = await checksTable(await api.checks().catch(() => [])); },
    async lectures() {
      const list = await api.lectures().catch(() => []);
      $("#lecHint").textContent = acct.plan.lectures ? "" : "Lectures open on the Student and Pro plans, or in your teacher's class.";
      if (!list.length) { $("#lecList").innerHTML = `<div class="empty">No lectures published yet.</div>`; return; }
      const groups = {};
      list.forEach((l) => { const k = `${l.level === "A" ? "A Level" : "O Level"} ${l.subject}`; (groups[k] = groups[k] || []).push(l); });
      $("#lecList").innerHTML = Object.entries(groups).map(([g, ls]) => `<section class="lec-group"><h3>${esc(g)} <span class="hint">${ls.length} lecture${ls.length > 1 ? "s" : ""}</span></h3>
        ${ls.map((l) => `<button class="lec" type="button" data-lec="${l.id}" ${l.can_play ? "" : "disabled"}><span class="lec-ico" aria-hidden="true">${l.can_play ? "▶" : "🔒"}</span>
          <span style="min-width:0"><b>${esc(l.title)}</b><small>${esc([l.topic, l.teacher, l.duration_min && l.duration_min + " min"].filter(Boolean).join(" · "))}</small></span>
          ${l.can_play ? "" : '<span class="tag tag-warn">Locked</span>'}</button>`).join("")}</section>`).join("");
      $("#lecList").addEventListener("click", (e) => { const b = e.target.closest("[data-lec]"); if (b && !b.disabled) window.NX_PLAYER.open(+b.dataset.lec, `${acct.code} · ${acct.phone || acct.email}`); });
    },
    async notes() {
      const ns = (await api.notes({}).catch(() => [])).filter((n) => !n.locked && n.visibility === "members");
      $("#myNotes").innerHTML = ns.length ? ns.map((n) => K.noteRow(n, subjects.find((s) => s.id === n.subject_id))).join("")
        : `<li class="empty">${acct.plan.id === "free" && !acct.classes.length ? "Members-only notes unlock on the Student and Pro plans, or in your teacher's class. Free notes are always in the library." : "No members-only notes yet. Free notes are always in the library."}</li>`;
      $("#myNotes").addEventListener("click", (e) => { const b = e.target.closest("[data-note]"); if (b) location.href = "/notes?open=" + b.dataset.note; });
    },
    async billing() {
      const p = acct.plan;
      $("#bPlan").textContent = p.name + (p.source === "class" ? " (your teacher's class)" : "");
      $("#bPlanSub").textContent = p.ends_at ? `Active until ${date(p.ends_at)}. Renew any time; it adds on to the end.` : p.id === "free" ? "3 checks a month, questions up to 10 marks." : "";
      const refreshPays = async () => { const pays = await api.payments().catch(() => []);
      $("#payList").innerHTML = pays.length ? `<div class="table-wrap"><table class="table"><thead><tr><th>Date</th><th>Plan</th><th>Amount</th><th>Status</th></tr></thead><tbody>${pays.map((x) => `<tr><td>${esc(date(x.created_at, { day: "numeric", month: "short" }))}</td><td>${esc(x.plan_id.charAt(0).toUpperCase() + x.plan_id.slice(1))} × ${esc(x.months)}</td><td class="num">${esc(rs(x.amount_pkr))}</td><td>${x.status === "approved" ? '<span class="tag tag-good">Confirmed</span>' : x.status === "rejected" ? `<span class="tag tag-bad" title="${esc(x.reject_reason || "")}">Not accepted</span>` : '<span class="tag tag-warn">Under review</span>'}</td></tr>`).join("")}</tbody></table></div>`
        : `<div class="empty">No payments yet.</div>`; };
      await refreshPays();
      const plans = (await api.plans()).filter((x) => x.audience === "student" && x.price_pkr > 0);
      $("#payPlans").innerHTML = plans.map((x, i) => `<label class="pp"><input type="radio" name="plan" value="${esc(x.id)}" ${i === 0 ? "checked" : ""}><span><b>${esc(x.name)}</b><small>${esc((x.features || []).slice(0, 2).join(" · "))}</small></span><span class="price">${rs(x.price_pkr)}<small> /mo</small></span></label>`).join("");
      const f = $("#payForm"), slip = dropZone($("#pSlipField .drop"));
      const total = () => { const x = plans.find((y) => y.id === f.plan.value); $("#pTotal").textContent = x ? rs(x.price_pkr * +f.months.value) : "—"; };
      f.addEventListener("change", total); total();
      window.NX_ACCOUNTS.paint($("#accounts"));
      f.addEventListener("submit", async (e) => {
        e.preventDefault(); $("#pErr").hidden = true;
        if (!slip.files().length && !f.reference.value.trim()) { $("#pSlipField").classList.add("invalid"); return; }
        $("#pSlipField").classList.remove("invalid");
        const b = f.querySelector("[type=submit]"); btn(b, "loading");
        const fd = new FormData(); ["plan", "months", "method", "reference"].forEach((k) => fd.set(k, f[k].value)); if (slip.files()[0]) fd.set("proof", slip.files()[0]);
        const r = await api.pay(fd).catch(() => ({ ok: false, reason: "network" })); btn(b, null);
        if (!r.ok) { $("#pErr").textContent = { already_pending: "You already have a slip under review. We'll confirm it soon.", proof: "Add the slip, or type the transaction ID.", file_type: "That file couldn't be read. Use a photo or PDF.", too_many: "Too many tries. Wait a while, or message us on WhatsApp." }[r.reason] || "Couldn't send it. Try again."; $("#pErr").hidden = false; return; }
        btn(b, "success", 2000); slip.clear(); f.reset(); total(); toast("Slip sent. Your plan starts when it's confirmed.");
        acct = await api.account(); refreshPays();
      });
    },
    async class() {
      const paint = () => {
        $("#classList").innerHTML = acct.classes.length ? acct.classes.map((c) => `<div class="class-card"><div><b>${esc(c.teacher)}</b><p class="hint">Joined ${esc(date(c.joined))}</p></div><div class="row"><a class="btn btn-line btn-sm" href="/t/${esc(c.slug)}">Teacher's page</a><button class="btn btn-ghost btn-sm" type="button" data-leave="${esc(c.slug)}">Leave</button></div></div>`).join("")
          : `<div class="empty">You're not in a class. If your teacher is on Nexlyr, ask for their class code.</div>`;
      };
      paint();
      $("#classList").addEventListener("click", async (e) => {
        const b = e.target.closest("[data-leave]"); if (!b) return;
        const slug = b.dataset.leave, keep = acct.classes;
        acct.classes = acct.classes.filter((c) => c.slug !== slug); paint();
        let undone = false;
        toast("You left the class.", { label: "Undo", run: () => { undone = true; acct.classes = keep; paint(); } });
        setTimeout(async () => { if (!undone) { await api.leaveClass(slug); acct = await api.account(); paintHead(); } }, 6000);
      });
      $("#joinForm").addEventListener("submit", async (e) => {
        e.preventDefault(); const i = $("#jCode"), code = i.value.trim().toUpperCase();
        if (!/^[A-Z0-9]{6,8}$/.test(code)) { i.closest(".field").classList.add("invalid"); return; }
        i.closest(".field").classList.remove("invalid");
        const b = e.target.querySelector("[type=submit]"); btn(b, "loading");
        const r = await api.joinClass(code).catch(() => ({ ok: false })); btn(b, null);
        if (!r.ok) { i.closest(".field").classList.add("invalid"); i.closest(".field").querySelector(".err").textContent = r.reason === "code" ? "No class has that code. Check it with your teacher." : "Couldn't join. Try again."; return; }
        toast(`You joined ${r.teacher}'s class.`); i.value = ""; acct = await api.account(); paint(); paintHead();
      });
    },
    async profile() {
      const f = $("#profForm");
      f.name.value = acct.name || ""; f.phone.value = acct.phone || ""; f.country.value = acct.country || "Pakistan"; f.level.value = acct.level || "O"; f.school.value = acct.school || "";
      $("#prEmail").textContent = acct.email || "";
      f.addEventListener("submit", async (e) => {
        e.preventDefault(); if (f.name.value.trim().length < 2) { f.name.closest(".field").classList.add("invalid"); return; }
        const b = f.querySelector("[type=submit]"); btn(b, "loading");
        try { await api.updateProfile({ name: f.name.value.trim(), phone: f.phone.value.trim(), country: f.country.value, level: f.level.value, school: f.school.value.trim() }); btn(b, "success", 1600); acct = await api.account(); paintHead(); }
        catch (er) { btn(b, "error", 1600); }
      });
      $("#pwForm").addEventListener("submit", async (e) => {
        e.preventDefault(); const pw = $("#prPw"); if (pw.value.length < 8) { pw.closest(".field").classList.add("invalid"); return; }
        pw.closest(".field").classList.remove("invalid");
        const b = e.target.querySelector("[type=submit]"); btn(b, "loading"); const r = await api.setPassword(pw.value); btn(b, r.ok ? "success" : "error", 1600); if (r.ok) pw.value = "";
      });
    }
  };

  if (window.NX_MORE) Object.assign(LOAD, window.NX_MORE({ acct: () => acct }));
  const oldClass = LOAD.class; LOAD.class = async () => { await oldClass(); if (LOAD.parents) LOAD.parents(); };

  function paintHead() {
    $("#meName").textContent = acct.name || "Student"; $("#meCode").textContent = acct.code;
    $("#mePlan").textContent = acct.plan.name + " plan" + (acct.classes.length ? " · " + acct.classes.map((c) => c.teacher).join(", ") : "");
    $("#meAv").textContent = initials(acct.name);
  }

  async function start() {
    acct = await api.account().catch(() => null);
    if (!acct) { show("signin"); inForm.hidden = location.hash === "#reset" && api.live; return; }
    if (acct.role === "parent") { location.replace("/parent"); return; }
    if (acct.role !== "student") { show("staff"); $("#staffLink").href = C.ADMIN_URL; return; }
    subjects = await api.subjects().catch(() => []);
    show("app"); paintHead(); tab();
  }
  if (!(await user()) && location.hash !== "#reset") { show("signin"); } else if (location.hash !== "#reset") start();
})();
