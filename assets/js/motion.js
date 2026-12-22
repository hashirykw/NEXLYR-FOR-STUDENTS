// One way of moving, for the whole site. Words rise into place, lists arrive in order, numbers count, subject drawings come alive.
// Nothing here runs for people who ask for less motion, and every page reads the same without it.
(function () {
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches, R = document.documentElement, $$ = (s, r = document) => [...r.querySelectorAll(s)], fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
  if (RM || !("IntersectionObserver" in window)) return; R.classList.add("js-m");
  const once = (fn, m) => new IntersectionObserver((L, io) => { let d = 0; L.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); fn(e.target, d++); } }); }, { rootMargin: m || "0px 0px -8% 0px" });
  // ── headlines, word by word. Children such as the hollow words keep their own style.
  const words = (h) => { let w = 0; const walk = (n) => [...n.childNodes].forEach((c) => { if (c.nodeType === 3) { if (!c.textContent.trim()) return; const f = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach((t) => { if (!t) return; if (/^\s+$/.test(t)) return f.append(" "); const a = document.createElement("span"), b = document.createElement("span"); a.className = "wd"; b.textContent = t; b.style.setProperty("--w", w++); a.append(b); f.append(a); }); c.replaceWith(f); } else if (c.nodeType === 1 && !/^(BR|SVG|IMG|BUTTON|A|I)$/i.test(c.tagName)) walk(c); }); walk(h); h.classList.add("mo"); };
  const say = once((h) => { h.classList.add("go"); setTimeout(() => h.classList.remove("mo", "go"), 2200); });
  const heads = () => $$("main h1,main h2").filter((h) => !h.closest("dialog,.hero,.card,.sht,.dash,.ds,.rm,.rm-h,.hp,.ckc,[hidden]") && !h.id && !h.matches(".mo,.word") && !h.querySelector(".wd") && parseFloat(getComputedStyle(h).fontSize) >= 25);
  // ── groups arrive in order
  const GROUP = ".sg2 li,.own li,.yl li,.cp li,.tl2 li,.shb section,.trap,.qk,.tk1,.bill,.as3 a,.who3 button,.dk article,.rows .rw,.board .day,.wk button,.gst,.mz .tl,.pan,.cam,.mr li,.how li,.fq2 details,.plan-card,.t-row,.spc,.svc,.steps>*,.note-rows li", rise = once((n, d) => { n.style.setProperty("--d", Math.min(d, 9)); n.classList.add("go"); setTimeout(() => n.classList.remove("mv", "mvw", "go"), 1900); });
  const start = () => {
    heads().forEach((h) => { words(h); say.observe(h); });
    $$(GROUP).filter((n) => !n.closest("dialog,[hidden]") && !n.classList.contains("lf") && n.getBoundingClientRect().top > innerHeight * .55 && n.getBoundingClientRect().left < innerWidth).forEach((n) => { n.classList.add("mv"); rise.observe(n); });
    $$(".dk .im,.page-head img,.lsec img").filter((n) => n.getBoundingClientRect().top > innerHeight * .6).forEach((n) => { n.classList.add("mvw"); rise.observe(n); });
    const fa = document.querySelector(".nf-art"); if (fa) { [...fa.children].forEach((n, i) => n.style.setProperty("--d", i)); const f = document.querySelector(".nf"); once(() => fa.classList.add("go"), "0px 0px 60px 0px").observe(f); }
    // numbers count up once
    const cnt = once((b) => { const m = /^(\d{2,4})(%?)$/.exec(b.textContent.trim()); if (!m) return; const to = +m[1], t0 = performance.now(), f = (t) => { const k = Math.min(1, (t - t0) / 1100), e = 1 - Math.pow(1 - k, 4); b.textContent = Math.round(to * e) + m[2]; if (k < 1 && b.isConnected) requestAnimationFrame(f); }; requestAnimationFrame(f); }); $$(".kp b,.spx-r b").forEach((b) => cnt.observe(b));
  };
  // ── the hero's letters
  const h1 = document.querySelector(".hero h1"); if (h1) { let w = 0; const go = (n) => [...n.childNodes].forEach((c) => { if (c.nodeType === 3) { const f = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach((k) => { if (!k) return; if (/^\s+$/.test(k)) return f.append(" "); const g = document.createElement("span"); g.style.cssText = "display:inline-block;white-space:nowrap"; [...k].forEach((t) => { const s = document.createElement("span"); s.className = "lt"; s.style.setProperty("--w", w++); s.textContent = t; g.append(s); }); f.append(g); }); c.replaceWith(f); } else if (c.nodeName !== "BR") go(c); }); go(h1); }
  // ── running subject names: they lean on the speed of the scroll

  // ── reading line along the top
  const p = document.createElement("i"); p.className = "prg"; p.setAttribute("aria-hidden", "true"); document.body.append(p); let q = 0; const pr = () => { q = 0; const h = R.scrollHeight - innerHeight; p.style.setProperty("--s", h > 200 ? Math.min(1, scrollY / h).toFixed(4) : 0); }; addEventListener("scroll", () => { if (!q) q = requestAnimationFrame(pr); }, { passive: true }); pr();
  // ── a small, exact burst when something is ticked off
  const burst = (x, y) => { const b = document.createElement("div"); b.className = "brst"; b.style.left = x + "px"; b.style.top = y + "px"; b.innerHTML = Array.from({ length: 12 }, (_, i) => `<i style="--a:${i * 30}"></i>`).join(""); document.body.append(b); setTimeout(() => b.remove(), 700); };
  const at = (n) => { const r = n.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2); };
  document.addEventListener("click", (e) => { const c = e.target.closest(".ck,#fi"); if (c && c.getAttribute("aria-pressed") !== "false") at(c); }); document.addEventListener("change", (e) => { if (e.target.checked && e.target.closest(".tk3")) at(e.target.closest(".tk3").querySelector("i") || e.target); });
  // ── buttons lean a few pixels towards the pointer
  if (fine) { let cur = null; document.addEventListener("pointermove", (e) => { const b = e.target.closest && e.target.closest(".btn,.nb-go,.nf-al"); if (cur && cur !== b) cur.style.translate = ""; cur = b; if (b && !b.disabled) { const r = b.getBoundingClientRect(); b.style.translate = `${((e.clientX - r.left) / r.width - .5) * 7}px ${((e.clientY - r.top) / r.height - .5) * 5}px`; } const c = e.target.closest && e.target.closest(".sg2 a,.own a"); if (c) { const r = c.getBoundingClientRect(); c.style.setProperty("--mx", e.clientX - r.left + "px"); c.style.setProperty("--my", e.clientY - r.top + "px"); } }, { passive: true }); }
  // ── every subject card: the drawing under the pointer moves; on a phone it is the one in the middle of the screen
  const cards = $$(".im3[data-k]"); if (cards.length) { $$(".sg2 a,.own a").forEach((a) => { const g = document.createElement("i"); g.className = "gw"; g.setAttribute("aria-hidden", "true"); a.append(g); });
    if (fine) cards.forEach((c) => { const a = c.closest("a"); a.addEventListener("pointerenter", () => window.NX_LIVE && NX_LIVE.mount(c, c.dataset.k)); a.addEventListener("pointermove", (e) => { const r = a.getBoundingClientRect(); window.NX_LIVE && NX_LIVE.look(((e.clientX - r.left) / r.width - .5) * 2, ((e.clientY - r.top) / r.height - .5) * 2); }, { passive: true }); a.addEventListener("focus", () => window.NX_LIVE && NX_LIVE.mount(c, c.dataset.k)); });
    else { let t; const near = () => { let b = null, d = 1e9; cards.forEach((c) => { const r = c.getBoundingClientRect(); if (!r.width) return; const k = Math.abs(r.top + r.height / 2 - innerHeight * .48) + r.left * .02; if (k < d) { d = k; b = c; } }); if (b && d < innerHeight * .4 && window.NX_LIVE) NX_LIVE.mount(b, b.dataset.k); }; addEventListener("scroll", () => { clearTimeout(t); t = setTimeout(near, 180); }, { passive: true }); setTimeout(near, 900); } }
  addEventListener("beforeprint", () => $$(".mv,.mvw,.mo").forEach((n) => n.classList.remove("mv", "mvw", "mo")));
  if (document.readyState === "complete") start(); else addEventListener("load", start);
})();
