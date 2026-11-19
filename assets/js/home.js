/* Home: latest notes, and plan cards refreshed from the database when it is connected. */
(async function () {
  const { api, $, toast } = window.NX, K = window.NX_CARDS;
  const list = $("#latestNotes");
  try {
    const [notes, subs] = await Promise.all([api.notes({}), api.subjects()]);
    const top = notes.slice(0, 5);
    list.innerHTML = top.length ? top.map((n) => K.noteRow(n, subs.find((s) => s.id === n.subject_id))).join("")
      : `<li class="empty">Teachers' notes appear here as soon as they are published.</li>`;
    list.addEventListener("click", (e) => { const b = e.target.closest("[data-note]"); if (b) location.href = "/notes?open=" + b.dataset.note; });
  } catch (e) { list.innerHTML = `<li class="empty">Notes could not load. Refresh to try again.</li>`; }

  if (api.live) {
    try {
      const plans = await api.plans(), grid = $("#plansGrid");
      const html = plans.map((p) => K.planCard(p)).join("\n");
      if (plans.length && grid.dataset.v !== html) grid.innerHTML = html;
    } catch (e) {}
  }
})();
