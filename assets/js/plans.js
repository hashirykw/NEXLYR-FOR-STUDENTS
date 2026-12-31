/* Plans page: payment accounts from settings, plan cards refreshed from the database. */
(async function () {
  const { api, $, esc, toast, user } = window.NX, K = window.NX_CARDS;
  const signedIn = !!(await user());
  try {
    const plans = await api.plans();
    if (api.live || signedIn) $("#plansGrid").innerHTML = plans.filter((p) => p.audience === "student").map((p) => K.planCard(p, { signedIn })).join("\n");
  } catch (e) {}
  window.NX_ACCOUNTS.paint($("#accounts"));
})();
