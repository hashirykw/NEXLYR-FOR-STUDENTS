/* The quick checker: on the home page and at the top of the paper checker page. <div data-free></div> is all a page needs.
   Without an account it gives a few papers and then locks. Signed in, the same card uses the student's own plan. */
(function () {
  const box = document.querySelector("[data-free]"); if (!box) return;
  const C = window.NX_CONFIG || {}, URLF = C.SUPABASE_URL + "/functions/v1/free", KEEP = "nx-guest", onCheck = /^\/check/.test(location.pathname);
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  let signed = false; try { signed = (localStorage.getItem("nx-students-auth") || "").length > 40; } catch (e) {}
  if (signed && onCheck) { const s = box.closest("section"); if (s) s.remove(); const h = document.getElementById("fullH"); if (h) h.remove(); return; }   // the full checker under it is theirs

  // ── who is this: a random token this browser keeps, and the details once they are given
  const rnd = (n) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => b.toString(16).padStart(2, "0")).join("");
  let me = {}; try { me = JSON.parse(localStorage.getItem(KEEP)) || {}; } catch (e) {} if (!me.t || me.t.length < 32) me.t = rnd(24);
  const save = () => { try { localStorage.setItem(KEEP, JSON.stringify(me)); } catch (e) {} };
  const device = () => { const K = "nx-device"; let v = null; try { v = localStorage.getItem(K); } catch (e) {} v = v || (document.cookie.match(/(?:^|; )nx-device=([a-z0-9-]{16,60})/) || [])[1] || rnd(16); try { localStorage.setItem(K, v); } catch (e) {} return v; };
  const call = (b) => fetch(URLF, { method: "POST", headers: { "Content-Type": "application/json", apikey: C.SUPABASE_KEY }, body: JSON.stringify(b) }).then((r) => r.json());
  const SUBS = window.NX_SUBJECTS ? window.NX_SUBJECTS.map((s) => ({ level: s[0], code: s[1], name: s[2] })) : ((window.NX_DEMO || {}).subjects || []).map((s) => ({ level: s.level, code: s.code, name: s.name }));

  const I = { up: '<path d="M12 16V4m0 0L7 9m5-5 5 5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>', cam: '<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="3.6"/>', lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', go: '<path d="M5 12h14M13 6l6 6-6 6"/>', dn: '<path d="m6 9 6 6 6-6"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', plus: '<path d="M12 5v14M5 12h14"/>' }, ic = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
  const LV = [["q", "Quick", "Fast. Good for short answers.", 30], ["b", "Balanced", "Decides close marks the way an examiner would.", 55], ["d", "Deep", "The strictest, with the most detail.", 90]], MARKS = [5, 10, 25, 40, 80];
  box.innerHTML = `<div class="fc" data-mode="${signed ? "plan" : "guest"}"><header class="fc-h"><p class="fc-hi"></p><div class="fc-left" aria-live="polite"><span class="fc-pips" aria-hidden="true"></span><b></b></div><a class="fc-more" href="/plans">Get more usage${ic("go")}</a></header>
  <div class="fc-w"><form class="fc-b" novalidate><div class="fc-g">
    <section class="fc-a"><h3><i>1</i>Your answer</h3>
      <div class="fc-drop" data-drop><div class="fc-e"><span class="fc-pg" aria-hidden="true"><i></i><i></i><i>${ic("up")}</i></span><b>Add your pages</b><small data-cap></small><p><button type="button" class="fc-k" data-files>${ic("up")}Choose files</button><button type="button" class="fc-k alt" data-cam>${ic("cam")}Take a photo</button></p></div><ul class="fc-th" hidden></ul></div>
      <textarea class="fc-t" name="answer" rows="9" maxlength="20000" placeholder="Write your answer as you would in the exam." aria-label="Your answer" hidden></textarea>
      <div class="fc-o"><button type="button" class="fc-u" data-type>Type it instead</button><label class="fc-s" data-inph><input type="checkbox" name="inph" checked><i></i><span>The question is in my photos</span></label></div>
      <textarea class="fc-t q" name="question" rows="3" maxlength="20000" placeholder="Paste or type the question." aria-label="The question" hidden></textarea>
      <input type="file" data-in accept="image/*,application/pdf" multiple hidden><input type="file" data-incam accept="image/*" capture="environment" hidden></section>
    <section class="fc-c"><div><h3><i>2</i>Subject</h3><div class="fc-sb"><button type="button" class="fc-sel" aria-haspopup="listbox" aria-expanded="false"><span>Choose your subject</span>${ic("dn")}</button><div class="fc-pop" hidden><input type="search" placeholder="Type a name or code" aria-label="Find your subject" autocomplete="off"><ul role="listbox" aria-label="Subjects"></ul></div></div></div>
      <div><h3><i>3</i>Marked out of</h3><div class="fc-m" role="group" aria-label="Total marks">${MARKS.map((m) => `<button type="button" data-m="${m}" aria-pressed="false">${m}</button>`).join("")}<input type="number" name="max" min="1" max="300" inputmode="numeric" placeholder="Other" aria-label="Other total"></div></div>
      <div><h3><i>4</i>Accuracy</h3><div class="fc-z" role="radiogroup" aria-label="Accuracy" data-z="b"><span aria-hidden="true"><u></u></span>${LV.map(([k, n]) => `<button type="button" role="radio" data-z="${k}" aria-checked="${k === "b"}"><i>${k === "d" ? ic("lock") : ""}</i><b>${n}</b></button>`).join("")}</div><p class="fc-zt"></p></div></section></div>
    <section class="fc-d" hidden><div class="fc-df"><h3>Who is this paper from?</h3><div><label>Name<input name="name" autocomplete="name" maxlength="60"></label><label>Phone<input name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="24" placeholder="0300 1234567"></label><label>Email<input name="email" type="email" inputmode="email" autocomplete="email" maxlength="120"></label></div></div><p class="fc-as" hidden></p></section>
    <input class="fc-hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
    <p class="fc-er" role="alert" hidden></p>
    <footer class="fc-f"><button type="submit" class="fc-go"><span>Check my paper</span><i>${ic("go")}</i><u></u></button><p data-fine></p></footer></form>
    <div class="fc-lock" hidden><span>${ic("lock")}</span><h3></h3><p></p><div><a class="fc-go" href="/plans"><span>Unlock now</span><i>${ic("go")}</i></a><a class="fc-k" href="/join" data-reg>Register</a></div><a class="fc-in" href="/portal" data-reg>I have an account</a></div></div>
  <section class="fc-l" hidden><h3>Your papers</h3><ol></ol></section></div>`;

  const $ = (q) => box.querySelector(q), $$ = (q) => [...box.querySelectorAll(q)], f = $("form"), card = $(".fc");
  let files = [], typed = false, sub = null, max = 0, z = "b", left = 3, limit = 3, on = false, papers = [], busy = false, known = !!(me.name && me.phone && me.email), api = null, plan = null, deep = false, cap = 4, ids = {}, poll = 0;
  try { const s = JSON.parse(localStorage.getItem("nx-last-subject") || "null"); if (s) sub = SUBS.find((x) => x.level === s[0] && x.code === s[1]) || null; } catch (e) {}
  const first = (n) => String(n || "").trim().split(/\s+/)[0].slice(0, 18);

  // ── painting
  function head() {
    const n = signed ? plan && plan.name : me.name; $(".fc-hi").textContent = n ? `Hi ${first(n)}. ${left ? "What are we checking today?" : "You've been busy."}` : "Send a paper. See every mark you lost.";
    $(".fc-left b").textContent = `${left} of ${limit} left`; $(".fc-pips").innerHTML = limit <= 6 ? Array.from({ length: limit }, (_, i) => `<i class="${i < left ? "on" : ""}"></i>`).join("") : `<em><i style="width:${(left / limit) * 100}%"></i></em>`;
    const out = left < 1, L = $(".fc-lock"); card.classList.toggle("out", out); L.hidden = !out; f.inert = out; if (out) { L.querySelector("h3").textContent = `You've used your ${limit} papers.`; L.querySelector("p").textContent = signed ? "Get more usage now, or wait for next month." : "Get more usage to send the next one. Your reports stay here."; L.querySelectorAll("[data-reg]").forEach((a) => (a.hidden = signed)); }
    $("[data-cap]").textContent = `Photos or a PDF, up to ${cap} pages`;
  }
  const ready = () => (typed ? f.answer.value.trim().length > 1 : files.length > 0);
  function paint() {
    $(".fc-drop").hidden = typed; f.answer.hidden = !typed; $("[data-type]").textContent = typed ? "Add photos instead" : "Type it instead"; $("[data-inph]").hidden = typed; f.question.hidden = !typed && f.inph.checked;
    $(".fc-e").hidden = files.length > 0; const T = $(".fc-th"); T.hidden = !files.length;
    T.innerHTML = files.map((x, i) => `<li>${x.u ? `<img src="${x.u}" alt="Page ${i + 1}">` : `<span>PDF<small>${x.n > 1 ? x.n + " pages" : "1 page"}</small></span>`}<button type="button" data-rm="${i}" aria-label="Remove page ${i + 1}">${ic("x")}</button></li>`).join("") + (pages() < cap ? `<li class="add"><button type="button" data-files>${ic("plus")}<small>Add a page</small></button></li>` : "");
    $(".fc-sel span").innerHTML = sub ? `${esc(sub.name)}<small>${sub.level === "A" ? "A Level" : "O Level"} ${esc(sub.code)}</small>` : "Choose your subject"; $(".fc-sel").classList.toggle("on", !!sub);
    $$("[data-m]").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.m === max))); $(".fc-z").dataset.z = z; $$(".fc-z button").forEach((b) => { b.setAttribute("aria-checked", String(b.dataset.z === z)); const lk = shut(b.dataset.z); b.classList.toggle("lk", lk); b.querySelector("i").innerHTML = lk ? ic("lock") : ""; }); $(".fc-zt").textContent = LV.find((x) => x[0] === z)[2];
    const d = $(".fc-d"); if (!signed && ready()) d.hidden = false; $(".fc-df").hidden = known; $(".fc-as").hidden = !known; if (known) $(".fc-as").innerHTML = `Sending as <b>${esc(me.name)}</b>, ${esc(me.email)} <button type="button" class="fc-u" data-chg>Change</button>`;
  }
  const shut = (k) => (signed ? k !== "q" && !deep : k === "d"), pages = () => files.reduce((a, x) => a + x.n, 0);
  const say = (t, el) => { const e = $(".fc-er"); e.hidden = !t; e.innerHTML = t || ""; if (el) { el.classList.add("bad"); (el.matches("input,textarea,button") ? el : el.querySelector("button,input") || el).focus({ preventScroll: true }); el.scrollIntoView({ block: "center", behavior: "smooth" }); } };
  const stage = (s) => { const L = { received: [22, "In line"], marking: [52, "Being read"], checking: [80, "Being marked"] }; return L[s] || [10, "Sent"]; };
  function list() {
    const S = $(".fc-l"); S.hidden = !papers.length; S.querySelector("ol").innerHTML = papers.slice(0, 5).map((c) => { const s = c.subjects || ids[c.subject_id] || {}, t = new Date(c.created_at).toLocaleString([], { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }), ok = c.status === "done", no = c.status === "failed", [w, n] = stage(c.status);
      return `<li class="${ok ? "ok" : no ? "no" : "go"}"><div><b>${esc(s.name || "Paper")}</b><small>${esc(t)}</small></div>${ok ? `<strong>${esc(c.marks_awarded)}<i>/${esc(c.max_marks)}</i></strong><a class="fc-k" href="/report?${signed ? "id" : "g"}=${esc(c.id)}">Open the report</a>` : no ? "<p>This one came back unmarked, so it wasn't counted. Send clearer photos.</p>" : `<p>${on ? `<span class="fc-pr"><i style="width:${w}%"></i></span>${n}` : "It's with us. Your mark shows up here."}</p>`}</li>`; }).join("");
  }

  // ── adding pages: photos are made smaller here, so they send fast on mobile data
  const shrink = async (x) => { try { const b = await createImageBitmap(x), k = Math.min(1, 2000 / Math.max(b.width, b.height)), c = document.createElement("canvas"); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); c.getContext("2d").drawImage(b, 0, 0, c.width, c.height); const o = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.82)); return o || null; } catch (e) { return /^image\/(jpeg|png|webp)$/.test(x.type) ? x : null; } };
  async function add(L) {
    say(""); for (const x of L) { const pdf = x.type === "application/pdf" || /\.pdf$/i.test(x.name); if (!pdf && !/^image\//.test(x.type)) { say("Only photos and PDFs, please."); continue; }
      let n = 1, b = x; if (pdf) { if (x.size > 19e6) { say("That PDF is over 19 MB. Send photos of the pages instead."); continue; } try { n = ((await x.text()).match(/\/Type\s*\/Page(?![a-zA-Z])/g) || []).length || 1; } catch (e) {} } else { b = await shrink(x); if (!b) { say("That photo didn't open. Try taking it again."); continue; } }
      if (pages() + n > cap) { say(cap === 4 ? `A paper can be up to ${cap} pages here. <a href="/plans">Get more usage</a> for longer ones.` : `A paper can be up to ${cap} pages.`); break; }
      files.push({ b, n, u: pdf ? "" : URL.createObjectURL(b), name: pdf ? "answer.pdf" : "page.jpg" }); } paint(); }
  const pick = $("[data-in]"), cam = $("[data-incam]"); [pick, cam].forEach((i) => (i.onchange = () => { add([...i.files]); i.value = ""; }));
  const D = $(".fc-drop"); ["dragenter", "dragover"].forEach((n) => D.addEventListener(n, (e) => { e.preventDefault(); D.classList.add("over"); })); ["dragleave", "drop"].forEach((n) => D.addEventListener(n, () => D.classList.remove("over"))); D.addEventListener("drop", (e) => { e.preventDefault(); add([...e.dataTransfer.files]); });
  box.addEventListener("paste", (e) => { const L = [...(e.clipboardData ? e.clipboardData.files : [])]; if (L.length && !typed) { e.preventDefault(); add(L); } });

  // ── subject list
  const pop = $(".fc-pop"), sel = $(".fc-sel"), find = pop.querySelector("input"), ul = pop.querySelector("ul"); let at = 0, shown = [];
  const opts = () => { const w = find.value.trim().toLowerCase(); shown = SUBS.filter((s) => `${s.name} ${s.code} ${s.level === "A" ? "a level as" : "o level"}`.toLowerCase().includes(w)); at = Math.min(at, Math.max(0, shown.length - 1)); ul.innerHTML = shown.map((s, i) => `<li role="option" data-i="${i}" aria-selected="${i === at}"><b>${esc(s.name)}</b><small>${s.level === "A" ? "A Level" : "O Level"} ${esc(s.code)}</small></li>`).join("") || '<li class="none">No subject matches. Try its code.</li>'; const c = ul.children[at]; if (c) c.scrollIntoView({ block: "nearest" }); };
  const shutPop = () => { pop.hidden = true; sel.setAttribute("aria-expanded", "false"); }, take = (i) => { if (!shown[i]) return; sub = shown[i]; try { localStorage.setItem("nx-last-subject", JSON.stringify([sub.level, sub.code])); } catch (e) {} sel.classList.remove("bad"); shutPop(); say(""); paint(); sel.focus({ preventScroll: true }); };
  sel.onclick = () => { if (!pop.hidden) return shutPop(); pop.hidden = false; sel.setAttribute("aria-expanded", "true"); find.value = ""; at = 0; opts(); if (matchMedia("(hover:hover)").matches) find.focus({ preventScroll: true }); };
  find.oninput = () => { at = 0; opts(); }; ul.onclick = (e) => { const l = e.target.closest("[data-i]"); if (l) take(+l.dataset.i); };
  pop.onkeydown = (e) => { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); at = Math.max(0, Math.min(shown.length - 1, at + (e.key === "ArrowDown" ? 1 : -1))); opts(); } else if (e.key === "Enter") { e.preventDefault(); take(at); } else if (e.key === "Escape") { e.stopPropagation(); shutPop(); sel.focus(); } };
  document.addEventListener("pointerdown", (e) => { if (!pop.hidden && !e.target.closest(".fc-sb")) shutPop(); });

  // ── every other press
  f.addEventListener("click", (e) => { const t = e.target.closest("button,.fc-drop"); if (!t) return; const d = t.dataset;
    if (d.rm != null) { const x = files.splice(+d.rm, 1)[0]; if (x.u) URL.revokeObjectURL(x.u); paint(); } else if ("cam" in d) cam.click(); else if ("files" in d || (t === D && !files.length)) pick.click();
    else if ("type" in d) { typed = !typed; paint(); if (typed) f.answer.focus(); } else if (d.m) { max = +d.m; f.max.value = ""; $(".fc-m").classList.remove("bad"); paint(); } else if (t.getAttribute("role") === "radio") { if (shut(d.z)) { say(`${d.z === "d" ? "Deep" : "Balanced"} comes with a plan. <a href="/plans">See the plans</a>`); return; } say(""); z = d.z; paint(); } else if ("chg" in d) { known = false; ["name", "phone", "email"].forEach((k) => (f[k].value = me[k] || "")); paint(); } });
  f.addEventListener("input", (e) => { e.target.classList.remove("bad"); if (e.target === f.max) { max = +f.max.value || 0; $(".fc-m").classList.remove("bad"); paint(); } if (e.target === f.answer || e.target === f.inph) paint(); });
  $(".fc-z").addEventListener("keydown", (e) => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!k) return; const L = [...e.currentTarget.querySelectorAll("button")], i = L.indexOf(document.activeElement) + k; if (L[i]) { L[i].focus(); L[i].click(); } });

  // ── sending
  const WHY = { quota: () => { left = 0; head(); return ""; }, member: () => 'You already have an account. <a href="/portal">Sign in</a> and your own checker opens here.', busy: () => "A lot of papers came in today. Try again in a little while.", paused: (r) => esc(r.message || "Checking is paused for a short while. Try again soon."), many: () => `A paper can be up to ${cap} pages here.`, pages: (r) => `A paper can be up to ${r.limit || cap} pages on your plan.`, big: () => "Those files are too big together. Send fewer pages.", file: () => "One of those files isn't a photo or a PDF.", upload: () => "The pages didn't upload. Check your connection and try again.", name: () => "Add your name.", phone: () => "Check the phone number.", email: () => "Check the email address.", subject: () => "Choose your subject.", max_marks: () => "Add the total marks.", answer: () => "Add your answer first.", question: () => "Add the question too.", deep: () => 'You have no Balanced papers left this month. Choose Quick, or <a href="/plans">get more usage</a>.', confirm_email: () => 'Confirm your email first. The link is in your inbox, and in <a href="/portal">your portal</a>.', signin: () => '<a href="/portal">Sign in</a> again to send this.', slow_down: () => "That was quick. Wait a minute, then send the next one." };
  const IN = "(The question is on the same pages as the answer. Read it there first.)";
  function check() {
    if (!ready()) return [typed ? "Write your answer first." : "Add a photo or PDF of your answer.", typed ? f.answer : D]; if ((typed || !f.inph.checked) && f.question.value.trim().length < 3) return ["Add the question too, so it can be marked fairly.", f.question];
    if (!sub) return ["Choose your subject.", sel]; if (!(max >= 1 && max <= 300)) return ["Add the total marks for this paper.", $(".fc-m")]; if (signed || known) return null;
    const n = f.name.value.trim(), p = f.phone.value.replace(/\D/g, ""), m = f.email.value.trim(); if (n.length < 2) return ["Add your name.", f.name]; if (p.length < 10 || p.length > 15) return ["Add your phone number, with its code.", f.phone]; if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,24}$/i.test(m)) return ["Check your email address.", f.email]; return null;
  }
  const post = (fd) => new Promise((ok) => { const x = new XMLHttpRequest(); x.open("POST", URLF); x.setRequestHeader("apikey", C.SUPABASE_KEY); x.upload.onprogress = (e) => { if (e.lengthComputable) $(".fc-go u").style.width = Math.round((e.loaded / e.total) * 92) + "%"; }; x.onload = () => { try { ok(JSON.parse(x.responseText)); } catch (e) { ok({ ok: false, reason: "server" }); } }; x.onerror = () => ok({ ok: false, reason: "upload" }); x.send(fd); });
  f.addEventListener("submit", async (e) => { e.preventDefault(); if (busy) return; $$(".bad").forEach((x) => x.classList.remove("bad")); if (!signed && ready()) $(".fc-d").hidden = false; const b = check(); if (b) return say(b[0], b[1]); say("");
    busy = true; const go = f.querySelector(".fc-go"), lab = go.querySelector("span"); go.classList.add("on"); go.disabled = true; lab.textContent = "Sending"; let r; const depth = LV.find((x) => x[0] === z)[3], q = typed || !f.inph.checked ? f.question.value.trim() : "", ans = typed ? f.answer.value.trim() : "";
    try { if (signed) { const s = Object.values(ids).find((x) => x.level === sub.level && x.code === sub.code); r = await api.sendPaper({ subject_id: s && s.id, paper: "", question_label: "", max_marks: max, depth, pages: typed ? 0 : pages(), question: q || IN, mark_scheme: "", task: "", answer: ans }, { answer: typed ? [] : files.map((x) => new File([x.b], x.name, { type: x.b.type || "application/pdf" })), question: [] }); }
      else { if (!known) { me.name = f.name.value.trim(); me.phone = f.phone.value.trim(); me.email = f.email.value.trim(); save(); } const fd = new FormData(); for (const [k, v] of Object.entries({ do: "send", token: me.t, device: device(), name: me.name, phone: me.phone, email: me.email, page: location.pathname, level: sub.level, code: sub.code, max_marks: max, depth, question: q, question_in_photos: !q && !typed ? "1" : "", answer: ans, website: f.website.value })) fd.append(k, v); if (!typed) files.forEach((x) => fd.append("answer_file", x.b, x.name)); r = await post(fd); }
    } catch (x) { r = { ok: false, reason: "upload" }; }
    busy = false; go.disabled = false; go.classList.remove("on"); go.querySelector("u").style.width = "0"; lab.textContent = "Check my paper";
    if (!r || !r.ok) { if (r && /^(name|phone|email)$/.test(r.reason)) { known = false; ["name", "phone", "email"].forEach((k) => (f[k].value = me[k] || "")); paint(); } const t = ((WHY[r && r.reason]) || (() => "Something went wrong. Nothing was lost, so try again."))(r || {}); if (t) say(t); return; }
    if (!signed) known = true; files.forEach((x) => x.u && URL.revokeObjectURL(x.u)); files = []; f.answer.value = ""; f.question.value = ""; if (r.used != null) { left = Math.max(0, r.limit - r.used); limit = r.limit; } lab.textContent = "Sent"; go.classList.add("ok"); setTimeout(() => { go.classList.remove("ok"); lab.textContent = "Check my paper"; }, 2600);
    paint(); head(); await load(); const l = $(".fc-l"); if (!l.hidden) l.scrollIntoView({ block: "nearest", behavior: "smooth" }); });

  // ── how many are left, and the papers already sent
  const js = (u) => new Promise((ok, no) => { const s = document.createElement("script"); s.src = u; s.onload = ok; s.onerror = no; document.head.append(s); });
  async function load() {
    clearTimeout(poll); try {
      if (signed) { if (!window.NX) { if (!window.NX_DEMO) await js("/assets/js/demo-data.js"); await js("/assets/js/core.js"); } api = window.NX.api; const [a, m, S] = await Promise.all([api.account(), api.marking(), api.subjects()]); if (!a) { signed = false; card.dataset.mode = "guest"; return load(); } S.forEach((s) => (ids[s.id] = s)); plan = { name: a.name || a.full_name || "", id: a.plan.id }; limit = a.plan.checks_limit; left = Math.max(0, limit - a.checks_used); cap = a.plan.id === "free" ? 4 : 20; on = m.on; deep = !!m.deep_open; if (!load.n && !deep) z = "q"; load.n = 1; papers = await api.papers(); }
      else { const r = await call({ do: "status", token: me.t, device: device() }); if (r.ok) { left = r.left; limit = r.limit; on = r.on; papers = r.papers; if (r.name && !me.name) me.name = r.name; } }
    } catch (e) {} head(); paint(); list(); if (papers.some((c) => !/^(done|failed)$/.test(c.status))) poll = setTimeout(() => (document.hidden ? (poll = setTimeout(load, 30000)) : load()), on ? 15000 : 90000); }
  $("[data-fine]").innerHTML = signed ? "" : 'We use these to send your marks. Under 18? Ask a parent first. <a href="/privacy">Privacy</a>';
  head(); paint(); if ("IntersectionObserver" in window && !onCheck) { const o = new IntersectionObserver((e) => { if (e[0].isIntersecting) { o.disconnect(); load(); } }, { rootMargin: "900px 0px" }); o.observe(box); } else load();
})();
