/* Payment accounts box (plans, join, portal). Accounts are set in Admin → Settings. */
(function () {
  const { api, esc, toast } = window.NX;
  async function paint(el) {
    let s = null; try { s = await api.settings(); } catch (e) {}
    const list = (s && s.payment_accounts) || [];
    el.innerHTML = list.length ? list.map((a) => `<div class="acct"><div class="acct-top"><b>${esc(a.method)} · ${esc(a.title || "")}</b><button class="btn btn-ghost btn-sm" type="button" data-copy="${esc(a.number)}">Copy</button></div>
        <span class="mono">${esc(a.number)}</span><small>${esc(a.holder || "")}${a.note ? " · " + esc(a.note) : ""}</small></div>`).join("")
      : `<div class="acct"><b>Account details coming soon</b><small>Nexlyr adds the bank, JazzCash and Easypaisa accounts here. Until then, message us on WhatsApp for the details.</small><a class="btn btn-line btn-sm" data-wa="Hi Nexlyr, please send the payment details for Nexlyr for Students." href="https://wa.me/${window.NX.C.WHATSAPP}" style="justify-self:start;margin-top:8px">Ask on WhatsApp</a></div>`;
    el.addEventListener("click", async (e) => {
      const b = e.target.closest("[data-copy]"); if (!b) return;
      try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = "Copied"; setTimeout(() => (b.textContent = "Copy"), 1600); } catch (er) { toast("Copy didn't work. Select the number instead."); }
    });
    $wa(el);
  }
  function $wa(root) { root.querySelectorAll("[data-wa]").forEach((a) => { a.href = "https://wa.me/" + window.NX.C.WHATSAPP + (a.dataset.wa ? "?text=" + encodeURIComponent(a.dataset.wa) : ""); }); }
  window.NX_ACCOUNTS = { paint };
})();
