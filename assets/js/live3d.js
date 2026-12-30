// Turns a still subject picture into its moving 3D model. The model file only loads when a picture is on screen, and never for people who ask for less motion or less data.
(function () {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches || (navigator.connection && navigator.connection.saveData); let M = null, want = null;
  const load = () => M || (M = import("/assets/js/subj3d.js?v=4").catch(() => null));
  const L = (window.NX_LIVE = { on: !calm, mount(el, k) { if (calm) return; want = el; load().then((m) => { if (m && want === el && el.isConnected) try { m.mount(el, k); } catch (e) {} }); }, free() { want = null; if (M) M.then((m) => m && m.free()); }, look(x, y) { if (M) M.then((m) => m && m.look(x, y)); }, warm: load });
  // all the still drawings on the page move while they are on screen
  if (!calm) { const find = () => { const I = [...document.querySelectorAll('img[src*="/img/models/"]')].filter((i) => !i.closest(".rib,.nb,[data-m3]") && !i._f3); if (!I.length) return; I.forEach((i) => { i._f3 = 1; io.observe(i); }); }; let ready = 0; const wait = [], io = new IntersectionObserver((E) => { const G = E.filter((e) => e.isIntersecting).map((e) => e.target); if (!G.length) return; G.forEach((i) => io.unobserve(i)); wait.push(...G); clearTimeout(ready); ready = setTimeout(() => { const g = wait.splice(0); load().then((m) => m && m.fleet && m.fleet(g)); }, 120); }, { rootMargin: "160px" }); let t; const soon = () => { clearTimeout(t); t = setTimeout(find, 180); };
    const start = () => { find(); new MutationObserver((E) => { if (E.some((e) => [...e.addedNodes].some((n) => n.nodeType === 1 && !n.classList.contains("fl3")))) soon(); }).observe(document.body, { childList: true, subtree: true }); }; const idle = () => (window.requestIdleCallback || ((f) => setTimeout(f, 400)))(start, { timeout: 2500 }); document.readyState === "complete" ? idle() : addEventListener("load", idle); }
  const el = document.querySelector("[data-m3]"); if (!el || calm) return;
  const go = () => L.mount(el, el.dataset.m3); (window.requestIdleCallback || ((f) => setTimeout(f, 300)))(go, { timeout: 1500 });
  const box = el.closest("header") || el; box.addEventListener("pointermove", (e) => { const r = box.getBoundingClientRect(); L.look(((e.clientX - r.left) / r.width - 0.5) * 2, ((e.clientY - r.top) / r.height - 0.5) * 2); }, { passive: true });
})();
