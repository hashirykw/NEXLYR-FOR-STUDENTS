/* Student portal. */
(async function () {
  const { api, $, $$, esc, date, ago, rs, btn, toast, user, dropZone, subjectLabel, C } = window.NX, K = window.NX_CARDS, D = window.NX_DASH;
  const show = (id) => ["signin", "staff", "app"].forEach((k) => ($("#" + k).hidden = k !== id));
  let acct = null, subjects = [];

  document.addEventListener("click", async (e) => { if (e.target.closest("[data-signout]")) { await api.signOut(); location.href = "/portal"; } });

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
  const TABS = ["overview", "courses", "lectures", "progress", "planner", "work", "live", "checks", "notes", "billing", "class", "profile"];
  const GROUPS = [["", [["overview", "Home", "home"], ["courses", "Courses", "courses"], ["lectures", "Recordings", "play"], ["check", "Paper checker", "check", "/check"], ["checks", "Reports", "reports"], ["progress", "Progress", "stats"]]], ["This week", [["planner", "Planner", "planner"], ["work", "Assignments", "work"], ["live", "Live classes", "live"], ["notes", "Notes", "notes"]]], ["Account", [["class", "Class and parents", "people"], ["billing", "Plan and billing", "card"], ["profile", "Profile", "user"]]]];
  api.live && (async () => { for (let i = 0; i < 40 && $("#app").hidden; i++) await new Promise((r) => setTimeout(r, 500)); if ($("#app").hidden || await api.emailOk()) return; const c = $("#cfm"), a = await api.account().catch(() => null); if (!a || a.role !== "student") return; c.hidden = false; window.NX_CONFIRM(c, { email: a.email, done: () => setTimeout(() => (c.hidden = true), 2600) }); })();
  try { const T = (JSON.parse(localStorage.getItem("nx-today")) || {}).d || {}, C = JSON.parse(localStorage.getItem("nx-cards")) || {}, d = new Date(), f = () => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`, done = !!T[f()]; let n = 0; if (!done) d.setDate(d.getDate() - 1); while (T[f()]) { n++; d.setDate(d.getDate() - 1); } if (n) $("#dlyS").textContent = n; if (done) $("#dly small").textContent = "Done. Next one tomorrow"; const u = Object.values(C).filter((c) => c.s < 5 && c.due <= Date.now()).length; if (u) $("#dlyC").textContent = `${u} due today`; } catch (e) {}
  const loaded = {}; let rail = null;
  function tab() {
    const [raw, sub] = location.hash.slice(1).split("/"), t = TABS.includes(raw) ? raw : "overview";
    TABS.forEach((k) => { $("#t-" + k).hidden = k !== t; }); rail.mark(t); if (t === "courses") loaded.courses = false; if (sub === undefined && loaded.was !== t) scrollTo({ top: 0 }); loaded.was = t;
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

  // courses are built from three lists once, and again after something was watched
  let lib = null; const library = async () => lib || (lib = await Promise.all([api.lectures(), api.notes({}), api.progress()].map((x) => x.catch(() => []))).then(([l, n, p]) => { const C = D.courses(l, n, p, subjects), mine = new Set((acct.classes || []).map((c) => c.slug)); return C.filter((c) => c.total || [...mine].some((s) => c.key.endsWith("-" + s))); }));
  document.addEventListener("nx:watched", () => setTimeout(() => { lib = null; ["overview", "courses", "lectures"].forEach((k) => (loaded[k] = false)); if (!$("#app").hidden) tab(); }, 900));
  document.addEventListener("click", async (e) => { const b = e.target.closest("[data-lec]"), n = e.target.closest("[data-note]"); if (b && !b.disabled) { const id = +b.dataset.lec, l = (await library()).flatMap((c) => c.lectures).find((x) => x.id === id) || {}; window.NX_PLAYER.open(id, `${acct.code}, ${acct.phone || acct.email}`, l.done ? 0 : l.pos); } else if (n && !n.disabled) location.href = "/notes?open=" + n.dataset.note; });

  const LOAD = {
    async overview() {
      const el = $("#t-overview"), h = new Date().getHours(), first = (acct.name || "there").split(" ")[0], p = acct.plan, left = Math.max(0, p.checks_limit - acct.checks_used), iso = new Date().toLocaleDateString("en-CA");
      el.innerHTML = `<div class="d-view"><header class="ds-top"><div><h1>${h < 5 ? "Still up" : h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"}, ${esc(first)}.</h1><p id="hSay">Getting your day ready.</p></div><div class="row"><a class="btn btn-primary" href="/check">Check a paper</a><a class="btn btn-line" href="#planner">Plan my week</a></div></header>
        <section class="dp" id="hStats"></section>
        <div class="dg"><section class="dp s4" id="hToday"><header><h2>Today</h2><a class="link" href="#planner">Planner</a></header><div class="sk" style="height:120px"></div></section><section class="dp ik s4 d-next" id="hNext"><div class="sk" style="height:120px;opacity:.2"></div></section><section class="dp s4" id="hPlan"><header><h2>Papers checked</h2><a class="link" href="#billing">${esc(p.name)} plan</a></header><div style="display:flex;gap:20px;align-items:center;flex-wrap:wrap">${D.gauge((left / Math.max(1, p.checks_limit)) * 100, left, "left")}<p style="flex:1 1 130px">${acct.checks_used} of ${p.checks_limit} used this month.${p.ends_at ? ` Active until ${esc(date(p.ends_at))}.` : ""}${left < 4 ? ' <a class="link" href="#billing">Get more</a>' : ""}</p></div></section></div>
        <section id="hKeep"></section>
        <div class="dg"><section class="dp s7"><header><h2>Latest reports</h2><a class="link" href="#checks">See all</a></header><div id="hRep"><div class="sk" style="height:150px"></div></div></section><section class="dp s5"><header><h2>Updates</h2></header><div id="hUps"></div></section></div></div>`;
      D.stats($("#hStats"), { load: api.stats, title: "How it's going", none: D.empty("Your graph starts with one answer.", "Mark a question, finish a planned task or watch a lecture, and it appears here.", '<a class="btn btn-line btn-sm" href="/check">Mark my first answer</a>') });
      const ok = (r) => { if (r.error) throw r.error; return r.data; }, [tasks, work, subs, live, lec, pro, checks, nots] = await Promise.all([api.live ? api.db.from("planner_tasks").select("*").eq("day", iso).order("id").then(ok) : [], api.live ? api.db.from("assignments").select("id, title, due_at").gt("due_at", new Date(Date.now() - 6048e5).toISOString()).order("due_at").limit(20).then(ok) : [], api.live ? api.db.from("submissions").select("assignment_id").then(ok) : [], api.live ? api.rpc("my_live") : [], api.lectures(), api.progress(), api.checks(), api.notifications()].map((x) => Promise.resolve(x).catch(() => [])));
      const todo = work.filter((w) => !subs.some((s) => s.assignment_id === w.id)), open = tasks.filter((x) => !x.done_at), soon = todo[0], next = live.find((l) => new Date(l.starts_at).getTime() + l.duration_min * 6e4 > Date.now());
      rail.count("work", todo.length); rail.count("live", live.filter((l) => l.open).length);
      const n = (k, w) => `${k} ${w}${k === 1 ? "" : "s"}`; $("#hSay").textContent = [open.length ? `${n(open.length, "task")} left today` : tasks.length ? "Today's tasks are done" : "", soon ? `${new Date(soon.due_at) < new Date() ? `${soon.title} is overdue` : `${soon.title} is due ${new Date(soon.due_at).toLocaleDateString("en-GB", { weekday: "long" })}`}` : ""].filter(Boolean).join(". ") + (open.length || tasks.length || soon ? "." : "Nothing due today. A good day to mark an old answer.");
      const paintToday = () => { $("#hToday").innerHTML = `<header><h2>Today</h2><a class="link" href="#planner">Planner</a></header>${tasks.length ? `<div class="d-todo">${tasks.map((x) => `<label><input type="checkbox" data-task="${x.id}" ${x.done_at ? "checked" : ""}><span><b>${esc(x.title)}</b></span><small>${x.minutes} min</small></label>`).join("")}</div>` : D.empty("Nothing planned.", "Two small tasks beat one big one.", '<a class="btn btn-line btn-sm" href="#planner">Add a task</a>')}${soon ? `<a class="d-row" href="#work">${D.ic("work")}<span><b>${esc(soon.title)}</b><small>Due ${esc(date(soon.due_at, { weekday: "short", day: "numeric", month: "short" }))}</small></span>${D.ic("arrow").replace('class="di"', 'class="di" style="background:none"')}</a>` : ""}`; }; paintToday();
      $("#hToday").onchange = async (e) => { const x = tasks.find((y) => y.id === +e.target.dataset.task); if (!x) return; x.done_at = e.target.checked ? new Date().toISOString() : null; window.NX_SOUND && NX_SOUND(e.target.checked ? "tick" : "off"); const { error } = await api.db.from("planner_tasks").update({ done_at: x.done_at }).eq("id", x.id); if (error) { x.done_at = null; paintToday(); toast("That didn't save. Try again."); } };
      const N = $("#hNext"); clearInterval(N._t); if (next) { const at = new Date(next.starts_at), tick = () => { if (!N.isConnected) return clearInterval(N._t); const s = (at - Date.now()) / 1000, c = $(".cd2", N); if (c) c.textContent = s <= 0 ? "On now" : s > 86400 ? `${Math.ceil(s / 86400)} days` : `${String(Math.floor(s / 3600)).padStart(2, "0")}:${String(Math.floor((s / 60) % 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`; }; N.innerHTML = `<div><p>Next live class</p><h2>${esc(next.title)}</h2><p>${esc(next.teacher)}, ${esc(at.toLocaleString("en-GB", { weekday: "long", hour: "numeric", minute: "2-digit", hour12: true }))}</p></div><div class="cd2" role="timer" aria-live="off"></div><a class="btn" href="#live">${next.open ? "Join class" : "See the timetable"}</a>`; tick(); N._t = setInterval(tick, 1000); }
      else N.innerHTML = `<div><h2>${acct.classes.length ? "No class booked." : "Learn with a teacher."}</h2><p>${acct.classes.length ? "When your teacher adds one, the countdown starts here." : "Join a class to get live lessons, set work and their recordings."}</p></div><a class="btn" href="${acct.classes.length ? "#lectures" : "#class"}">${acct.classes.length ? "Watch a recording" : "Enter a class code"}</a>`;
      const C = D.courses(lec, [], pro, subjects).filter((c) => c.next || c.pct).slice(0, 3); $("#hKeep").innerHTML = C.length ? `<header class="ds-top" style="margin-bottom:16px"><h2>${C.some((c) => c.pct) ? "Carry on learning" : "Start a course"}</h2><a class="link" href="#courses">All courses</a></header><div class="d-grid">${C.map(D.courseCard).join("")}</div>` : "";
      const done = checks.filter((c) => c.status === "done").slice(0, 5), labs = await Promise.all(done.map((c) => subjectLabel(c.subject_id)));
      $("#hRep").innerHTML = done.length ? done.map((c, i) => { const p = Math.round((c.marks_awarded / c.max_marks) * 100); return `<a class="d-row" href="/report?id=${esc(c.id)}"><span class="d-mini">${D.ring(p / 100, 46, 5)}<b>${p}</b></span><span><b>${esc(labs[i])}</b><small>${esc([c.question_label || c.paper, date(c.created_at, { day: "numeric", month: "short" })].filter(Boolean).join(", "))}</small></span><span class="n">${esc(c.marks_awarded)} / ${esc(c.max_marks)}</span></a>`; }).join("") : D.empty("No reports yet.", "Send one paper and the full report is saved here.", '<a class="btn btn-line btn-sm" href="/check">Check a paper</a>');
      const ups = [...(acct.pending_payments ? [{ title: "Payment slip under review", body: "Your plan starts when it's confirmed.", created_at: new Date().toISOString() }] : []), ...nots];
      $("#hUps").innerHTML = ups.length ? ups.slice(0, 5).map((x) => `<div class="d-row">${D.ic("bell")}<span><b>${esc(x.title)}</b><small>${x.body ? esc(x.body) + " " : ""}${esc(ago(x.created_at))}</small></span></div>`).join("") : D.empty("All quiet.", "Teacher comments, new recordings and payment confirmations land here.");
      api.readNotifications(nots.filter((x) => !x.read_at).map((x) => x.id));
    },
    async courses() {
      const el = $("#t-courses"), key = location.hash.split("/")[1]; if (!lib) el.innerHTML = '<div class="d-grid"><div class="sk" style="height:260px"></div><div class="sk" style="height:260px"></div><div class="sk" style="height:260px"></div></div>'; const L = await library(), c = key && L.find((x) => x.key === key);
      if (c) { el.innerHTML = `<div class="d-view">${D.coursePage(c)}</div>`; scrollTo({ top: 0 }); return; }
      el.innerHTML = `<div class="d-view"><header class="ds-top"><div><h1>Courses</h1><p>Each one is a subject with a teacher: the recordings in order, the notes beside them, and how far you've got.</p></div></header>${L.length ? `<div class="d-grid">${L.map(D.courseCard).join("")}</div>` : D.empty("No courses yet.", "Courses appear when a teacher publishes recordings or notes. Have a class code? Use it to unlock your teacher's course.", '<a class="btn btn-line btn-sm" href="#class">Enter a class code</a>')}</div>`;
    },
    async lectures() {
      const el = $("#t-lectures"), L = await library(), all = L.flatMap((c) => c.lectures.map((l) => ({ ...l, code: c.code, level: c.level, key: c.key, tone: c.tone, sub: `${c.name}, ${c.teacher}` }))); let f = "all", q = "";
      const list = () => { const M = all.filter((l) => (f === "all" || (f === "go" ? l.seen && !l.done : f === "new" ? !l.seen : l.done)) && (!q || `${l.title} ${l.topic || ""} ${l.sub}`.toLowerCase().includes(q))); $("#recs").innerHTML = M.length ? `<div class="d-grid">${M.map(D.recTile).join("")}</div>` : D.empty(q ? "Nothing matches that." : f === "go" ? "Nothing half watched." : f === "done" ? "None finished yet." : "No recordings yet.", q ? "Try the topic, or the subject's name." : "Recordings from your teachers show up here."); };
      el.innerHTML = `<div class="d-view"><header class="ds-top"><div><h1>Recordings</h1><p>${acct.plan.lectures || acct.classes.length ? "Every lecture you can watch. We remember where you stopped." : 'Recordings open on the Student and Pro plans, or in your teacher\'s class. <a class="link" href="#billing">See plans</a>'}</p></div></header><div class="d-find"><label class="sr" for="rq">Search recordings</label><input class="input" id="rq" type="search" placeholder="Search a topic, e.g. electricity"><div class="d-seg" role="group" aria-label="Show">${[["all", "All"], ["go", "Half watched"], ["new", "New"], ["done", "Finished"]].map(([k, t]) => `<button type="button" data-f="${k}" aria-pressed="${k === f}">${t}</button>`).join("")}</div></div><div id="recs"></div></div>`; list();
      $("#rq").oninput = (e) => { q = e.target.value.trim().toLowerCase(); list(); }; $$("[data-f]", el).forEach((b) => (b.onclick = () => { f = b.dataset.f; $$("[data-f]", el).forEach((x) => x.setAttribute("aria-pressed", x === b)); list(); }));
    },
    async progress() {
      const el = $("#t-progress"); el.innerHTML = `<div class="d-view"><header class="ds-top"><div><h1>Progress</h1><p>Your marks, your hours and the subjects that need you most.</p></div><div class="row no-print"><button class="btn btn-line" type="button" id="prP">Print this report</button></div></header><section class="dp" id="prS"></section><div class="dg"><section class="dp s7"><header><h2>By subject, weakest first</h2></header><div id="prB"></div></section><section class="dp s5"><header><h2>Days you showed up</h2></header><div id="prH"></div></section><section class="dp s7"><header><h2>Class tests</h2></header><div id="prT"></div></section><section class="dp s5"><header><h2>Attendance</h2></header><div id="prA"></div></section></div></div>`;
      D.stats($("#prS"), { load: api.stats, title: "Overall", after: (s) => { $("#prB").innerHTML = s.subjects.length ? D.bars(s.subjects) : D.empty("No marks in this period.", "Mark one answer in a subject and it joins this list."); $("#prH").innerHTML = D.heat(s.heat, s.today); } });
      const ok = (r) => { if (r.error) throw r.error; return r.data; }, [T, A] = api.live ? await Promise.all([api.db.from("test_marks").select("*").order("on_date", { ascending: false }).limit(8).then(ok), api.db.from("attendance").select("status").order("on_date", { ascending: false }).limit(60).then(ok)].map((x) => x.catch(() => []))) : [[], []], c = (s) => A.filter((x) => x.status === s).length;
      $("#prT").innerHTML = T.length ? T.map((x) => `<div class="d-row">${D.ic("reports")}<span><b>${esc(x.title)}</b><small>${esc(date(x.on_date, { day: "numeric", month: "short" }))}${x.comment ? `. ${esc(x.comment)}` : ""}</small></span><span class="n">${+x.marks} / ${x.max_marks}</span></div>`).join("") : D.empty("No class tests yet.", "Your teacher's test marks show up here.");
      $("#prA").innerHTML = A.length ? `<div style="display:flex;gap:24px;align-items:center;flex-wrap:wrap">${D.gauge(Math.round(((c("present") + c("late")) / A.length) * 100), Math.round(((c("present") + c("late")) / A.length) * 100) + "%", "present")}<p>${c("present")} on time, ${c("late")} late and ${c("absent")} missed in your last ${A.length} classes.</p></div>` : D.empty("No classes recorded yet.", "Joining a live class signs the register for you.");
      $("#prP").onclick = () => print();
    },
    async checks() { $("#checksTable").innerHTML = await checksTable(await api.checks().catch(() => [])); },
    async notes() {
      const ns = (await api.notes({}).catch(() => [])).filter((n) => !n.locked && n.visibility === "members");
      $("#myNotes").innerHTML = ns.length ? ns.map((n) => K.noteRow(n, subjects.find((s) => s.id === n.subject_id))).join("")
        : `<li class="empty">${acct.plan.id === "free" && !acct.classes.length ? "Members-only notes unlock on the Student and Pro plans, or in your teacher's class. Free notes are always in the library." : "No members-only notes yet. Free notes are always in the library."}</li>`;
    },
    async billing() {
      const p = acct.plan;
      $("#bPlan").textContent = p.name + (p.source === "class" ? " (your teacher's class)" : "");
      $("#bPlanSub").textContent = p.ends_at ? `Active until ${date(p.ends_at)}. Renew any time; it adds on to the end.` : p.id === "free" ? "3 papers a month, questions up to 10 marks." : "";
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
          : `<div class="empty">You're not in a class. If your teacher is on YourExaminer, ask for their class code.</div>`;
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
    if (rail) rail.destroy(); const p = acct.plan, left = Math.max(0, p.checks_limit - acct.checks_used);
    rail = D.shell({ side: $("#side"), groups: GROUPS, bar: ["overview", "courses", "check", "planner"], me: { name: acct.name || "Student", sub: `${acct.code}, ${left} paper${left === 1 ? "" : "s"} left`, used: left, limit: p.checks_limit }, foot: '<div class="ds-foot"><button type="button" data-signout>Sign out</button></div>' });
    if (loaded.was) rail.mark(loaded.was);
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
