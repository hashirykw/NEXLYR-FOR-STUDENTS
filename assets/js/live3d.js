// Turns a still subject picture into its moving 3D model. The model file only loads when a picture is on screen, and never for people who ask for less motion or less data.
(function () {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches || (navigator.connection && navigator.connection.saveData); let M = null, want = null;
  const load = () => M || (M = import("/assets/js/subj3d.js?v=2").catch(() => null));
  const L = (window.NX_LIVE = { on: !calm, mount(el, k) { if (calm) return; want = el; load().then((m) => { if (m && want === el && el.isConnected) try { m.mount(el, k); } catch (e) {} }); }, free() { want = null; if (M) M.then((m) => m && m.free()); }, look(x, y) { if (M) M.then((m) => m && m.look(x, y)); }, warm: load });
  const el = document.querySelector("[data-m3]"); if (!el || calm) return;
  const go = () => L.mount(el, el.dataset.m3); (window.requestIdleCallback || ((f) => setTimeout(f, 300)))(go, { timeout: 1500 });
  const box = el.closest("header") || el; box.addEventListener("pointermove", (e) => { const r = box.getBoundingClientRect(); L.look(((e.clientX - r.left) / r.width - 0.5) * 2, ((e.clientY - r.top) / r.height - 0.5) * 2); }, { passive: true });
})();
