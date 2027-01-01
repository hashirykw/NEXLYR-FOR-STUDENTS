/* Mock exam weekend: pick up to three subjects, book a seat, see how to pay. */
(async function () {
  const { api, $, esc, rs, user } = window.NX, f = $("#mkf"), L = $("#mkl"), q = $("#mkq"), subs = await api.subjects().catch(() => []);
  let lv = "O", pick = [], at = -1;
  window.NX.mockText($("#main")).then((m) => { if (!m || m.open) return; f.hidden = true; const D = $("#mkd"); D.hidden = false; D.innerHTML = '<h3>Booking is closed right now.</h3><p>Message us on WhatsApp and we will tell you when the next one opens.</p><a class="of-b" target="_blank" rel="noopener" href="https://wa.me/' + window.NX.C.WHATSAPP + '">Message us</a>'; });
  const E = (t, el) => { const e = $("#mke"); e.hidden = !t; e.textContent = t || ""; if (t && el) el.focus(); }, off = (x) => x.replace(/^(Second Language|First Language) /, "");
  try { const g = JSON.parse(localStorage.getItem("nx-guest")) || {}; ["name", "phone", "email"].forEach((k) => { if (g[k]) f[k].value = g[k]; }); } catch (e) {}
  (async () => { if (!(await user())) return; const a = await api.account().catch(() => null); if (!a) return; if (a.name) f.name.value = a.name; if (a.phone) f.phone.value = a.phone; if (a.email) f.email.value = a.email; if (["pro", "season"].includes(a.plan.id)) { $("#mkIn").hidden = false; $("#mkIn").textContent = `Included in your ${a.plan.name}${a.plan.whole_period ? "" : " plan"}. Nothing to pay.`; } })();
  const chips = () => { $("#mkc").innerHTML = pick.map((s, i) => `<button type="button" data-i="${i}" aria-label="Remove ${esc(s.name)}">${esc(off(s.name))} <small>${esc(s.code)}</small><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg></button>`).join(""); q.disabled = pick.length > 2; q.placeholder = pick.length > 2 ? "Three chosen" : pick.length ? "Add another" : "Type a subject or code"; };
  const shut = () => { L.hidden = true; q.setAttribute("aria-expanded", "false"); at = -1; };
  const list = () => { const t = q.value.trim().toLowerCase(), hit = subs.filter((s) => s.level === lv && !pick.includes(s) && (s.name + " " + s.code).toLowerCase().includes(t)); L.innerHTML = hit.map((s) => `<li role="option" data-id="${s.id}">${esc(off(s.name))}<small>${esc(s.code)}</small></li>`).join("") || "<li class=\"no\">No subject with that name.</li>"; L.hidden = false; q.setAttribute("aria-expanded", "true"); at = -1; };
  const add = (li) => { const s = li && subs.find((x) => String(x.id) === li.dataset.id); if (!s) return; pick.push(s); q.value = ""; chips(); shut(); E(""); };
  q.onfocus = q.oninput = list; q.onkeydown = (e) => { const I = [...L.querySelectorAll("[data-id]")]; if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (L.hidden) list(); at = Math.max(0, Math.min(I.length - 1, at + (e.key === "ArrowDown" ? 1 : -1))); I.forEach((x, i) => x.toggleAttribute("aria-selected", i === at)); I[at] && I[at].scrollIntoView({ block: "nearest" }); } else if (e.key === "Enter") { e.preventDefault(); add(I[at] || (q.value && I[0])); } else if (e.key === "Escape") shut(); };
  L.onpointerdown = (e) => { e.preventDefault(); }; L.onclick = (e) => add(e.target.closest("[data-id]")); q.onblur = shut;
  $("#mkc").onclick = (e) => { const b = e.target.closest("button"); if (b) { pick.splice(+b.dataset.i, 1); chips(); } };
  f.querySelector(".mk-l").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; lv = b.dataset.lv; f.querySelectorAll("[data-lv]").forEach((x) => x.setAttribute("aria-pressed", x === b)); pick = []; chips(); };
  chips();
  f.onsubmit = async (e) => {
    e.preventDefault(); const n = f.name.value.trim(), p = f.phone.value.trim(), m = f.email.value.trim(), d = p.replace(/\D/g, "").length;
    if (n.length < 2) return E("Add your name.", f.name); if (d < 10 || d > 15) return E("Add your phone number.", f.phone); if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,24}$/i.test(m)) return E("Check your email address.", f.email); if (!pick.length) return E("Choose at least one subject.", q);
    E(""); const b = f.querySelector("[type=submit]"); b.disabled = true; const names = pick.map((s) => `${s.name} ${s.code}`), r = await api.bookMock({ name: n, phone: p, email: m, level: lv, subjects: names }); b.disabled = false;
    if (!r || !r.ok) return E({ closed: "Booking has closed for this weekend.", busy: "A lot of people are booking right now. Try again in a few minutes.", phone: "Check your phone number.", email: "Check your email address.", network: "No connection. Check your internet and try again." }[r && r.reason] || "That didn't work. Try again, or message us on WhatsApp.");
    f.hidden = true; const D = $("#mkd"), msg = `Hi YourExaminer, I booked the mock exam weekend. Name: ${n}. Subjects: ${names.join(", ")}. Here is my payment slip.`; D.hidden = false;
    D.innerHTML = r.price ? `<h3>Your seat is held, ${esc(n.split(" ")[0])}.</h3><p>Send ${rs(r.price)} to this account, then send us the slip on WhatsApp. We confirm your seat with a message.</p><div class="accounts"></div><a class="of-b" target="_blank" rel="noopener" href="https://wa.me/${window.NX.C.WHATSAPP}?text=${encodeURIComponent(msg)}">Send the slip on WhatsApp</a>` : `<h3>You're in, ${esc(n.split(" ")[0])}.</h3><p>${names.map(esc).join(", ")}. We'll message you the exact time before the weekend.</p>`;
    if (r.price) window.NX_ACCOUNTS.paint(D.querySelector(".accounts")); D.focus();
  };
})();
