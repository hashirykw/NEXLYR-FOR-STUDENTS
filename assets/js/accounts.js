/* Payment accounts box (plans, join, portal). Accounts are set in Admin → Settings. */
(function () {
  const { api, esc, toast } = window.NX;
  async function paint(el) {
    let s = null; try { s = await api.settings(); } catch (e) {}
    const list = (s && s.payment_accounts) || [];
    const line = (k, v, c) => v ? `<div><dt>${k}</dt><dd class="${c ? "mono" : ""}">${esc(v)}</dd>${c ? `<button class="btn btn-line btn-sm" type="button" data-copy="${esc(v)}">Copy</button>` : ""}</div>` : "";
    el.innerHTML = list.length ? list.map((a) => `<article class="bank"><header><b>${esc(a.title || a.method)}</b>${a.title && a.title !== a.method ? `<span>${esc(a.method)}</span>` : ""}</header><dl>${line("Account name", a.holder)}${line(/iban|^pk/i.test(a.number) ? "IBAN" : "Account number", a.number, 1)}${line("Note", a.note)}</dl></article>`).join("") + '<p class="hint">Write your name in the payment note, so we can match it to you.</p>'
      : `<article class="bank"><header><b>Easypaisa or JazzCash</b><span>From a wallet or bank app</span></header><p>Message us and we'll send you the account details. A person replies, not a bot.</p><a class="btn btn-primary" data-wa="Hi YourExaminer, please send me the payment details for my plan." href="https://wa.me/${window.NX.C.WHATSAPP}">Get the payment details</a></article>`;
    el.addEventListener("click", async (e) => {
      const b = e.target.closest("[data-copy]"); if (!b) return;
      try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = "Copied"; setTimeout(() => (b.textContent = "Copy"), 1600); } catch (er) { toast("Copy didn't work. Select the number instead."); }
    });
    $wa(el);
  }
  function $wa(root) { root.querySelectorAll("[data-wa]").forEach((a) => { a.href = "https://wa.me/" + window.NX.C.WHATSAPP + (a.dataset.wa ? "?text=" + encodeURIComponent(a.dataset.wa) : ""); }); }
  window.NX_ACCOUNTS = { paint };
})();
