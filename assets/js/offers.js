/* /offers?u=&k= : the "Stop these emails" link in an offer. Nothing changes until the button is pressed. */
(function () {
  const { api, $, btn, qs } = window.NX, b = $("#ofB"), h = $("#ofH"), p = $("#ofP"), u = qs("u"), k = qs("k"); let on = false;
  const bad = (t) => { h.textContent = "This link doesn't work."; p.textContent = t; b.hidden = true; };
  if (!u || !k) { bad("Open it again from the bottom of the email, or message us on WhatsApp and we'll stop the offers for you."); return; }
  b.hidden = false;
  b.onclick = async () => {
    btn(b, "loading"); const r = await api.offersMail({ u, k, on }).catch(() => ({ ok: false, reason: "network" })); btn(b, null);
    if (!r.ok) { if (r.reason === "link") bad("Open it again from the bottom of the email, or message us on WhatsApp and we'll stop the offers for you."); else p.textContent = "That didn't work. Check your internet and try again."; return; }
    on = !on ? true : false;
    h.textContent = r.on ? "You'll get our offers again." : "No more offers."; p.textContent = r.on ? "We'll email you when there's a better price." : "You won't get offers from us. Your account stays as it is.";
    b.textContent = r.on ? "Stop offer emails" : "Turn them back on"; b.className = "btn btn-lg " + (r.on ? "btn-primary" : "btn-line");
  };
})();
