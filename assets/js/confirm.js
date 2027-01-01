/* The 6-digit email code: used on sign-up, in the portal and in the checker. NX_CONFIRM(el, { email, sent, done }) */
(function () {
  const { api, esc } = window.NX;
  const WHY = { code: "That code doesn't match. Check the newest email.", expired: "That code has run out. Send a new one.", slow_down: "Too many tries. Wait an hour, or message us.", mail_off: "Our email isn't sending right now. Message us and we'll confirm you by hand.", network: "No connection. Try again.", server: "That didn't work. Try again." };
  window.NX_CONFIRM = (el, o = {}) => {
    el.innerHTML = `<form class="cfm" novalidate><div><h2>Confirm your email.</h2><p>${o.sent === false ? `We couldn't email <b>${esc(o.email || "you")}</b> yet. Press "Send a code", or message us and we'll confirm you by hand.` : o.sent ? `We sent a 6-digit code to <b>${esc(o.email || "your email")}</b>. Look in spam too.` : `Your first check opens once <b>${esc(o.email || "your email")}</b> is confirmed.`}</p></div>
      <div class="cfm-r"><label class="sr" for="cfmI">6-digit code</label><input class="input" id="cfmI" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="000000"><button class="btn btn-primary" type="submit">Confirm</button></div>
      <p class="er2" role="alert"></p><p class="cfm-f"><button type="button" class="link">${o.sent ? "Send it again" : "Send a code"}</button><a class="link" href="https://wa.me/${window.NX.C.WHATSAPP}?text=${encodeURIComponent("Hi YourExaminer, please confirm my account: " + (o.email || ""))}">Message us</a></p></form>`;
    const f = el.querySelector("form"), i = el.querySelector("input"), er = el.querySelector(".er2"), again = el.querySelector("button.link"), say = (r) => { er.textContent = WHY[r] || WHY.server; };
    const ok = () => { el.innerHTML = '<div class="cfm ok"><h2>Email confirmed.</h2><p>You can send your papers now.</p></div>'; window.NX_SOUND && NX_SOUND("done"); o.done && o.done(); };
    i.oninput = () => { i.value = i.value.replace(/\D/g, ""); er.textContent = ""; if (i.value.length === 6) f.requestSubmit(); };
    f.onsubmit = async (e) => { e.preventDefault(); if (i.value.length !== 6) { er.textContent = "Type all 6 digits."; return i.focus(); } const b = f.querySelector("[type=submit]"); if (b.disabled) return; b.disabled = true; const r = await api.verify({ code: i.value }); b.disabled = false; if (r.ok) return ok(); say(r.reason); i.select(); };
    again.onclick = async () => { again.disabled = true; er.textContent = "Sending"; const r = await api.verify({ send: true }); if (r.done) return ok(); if (r.ok) { er.textContent = "Sent. It can take a minute."; let n = 45; const t = setInterval(() => { again.textContent = `Send again in ${--n}`; if (n < 1) { clearInterval(t); again.textContent = "Send it again"; again.disabled = false; } }, 1000); } else { say(r.reason); again.disabled = false; } };
  };
})();
