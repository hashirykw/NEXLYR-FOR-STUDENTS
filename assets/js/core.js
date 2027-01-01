/* YourExaminer · shared behaviour and the data layer.
   NX.api.* talks to Supabase when assets/js/config.js has keys, otherwise to preview data (demo-data.js).
   Every page loads: config.js → demo-data.js → core.js → its own page script. The login library (vendor/supabase.js) is big, so it only loads when an account is involved. */
(function () {
  const C = window.NX_CONFIG || {};
  const live = !!(C.SUPABASE_URL && C.SUPABASE_KEY), KEY = "nx-students-auth";
  let dbp = null, userCache;
  const DB = () => dbp || (dbp = new Promise((ok, no) => { const make = () => { try { const c = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: KEY } }); c.auth.onAuthStateChange((_e, s) => { userCache = s ? s.user : null; paintAuth(); }); api.db = window.NX.db = c; ok(c); } catch (e) { no(e); } };
    if (window.supabase) return make(); const s = document.createElement("script"); s.src = "/assets/js/vendor/supabase.js"; s.onload = make; s.onerror = () => { dbp = null; no(new Error("network")); }; document.head.append(s); }));
  // is there an account on this device, or a sign-in link in the address?
  const known = () => { try { if (localStorage.getItem(KEY)) return true; } catch (e) {} return !!dbp || /access_token|refresh_token|type=recovery|error_code/.test(location.hash) || /[?&]code=/.test(location.search); };
  // public lists need no login library: one small request, and the built-in list if the server is slow or away
  const pub = async (path, body, back) => { const t = new AbortController(), k = setTimeout(() => t.abort(), 4000); try { const r = await fetch(`${C.SUPABASE_URL}/rest/v1/${path}`, { method: body ? "POST" : "GET", headers: { apikey: C.SUPABASE_KEY, Authorization: "Bearer " + C.SUPABASE_KEY, ...(body ? { "Content-Type": "application/json" } : {}) }, body: body && JSON.stringify(body), signal: t.signal }); if (!r.ok) throw new Error(r.status); return await r.json(); } catch (e) { if (back !== undefined) return back; throw e; } finally { clearTimeout(k); } };
  const D = window.NX_DEMO || {};

  // ───────── small helpers ─────────
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const date = (d, o) => d ? new Date(d).toLocaleDateString("en-GB", o || { day: "numeric", month: "short", year: "numeric" }) : "—";
  const ago = (d) => { const s = (Date.now() - new Date(d)) / 1000; return s < 60 ? "just now" : s < 3600 ? Math.floor(s / 60) + " min ago" : s < 86400 ? Math.floor(s / 3600) + " h ago" : date(d, { day: "numeric", month: "short" }); };
  const rs = (n) => n == null ? "—" : n === 0 ? "Free" : "Rs " + Number(n).toLocaleString("en-PK");
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const qs = (k) => new URLSearchParams(location.search).get(k);
  const pct = (a, b) => b ? Math.round((a / b) * 100) : 0;

  function btn(el, state, ms) {
    if (!el) return;
    if (!state) { el.removeAttribute("data-state"); el.disabled = false; return; }
    el.setAttribute("data-state", state); el.disabled = state === "loading";
    if (ms) setTimeout(() => btn(el, null), ms);
  }

  // ───────── toast (one at a time, never shifts layout) ─────────
  let toastBox = null;
  function toast(msg, action) {
    if (!toastBox) { toastBox = document.createElement("div"); toastBox.className = "toasts"; toastBox.setAttribute("aria-live", "polite"); document.body.appendChild(toastBox); }
    toastBox.innerHTML = "";
    const t = document.createElement("div"); t.className = "toast";
    t.innerHTML = `<span>${esc(msg)}</span>` + (action ? `<button type="button">${esc(action.label)}</button>` : "");
    if (action) t.querySelector("button").addEventListener("click", () => { action.run(); t.remove(); });
    toastBox.appendChild(t); requestAnimationFrame(() => t.classList.add("on"));
    setTimeout(() => { t.classList.remove("on"); setTimeout(() => t.remove(), 300); }, action ? 6000 : 3600);
  }

  // ───────── modal ─────────
  let lastFocus = null;
  function openModal(id) {
    const m = typeof id === "string" ? document.getElementById(id) : id; if (!m) return;
    lastFocus = document.activeElement; m.classList.add("open"); m.setAttribute("aria-hidden", "false");
    const f = m.querySelector("input, select, textarea, button:not(.modal-x)") || m.querySelector("button"); f && f.focus({ preventScroll: true });
    document.documentElement.style.overflow = "hidden";
  }
  function closeModal(m) {
    m = m || $(".modal.open"); if (!m) return;
    m.classList.remove("open"); m.setAttribute("aria-hidden", "true"); document.documentElement.style.overflow = "";
    m.dispatchEvent(new CustomEvent("closed")); lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true });
  }
  document.addEventListener("click", (e) => {
    const open = e.target.closest("[data-open]"); if (open) { e.preventDefault(); openModal(open.dataset.open); return; }
    if (e.target.closest("[data-close]") || e.target.classList.contains("modal")) closeModal(e.target.closest(".modal"));
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });

  // ───────── nav ─────────
  const toggle = $(".nav-toggle"), sheet = $(".menu-sheet");
  if (toggle && sheet) {
    toggle.addEventListener("click", () => { const o = sheet.classList.toggle("open"); toggle.setAttribute("aria-expanded", o); });
    document.addEventListener("click", (e) => { if (sheet.classList.contains("open") && !e.target.closest(".menu-sheet, .nav-toggle")) { sheet.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); } });
  }
  const page = document.body.dataset.page;
  $$(`[data-nav="${page}"]`).forEach((a) => a.setAttribute("aria-current", "page"));
  $$("[data-wa]").forEach((a) => { a.href = "https://wa.me/" + C.WHATSAPP + (a.dataset.wa ? "?text=" + encodeURIComponent(a.dataset.wa) : ""); });
  $$("[data-year]").forEach((n) => (n.textContent = new Date().getFullYear()));

  if (!live) {
    const f = document.createElement("div"); f.className = "preview-flag wrap"; f.textContent = "Preview mode · sample data";
    const mn = $("main"); mn ? mn.before(f) : document.body.appendChild(f);
  }

  // ───────── images: shrink before upload (a phone photo is 3–8 MB) ─────────
  async function shrink(file, max = 1800, q = 0.82) {
    if (!/^image\/(jpeg|png|webp|heic|heif)$/i.test(file.type) || !window.createImageBitmap) return file;
    try {
      const bmp = await createImageBitmap(file), k = Math.min(1, max / Math.max(bmp.width, bmp.height));
      const c = document.createElement("canvas"); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
      const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0, c.width, c.height); bmp.close && bmp.close();
      const out = await new Promise((r) => c.toBlob(r, "image/jpeg", q));
      return out && out.size < file.size ? new File([out], (file.name || "photo").replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" }) : file;
    } catch (e) { return file; }
  }

  // Drop zone: <label class="drop" data-multi="4"><input type="file">…</label> + optional .thumbs sibling
  function dropZone(drop, opts = {}) {
    const input = drop.querySelector("input[type=file]"), multi = parseInt(drop.dataset.multi || "1", 10);
    const thumbs = opts.thumbs || drop.parentElement.querySelector(".thumbs");
    const ico = drop.querySelector(".drop-ico"), title = drop.querySelector(".drop-text b"), sub = drop.querySelector(".drop-text span");
    const base = { t: title && title.textContent, s: sub && sub.textContent };
    let files = [];
    const okType = opts.accept || /^(image\/(jpeg|png|webp|heic|heif)|application\/pdf)$/i;
    function paint() {
      if (thumbs) {
        thumbs.innerHTML = files.map((f, i) => `<div class="thumb" style="background-image:url('${f.url || ""}')">${f.url ? "" : '<span class="mono" style="display:grid;place-items:center;height:100%;font-size:11px">PDF</span>'}<button type="button" aria-label="Remove" data-i="${i}">×</button></div>`).join("");
      }
      if (multi === 1 && ico) {
        const f = files[0];
        ico.style.backgroundImage = f && f.url ? `url('${f.url}')` : ""; ico.textContent = f ? (f.url ? "" : "PDF") : "↑";
        if (title) title.textContent = f ? f.file.name : base.t;
        if (sub) sub.textContent = f ? Math.max(1, Math.round(f.file.size / 1024)) + " KB · tap to change" : base.s;
      }
      drop.classList.toggle("has", files.length > 0);
      opts.onChange && opts.onChange(files.map((f) => f.file));
    }
    function add(list) {
      for (const file of list) {
        if (!okType.test(file.type)) { toast("Use a photo (JPG, PNG) or a PDF."); continue; }
        if (file.size > 15 * 1024 * 1024) { toast("That file is over 15 MB. Send it in two parts."); continue; }
        const item = { file, url: file.type.startsWith("image/") ? URL.createObjectURL(file) : null };
        if (multi === 1) files = [item]; else if (files.length < multi) files.push(item); else toast(`Up to ${multi} files at once.`);
      }
      paint();
    }
    input.addEventListener("change", () => { add(input.files); input.value = ""; });
    ["dragenter", "dragover"].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add("over"); }));
    ["dragleave", "drop"].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.remove("over"); }));
    drop.addEventListener("drop", (e) => add(e.dataTransfer.files));
    thumbs && thumbs.addEventListener("click", (e) => { const b = e.target.closest("button[data-i]"); if (b) { files.splice(+b.dataset.i, 1); paint(); } });
    return { files: () => files.map((f) => f.file), clear: () => { files = []; paint(); } };
  }

  // ───────── demo account (preview mode only) ─────────
  const demoKey = "nx-demo-user";
  const demoUser = () => { try { return JSON.parse(sessionStorage.getItem(demoKey)); } catch (e) { return null; } };
  const demoChecks = () => { try { return JSON.parse(sessionStorage.getItem("nx-demo-checks")) || []; } catch (e) { return []; } };
  function demoAccount() {
    const u = demoUser(); if (!u) return null;
    let plan = D.plans.find((p) => p.id === u.plan) || D.plans[0];
    return { id: "demo", code: u.code, role: "student", name: u.name, email: u.email, phone: u.phone, country: u.country, level: u.level, school: u.school || "",
      plan: { id: plan.id, name: plan.name, source: plan.id === "free" ? "free" : "plan", ends_at: plan.id === "free" ? null : new Date(Date.now() + 26 * 864e5).toISOString(),
        checks_limit: plan.checks_per_month, max_marks: plan.max_marks_per_check, photo_answers: plan.photo_answers, whole_period: !!plan.whole_period },
      checks_used: demoChecks().length, pending_payments: u.pending ? 1 : 0 };
  }
  function demoReport(max, answer) {
    const words = (answer || "").trim().split(/\s+/).filter(Boolean);
    const got = Math.max(0, Math.min(max, Math.round(max * Math.min(0.85, 0.3 + words.length / 220))));
    const half = Math.ceil(max / 2), gh = Math.ceil(got / 2);
    return { demo: true, marks_awarded: got, max_marks: max, band: "Preview",
      key_messages: ["This is a preview report. It shows how a real report is laid out.", "The layout, annotations and score show exactly how real reports will look."],
      general_comment: `Preview marking based only on length (${words.length} words). Real reports read the question, the mark scheme and every line of the answer.`,
      criteria: [{ name: "Knowledge and understanding", awarded: gh, max: half, comment: "Preview value." }, { name: "Application and analysis", awarded: got - gh, max: max - half, comment: "Preview value." }],
      annotations: words.length > 10 ? [{ excerpt: words.slice(0, 6).join(" "), mark: "tick", note: "Preview annotation." }, { excerpt: words.slice(Math.min(words.length - 6, 10), Math.min(words.length - 6, 10) + 6).join(" "), mark: "caret", note: "A real examiner note goes here." }] : [],
      credited: ["Preview: a credited marking point"], missed: ["Preview: a point needed for more marks"], improve: ["This is sample advice."],
      model_answer: "A full-mark model answer appears here in real reports.", transcript: "", confidence: "low", flags: ["preview"] };
  }

  // ───────── session ─────────
  async function user() {
    if (!live) return demoUser() ? { id: "demo", email: demoUser().email } : null;
    if (userCache !== undefined) return userCache; if (!known()) return null;
    const { data } = await (await DB()).auth.getSession(); userCache = data && data.session ? data.session.user : null; return userCache;
  }
  async function token() { if (!live || !known()) return null; const { data } = await (await DB()).auth.getSession(); return data && data.session ? data.session.access_token : null; }

  async function paintAuth() {
    const u = await user();
    $$("[data-auth-in]").forEach((n) => (n.hidden = !u));
    $$("[data-auth-out]").forEach((n) => (n.hidden = !!u));
  }
  paintAuth();

  // Straight to Supabase when its allowed list has this address, otherwise through /fn on our own domain (vercel.json). Asked once, with an empty call that does nothing.
  let base; const direct = `${C.SUPABASE_URL}/functions/v1/api/`, road = () => base || (base = fetch(direct + "none", { method: "POST", headers: { apikey: C.SUPABASE_KEY, "Content-Type": "application/json" }, body: "{}" }).then(() => direct, () => (/^(localhost|127\.)/.test(location.hostname) ? direct : "/fn/")));
  async function fn(name, body, isForm) {
    const t = await token();
    const headers = { apikey: C.SUPABASE_KEY };
    if (t) headers.Authorization = "Bearer " + t;
    if (!isForm) headers["Content-Type"] = "application/json";
    let res, out = null;
    try { res = await fetch((await road()).replace(...(/^(register|payment|password|offers)$/.test(name) ? [/\/(api|fn)\/$/, (m, a) => (a === "api" ? "/account/" : "/fn-account/")] : ["", ""])) + name, { method: "POST", headers, body: isForm ? body : JSON.stringify(body) }); } catch (e) { return { ok: false, reason: "network" }; }
    try { out = await res.json(); } catch (e) {}
    return out || { ok: false, reason: res.status >= 500 ? "network" : "server" };
  }
  const must = ({ data, error }) => { if (error) throw error; return data; };
  const cache = {};
  const once = (k, f) => cache[k] || (cache[k] = f().catch((e) => { delete cache[k]; throw e; }));

  // ───────── the data layer ─────────
  const api = {
    live,
    subjects: () => once("subjects", async () => live ? pub("subjects?select=id,level,code,name,papers,sort&active=eq.true&order=level.desc,sort", 0, D.subjects) : D.subjects),
    plans: () => once("plans", async () => { if (!live) return D.plans; const L = await pub("plans?select=*&active=eq.true&order=sort", 0, D.plans); return (L[0] && "deep_per_month" in L[0] ? L : D.plans).filter((p) => p.audience === "student").map((p) => ({ ...p, features: (p.features || []).filter((f) => !/lecture|class/i.test(f)) })); }),
    settings: () => once("settings", async () => live ? pub("rpc/public_settings", {}) : D.settings),
    async notes(f = {}) {
      if (!live) { await wait(200); const subs = await api.subjects();
        return D.notes.filter((n) => (!f.subject || n.subject_id === +f.subject)
          && (!f.level || (subs.find((s) => s.id === n.subject_id) || {}).level === f.level) && (!f.q || (n.title + " " + n.topic).toLowerCase().includes(f.q.toLowerCase())))
          .map((n) => ({ ...n, locked: n.visibility === "members" && !(demoAccount() && demoAccount().plan.id !== "free") })); }
      const a = { p_level: f.level || null, p_subject: f.subject ? +f.subject : null, p_teacher: null, p_q: f.q || null }; return known() ? must(await (await DB()).rpc("list_notes", a)) : pub("rpc/list_notes", a);
    },
    async noteUrl(n) {
      if (!live || !n.file_path) return null;
      if (n.visibility === "members") { const { data } = await (await DB()).storage.from("members-notes").createSignedUrl(n.file_path, 3600); return data && data.signedUrl; }
      (await DB()).rpc("note_viewed", { p_id: n.id });
      return (await DB()).storage.from("notes").getPublicUrl(n.file_path).data.publicUrl;
    },
    async account() {
      if (!live) { await wait(150); return demoAccount(); }
      if (!(await user())) return null;
      let t = 0; try { t = +sessionStorage.getItem("nx-place") || 0; } catch (e) {} if (Date.now() - t > 18e5 && !(await api.place()).ok) return null;
      const a = must(await (await DB()).rpc("my_account")), u = await user();
      // signed in with the temporary password from our email: the portal asks for their own before anything else opens
      if (a && u && u.app_metadata && u.app_metadata.login === "temp") { a.login = "temp"; if (!/^\/portal\/?$/.test(location.pathname)) location.assign("/portal"); }
      return a;
    },
    // 2 devices at a time for one student. The database keeps the count; on a third device this signs out again and says why.
    async place() {
      const u = navigator.userAgent, on = /iPhone/.test(u) ? "iPhone" : /iPad/.test(u) ? "iPad" : /Android/.test(u) ? "Android" : /Windows/.test(u) ? "Windows" : /Mac/.test(u) ? "Mac" : /CrOS/.test(u) ? "Chromebook" : "Linux", br = /Edg/.test(u) ? "Edge" : /SamsungBrowser/.test(u) ? "Samsung Internet" : /OPR/.test(u) ? "Opera" : /Firefox|FxiOS/.test(u) ? "Firefox" : /Chrome|CriOS/.test(u) ? "Chrome" : /Safari/.test(u) ? "Safari" : "Browser";
      let r; try { r = must(await (await DB()).rpc("claim_place", { p_device: api.device(), p_label: br + " on " + on })); } catch (e) { return { ok: true }; }   // no answer is not a no
      try { sessionStorage.setItem("nx-place", r.ok ? Date.now() : 0); sessionStorage.removeItem("nx-places"); } catch (e) {}
      if (!r.ok) { await (await DB()).auth.signOut({ scope: "local" }); userCache = null; paintAuth(); if (r.reason === "places") { r.said = `You're already signed in on 2 devices: ${(r.places || []).join(" and ")}. Sign out on one of them, then sign in here.`; try { sessionStorage.setItem("nx-places", r.said); } catch (e) {} } }
      return r;
    },
    async signIn(email, password) {
      if (!live) { await wait(400); const u = demoUser() || { code: "NX-10001", name: "Preview Student", email, phone: "+92 300 0000000", country: "Pakistan", level: "O", plan: "free" }; u.email = email; sessionStorage.setItem(demoKey, JSON.stringify(u)); paintAuth(); return { ok: true }; }
      let error; try { ({ error } = await (await DB()).auth.signInWithPassword({ email, password })); } catch (e) { error = { status: 0, message: "" }; }
      if (error) return { ok: false, reason: /banned/i.test((error.code || "") + error.message) ? "shut" : /confirm/i.test(error.message) ? "confirm" : !error.status || error.status >= 500 || /fetch|network/i.test(error.message) ? "network" : "wrong" };
      userCache = undefined; const p = await api.place(); if (!p.ok) return { ok: false, reason: p.reason === "places" ? "places" : "network", said: p.said };
      paintAuth(); return { ok: true };
    },
    async signOut() { if (!live) { sessionStorage.removeItem(demoKey); sessionStorage.removeItem("nx-demo-checks"); } else { await (await DB()).auth.signOut({ scope: "local" }); userCache = null; try { sessionStorage.removeItem("nx-place"); } catch (e) {} } paintAuth(); },
    async resetPassword(email) { if (!live) return { ok: true }; const { error } = await (await DB()).auth.resetPasswordForEmail(email, { redirectTo: C.SITE_URL + "/portal#reset" }); return { ok: !error }; },
    async setPassword(pw) { if (!live) return { ok: true }; const { error } = await (await DB()).auth.updateUser({ password: pw }); if (!error) await (await DB()).auth.signOut({ scope: "others" }).catch(() => {}); return { ok: !error, reason: error ? error.code || "server" : "" }; },   // a new password signs every other device out
    // the first own password, after the temporary one. The server ends the old session, so sign in again with the new password.
    async firstPassword(email, pw) { const r = await fn("password", { password: pw }); if (!r.ok) return r; await (await DB()).auth.signOut({ scope: "local" }).catch(() => {}); userCache = undefined; return api.signIn(email, pw); },
    async register(form) {
      if (!live) {
        await wait(900);
        const plan = form.get("plan") || "free";
        const u = { code: "NX-" + (10001 + Math.floor(Math.random() * 900)), name: form.get("name"), email: form.get("email"), phone: form.get("phone"), country: form.get("country"), level: form.get("level"), school: form.get("school"), plan: "free", pending: false };
        if (plan !== "free") return { ok: true, code: u.code, plan, pending: true, waiting: true, mailed: true };
        sessionStorage.setItem(demoKey, JSON.stringify(u)); paintAuth();
        return { ok: true, code: u.code, plan, pending: false };
      }
      const proof = form.get("proof"); if (proof && proof.size) form.set("proof", await shrink(proof));
      if (form.get("kind") === "student") form.set("device", api.device());
      const r = await fn("register", form, true);
      if (r.ok && !r.waiting) await api.signIn(form.get("email"), form.get("password"));
      return r;
    },
    // a random id this browser keeps, so one device gets one free account
    device() { const K = "nx-device"; let v = null; try { v = localStorage.getItem(K); } catch (e) {} v = v || (document.cookie.match(/(?:^|; )nx-device=([a-z0-9-]{16,60})/) || [])[1]; if (!v) v = crypto.randomUUID ? crypto.randomUUID() : Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join(""); try { localStorage.setItem(K, v); } catch (e) {} document.cookie = `${K}=${v}; max-age=34560000; path=/; samesite=lax${location.protocol === "https:" ? "; secure" : ""}`; return v; },
    async verify(b) { if (!live) { await wait(500); return b.send ? { ok: true, sent: true } : { ok: true, done: true }; } return fn("verify", b); },
    async emailOk() { if (!live) return true; try { return must(await (await DB()).rpc("email_ok")); } catch (e) { return true; } },
    async pay(form) {
      if (!live) { await wait(800); const u = demoUser(); if (u) { u.pending = true; sessionStorage.setItem(demoKey, JSON.stringify(u)); } return { ok: true }; }
      const proof = form.get("proof"); if (proof && proof.size) form.set("proof", await shrink(proof));
      return fn("payment", form, true);
    },
    // a price the admin sent this student by email. Read fresh from the sign-in record, so it is there on the first visit: { plan, price, until, at }
    async offer() { const u = live ? (await user()) && (await (await DB()).auth.getUser()).data.user : { app_metadata: { offer: (demoUser() || {}).offer } }, o = u && u.app_metadata && u.app_metadata.offer; return o && o.until >= new Date(Date.now() + 18e6).toISOString().slice(0, 10) ? o : null; },
    async offersMail(b) { if (!live) { await wait(400); return { ok: true, on: !!b.on }; } return fn("offers", b); },
    // mock exam weekend: open to everyone, free seats are decided by the database from the signed-in plan
    async bookMock(p) { if (!live) { await wait(600); return { ok: true, price: 750 }; } try { return known() && (await user()) ? must(await (await DB()).rpc("book_mock", { p })) : await pub("rpc/book_mock", { p }); } catch (e) { return { ok: false, reason: "network" }; } },
    async payments() { if (!live) { const u = demoUser(); return u && u.pending ? [{ id: 1, plan_id: "student", months: 1, amount_pkr: 2500, method: "JazzCash", status: "pending", created_at: new Date().toISOString() }] : []; }
      return must(await (await DB()).from("payments").select("id, plan_id, months, exam_date, amount_pkr, method, reference, status, reject_reason, created_at").order("created_at", { ascending: false }).limit(20)); },
    async checks() {
      if (!live) { await wait(150); return demoChecks(); }
      return must(await (await DB()).from("checks").select("id, created_at, max_marks, marks_awarded, status, question_label, paper, subject_id, is_demo").order("created_at", { ascending: false }).limit(100));
    },
    async check(id) {
      if (id === "sample") return { ...D.sample, sample: true };
      if (!live) { const c = demoChecks().find((x) => x.id === id); return c || null; }
      const c = must(await (await DB()).from("checks").select("*").eq("id", id).maybeSingle()); if (!c) return null;
      const { data: rv } = await (await DB()).from("check_reviews").select("marks_awarded, comment, created_at").eq("check_id", id).order("created_at", { ascending: false }).limit(1);
      c.review = rv && rv[0]; return c;
    },
    async stats(days) { if (!live) return window.NX_SAMPLE ? window.NX_SAMPLE.student(days) : null; return must(await (await DB()).rpc("my_stats", { p_days: days })); },
    async rpc(name, args) { if (!live) throw new Error("preview"); return must(await (await DB()).rpc(name, args || {})); },
    db: null,   // the login client itself, set as soon as it is loaded (signed-in pages use it directly)
    async upload(list) { const u = await user(), out = []; for (const f of list) { const small = await shrink(f, 2000, 0.85), path = `${u.id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`; const { error } = await (await DB()).storage.from("answers").upload(path, small, { contentType: "image/jpeg" }); if (error) throw new Error("upload"); out.push(path); } return out; },
    async sendPaper(p, photos = {}) {
      if (!live) {
        await wait(700);
        const report = demoReport(p.max_marks, p.answer || "");
        const subs = await api.subjects(), s = subs.find((x) => x.id === +p.subject_id);
        const c = { id: "demo-" + Date.now().toString(36), created_at: new Date().toISOString(), subject_id: +p.subject_id, subject: s ? `${s.level === "A" ? "A Level" : "O Level"} ${s.name} ${s.code}` : "", paper: p.paper, question_label: p.question_label, question: p.question, answer_text: p.answer, max_marks: p.max_marks, marks_awarded: report.marks_awarded, status: "done", depth: p.depth, is_demo: true, report };
        const all = demoChecks(); all.unshift(c); sessionStorage.setItem("nx-demo-checks", JSON.stringify(all.slice(0, 30)));
        return { ok: true, id: c.id, demo: true };
      }
      const u = await user(); if (!u) return { ok: false, reason: "signin" };
      const up = async (list) => {
        const out = [];
        for (const f of list || []) {
          const pdf = f.type === "application/pdf", many = list.length > 6, small = pdf ? f : await shrink(f, many ? 1700 : 2000, many ? 0.78 : 0.85);
          const path = `${u.id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${pdf ? "pdf" : "jpg"}`;
          const { error } = await (await DB()).storage.from("answers").upload(path, small, { contentType: pdf ? "application/pdf" : "image/jpeg" });
          if (error) throw new Error("upload"); out.push(path);
        }
        return out;
      };
      try { p.answer_paths = await up(photos.answer); p.question_paths = await up(photos.question); } catch (e) { return { ok: false, reason: "upload" }; }
      try { return await api.rpc("send_paper", { p }); } catch (e) { return { ok: false, reason: /PGRST202|42883/.test(e.code || "") ? "soon" : "server" }; }
    },
    // papers on their way, and the ones finished in the last day
    async papers() {
      if (!live) return demoChecks().slice(0, 6);
      const r = await (await DB()).from("checks").select("id, created_at, subject_id, paper, question_label, max_marks, marks_awarded, status, depth, units").gt("created_at", new Date(Date.now() - 864e5).toISOString()).order("created_at", { ascending: false }).limit(12);
      return r.error ? [] : r.data;
    },
    async nudge(id) { if (live) try { await fn("ai-check", { id }); } catch (e) {} },     // moves a waiting paper forward; safe to call often
    async marking() { if (!live) return { on: true, deep_limit: 25, deep_used: 0, deep_open: true }; try { return (await user()) ? await api.rpc("my_marking") : await pub("rpc/my_marking", {}, { on: false }); } catch (e) { return { on: false }; } },
    async updateProfile(p) {
      if (!live) { const u = demoUser(); Object.assign(u, p); sessionStorage.setItem(demoKey, JSON.stringify(u)); return; }
      must(await (await DB()).rpc("update_my_profile", { p_name: p.name, p_phone: p.phone, p_country: p.country, p_level: p.level, p_school: p.school }));
    },
    async notifications() { if (!live) return []; return must(await (await DB()).from("notifications").select("id, kind, title, body, link, created_at, read_at").order("created_at", { ascending: false }).limit(30)); },
    async readNotifications(ids) { if (live && ids.length) await (await DB()).from("notifications").update({ read_at: new Date().toISOString() }).in("id", ids).is("read_at", null); }
  };

  async function subjectLabel(id) {
    const s = (await api.subjects()).find((x) => x.id === +id);
    return s ? `${s.level === "A" ? "A Level" : "O Level"} ${s.name} ${s.code}` : "";
  }

  // Finished past papers are kept in the browser. For a signed-in student a copy goes to their account, because a parent's page reads it from there.
  const practised = () => { const get = (k) => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }, out = {}, T = get("nx-papers"), R = get("nx-room");
    for (const s in T) for (const k in T[s] || {}) if (T[s][k]) out[s + "|" + k] = null;
    for (const id in R) { const m = id.match(/^([A-Z]{1,3}-[0-9A-Z]{3,6})-(.+)$/), x = R[id]; if (!m || !x || !x.done) continue; const [g, t] = (x.r || []).reduce((a, r) => [a[0] + Math.min(+r.g || 0, +r.m || 0), a[1] + (+r.m || 0)], [0, 0]); out[m[1] + "|" + m[2]] = t && g ? Math.round((g / t) * 100) : null; } return out; };
  async function syncPractised() { const KEY = "nx-practised", now = practised(); let was = {}; try { was = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {} if (!live || !known()) return; if (!Object.keys(now).length && !was.l) return;
    if (was.l && JSON.stringify(was.l) === JSON.stringify(now) && sessionStorage.getItem(KEY)) return; const u = await user(); if (!u) return; const old = was.u === u.id ? was.l : {}; try { sessionStorage.setItem(KEY, "1"); } catch (e) {} if (was.u === u.id && JSON.stringify(old) === JSON.stringify(now)) return;
    const row = (id, x) => { const [s, k] = id.split("|"); return { s, k, ...x }; }, L = Object.keys(now).filter((id) => !(id in old) || old[id] !== now[id]).map((id) => row(id, { p: now[id] })).concat(Object.keys(old).filter((id) => !(id in now)).map((id) => row(id, { off: true }))).slice(0, 800);
    try { if (await api.rpc("save_practised", { p: L })) localStorage.setItem(KEY, JSON.stringify({ u: u.id, l: now })); } catch (e) {} }
  setTimeout(syncPractised, 2500); document.addEventListener("visibilitychange", () => { if (document.hidden) syncPractised(); });

  // what to say when nothing answers: their internet, or us
  const away = (kept) => (navigator.onLine === false ? `No connection. ${kept}Try again when you are back online.` : `Our server isn't answering right now. It is not you. ${kept}Try again in a few minutes, or message us on WhatsApp: +92 305 3687680.`);
  // the mock exam date and fee come from the admin panel. The pages are written with the first ones, so the words change only when the settings do
  async function mockText(root) {
    const s = await api.settings().catch(() => null); if (!s || !s.mock_date) return null;
    const M = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"], at = (n) => { const d = new Date(s.mock_date + "T12:00:00"); d.setDate(d.getDate() + n); return d; }, a = at(0), b = at(1), z = at(-5), nm = (d) => M[d.getMonth()];
    const days = a.getMonth() === b.getMonth() ? `${a.getDate()} and ${b.getDate()} ${nm(b)}` : `${a.getDate()} ${nm(a)} and ${b.getDate()} ${nm(b)}`, R = [["10 and 11 April 2027", `${days} ${b.getFullYear()}`], ["until 5 April", `until ${z.getDate()} ${nm(z)}`], ["Rs 750", +s.mock_price_pkr ? rs(s.mock_price_pkr) : "Free"]].filter(([x, y]) => x !== y);
    if (R.length) { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) R.forEach(([x, y]) => { if (n.data.includes(x)) n.data = n.data.split(x).join(y); }); }
    return { open: s.mock_open !== false };
  }

  window.NX = { mockText, away, C, live, ready: DB, $, $$, esc, date, ago, rs, wait, qs, pct, btn, toast, openModal, closeModal, shrink, dropZone, user, api, subjectLabel, paintAuth };
})();
