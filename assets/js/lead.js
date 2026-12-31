// The three-field form. Saves to the admin panel's Leads list, then opens the demo.
window.NX_LEAD = function (form, opts) {
  const C = window.NX_CONFIG || {}, $ = (s) => form.querySelector(s), err = $("[data-err]"); let who = (opts && opts.who) || "student", pk = null; const pb = form.querySelector("[data-subs]"); if (pb && window.NX_PICK) pk = window.NX_PICK.mount(pb, { value: window.NX_PICK.saved(), onchange: window.NX_PICK.save });
  const seg = form.querySelectorAll("[data-who]"), set = (w) => { who = w; seg.forEach((b) => b.setAttribute("aria-pressed", b.dataset.who === w)); const g = $(".sg"); if (g) g.style.setProperty("--k", [...seg].findIndex((b) => b.dataset.who === w)); const l = $("[data-extra]"); if (l) l.textContent = { student: "Subjects you take", parent: "Your child's subjects" }[w]; };
  seg.forEach((b) => (b.onclick = () => set(b.dataset.who))); set(who); form.nxWho = set;
  form.onsubmit = async (e) => { e.preventDefault(); const name = form.elements.name.value.trim(), phone = form.elements.phone.value.trim(), extra = pk ? pk.text() : "", n = phone.replace(/\D/g, "").length;
    const bad = name.length < 2 ? ["Type your name.", "name"] : n < 7 || n > 15 ? ["Type your WhatsApp number with the code, like 0300 1234567.", "phone"] : null;
    if (bad) { err.textContent = bad[0]; form.elements[bad[1]].focus(); window.NX_SOUND && NX_SOUND("no"); return; } err.textContent = ""; const b = $("[type=submit]"); b.disabled = true; let ok = false;
    try { if (C.SUPABASE_URL) { const r = await fetch(C.SUPABASE_URL + "/rest/v1/rpc/ask_for_demo", { method: "POST", headers: { apikey: C.SUPABASE_KEY, "Content-Type": "application/json" }, body: JSON.stringify({ p_who: who, p_name: name, p_phone: phone, p_detail: extra || null, p_page: location.pathname }) }); ok = r.ok && (await r.json()) === true; } else ok = true; } catch (x) {}
    b.disabled = false; if (!ok) { err.innerHTML = `That didn't send. <a class="link" href="https://wa.me/923053687680?text=${encodeURIComponent(`Hi YourExaminer, I'm ${name}, a ${who}. My number is ${phone}. ${extra}`)}">Send it on WhatsApp instead</a>`; return; }
    try { localStorage.setItem("nx-lead", who); } catch (x) {} window.NX_SOUND && NX_SOUND("done"); if (opts && opts.done) opts.done(who, name); else setTimeout(() => (location.href = "/demo?as=" + who), 350); };
};
