/* Plans page: payment accounts from settings, plan cards refreshed from the database. */
(async function () {
  const { api, $, esc, toast, user } = window.NX, K = window.NX_CARDS;
  const signedIn = !!(await user());
  try {
    const plans = await api.plans();
    if (api.live || signedIn) $("#plansGrid").innerHTML = plans.filter((p) => p.audience === "student").map((p) => K.planCard(p, { signedIn })).join("\n");
  } catch (e) {}
  // last exam date -> papers a week, and the date goes along to the payment step
  const S = $("#season"); if (S) { const d = S.querySelector("[data-exam]"), iso = (n) => new Date(Date.now() + n * 864e5).toLocaleDateString("en-CA"); d.min = iso(1); d.max = iso(240);
    d.oninput = () => { const days = (new Date(d.value + "T23:59") - Date.now()) / 864e5, ok = d.value && d.value >= d.min && d.value <= d.max, a = S.querySelector("[data-go]"), base = signedIn ? "/portal?pay=season" : "/join?plan=season", w = Math.max(1, Math.round(days / 7));
      S.querySelector("[data-say]").textContent = ok ? `${w} week${w > 1 ? "s" : ""} away. That's about ${Math.max(1, Math.round(+S.dataset.n / Math.max(1, days / 7)))} papers a week.` : d.value ? "Pick a date in the next eight months." : ""; a.href = base + (ok ? "&exam=" + d.value : "") + (signedIn ? "#billing" : ""); }; }
  window.NX.mockText($("#main") || document.body);
  window.NX_ACCOUNTS.paint($("#accounts"));
})();
