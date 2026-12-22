// One navbar on every page: wide menus on a laptop, one full-screen menu on a phone.
(function () {
  const nav = document.getElementById("nav"); if (!nav) return;
  const $$ = (s) => [...nav.querySelectorAll(s)], H = document.documentElement, T = $$(".nb-t"), burger = nav.querySelector(".nb-m");
  const wide = matchMedia("(min-width:1081px)"), fine = matchMedia("(hover:hover) and (pointer:fine)"); let timer, opened = 0;
  const is = (b) => b.getAttribute("aria-expanded") === "true", set = (b, on) => { T.forEach((x) => x.setAttribute("aria-expanded", x === b && on)); if (on) opened = Date.now(); };
  const shut = () => T.forEach((x) => x.setAttribute("aria-expanded", "false"));
  const menu = (on) => { nav.classList.toggle("open", on); H.classList.toggle("nb-lock", on); burger.setAttribute("aria-expanded", on); burger.setAttribute("aria-label", on ? "Close menu" : "Menu"); if (!on) shut(); };
  T.forEach((b) => { const box = b.parentNode;
    b.onclick = () => { if (wide.matches && is(b) && Date.now() - opened < 400) return; const y = b.getBoundingClientRect().top; set(b, !is(b)); if (!wide.matches && is(b)) setTimeout(() => { const n = nav.querySelector(".nb-n"), r = b.getBoundingClientRect(); if (r.top < 80 || r.top > innerHeight * .55) n.scrollBy({ top: r.top - 96, behavior: "smooth" }); }, 300); };
    box.addEventListener("pointerenter", (e) => { if (!wide.matches || !fine.matches || e.pointerType !== "mouse") return; clearTimeout(timer); const any = T.some(is); timer = setTimeout(() => { if (!is(b)) set(b, true); }, any ? 60 : 110); });
    box.addEventListener("pointerleave", (e) => { if (!wide.matches || e.pointerType !== "mouse") return; clearTimeout(timer); timer = setTimeout(shut, 220); });
    box.addEventListener("keydown", (e) => { if (!/^Arrow(Down|Up)$/.test(e.key)) return; e.preventDefault(); if (!is(b)) set(b, true); const L = [...box.querySelectorAll(".nb-p a")], i = L.indexOf(document.activeElement); L[(i + (e.key === "ArrowDown" ? 1 : -1) + L.length) % L.length].focus({ preventScroll: wide.matches }); });
    box.addEventListener("focusout", (e) => { if (wide.matches && e.relatedTarget && !box.contains(e.relatedTarget)) set(b, false); }); });
  burger.onclick = () => menu(!nav.classList.contains("open"));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) { shut(); menu(false); } });
  document.addEventListener("pointerdown", (e) => { if (wide.matches && !nav.contains(e.target)) shut(); });
  document.addEventListener("keydown", (e) => { if (e.key !== "Escape") return; const b = T.find(is); if (nav.classList.contains("open")) { menu(false); burger.focus(); } else if (b) { shut(); b.focus(); } });
  wide.addEventListener("change", () => menu(false));
  // mark the page you are on, also inside past papers
  const at = location.pathname.replace(/\/$/, "") || "/"; $$("a[href]").forEach((a) => { const u = new URL(a.href); if (!a.closest(".nb-b") && !u.hash && !u.search && u.pathname === at && at !== "/") a.setAttribute("aria-current", "page"); });
  // signed in already? then "Sign in" becomes "My portal"
  try { if (Object.keys(localStorage).some((k) => k === "nx-students-auth" && localStorage.getItem(k).length > 40)) { $$("[data-auth-out]").forEach((a) => (a.hidden = true)); $$("[data-auth-in]").forEach((a) => (a.hidden = false)); $$(".nb-go[data-join]").forEach((a) => { a.removeAttribute("data-join"); a.href = "/check"; a.querySelector("span").textContent = "Mark an answer"; if (at === "/parent") a.hidden = true; }); } } catch (e) {}
})();

// Footer fill, floating art and rows that rise into view. Everything stays readable without this script.
(function () {
  const RM = matchMedia("(prefers-reduced-motion:reduce)").matches, R = document.documentElement, $$ = (s) => [...document.querySelectorAll(s)];
  $$("[data-year]").forEach((n) => (n.textContent = new Date().getFullYear()));
  document.addEventListener("click", (e) => { if (e.target.closest(".nf-up")) { e.preventDefault(); scrollTo({ top: 0, behavior: RM ? "auto" : "smooth" }); } });
  if (RM) return;
  const ft = document.querySelector(".nf"), art = ft && ft.querySelector(".nf-art"), h = ft && ft.querySelector("h2"), FL = $$(".fl"), cl = (x) => Math.max(0, Math.min(1, x)); let on = 0;
  const paint = () => { on = 0; const vh = innerHeight; if (ft) { const a = art.getBoundingClientRect(), b = h.getBoundingClientRect(); ft.style.setProperty("--fw", cl((vh - a.top) / (a.height * 1.02)).toFixed(3)); h.style.setProperty("--fh", cl((vh * .92 - b.top) / (vh * .42)).toFixed(3)); }
    FL.forEach((n) => { const p = n.parentNode.getBoundingClientRect(); if (p.bottom > -200 && p.top < vh + 200) n.style.setProperty("--py", ((p.top + p.height / 2 - vh / 2) / vh * (+n.dataset.k || 90)).toFixed(1)); }); };
  const ask = () => { if (!on) on = requestAnimationFrame(paint); }; addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask); paint();
  // rise: only what is still below the fold gets hidden, so nothing flashes
  const pick = () => $$(".hd,.fq,.qa details,.spx-r,.enq .side,.enq form,.nts2 .fan>*,.fee .l1,.fee .tk2,.still,.sheet,.tf>*,.ef>*,.lsec,.t-card,.plan-grid>*,.cmp").filter((n) => !n.classList.contains("lf") && n.getBoundingClientRect().top > innerHeight * .98);
  if (!("IntersectionObserver" in window)) return; R.classList.add("js-l");
  const io = new IntersectionObserver((L) => { let d = 0; L.forEach((x) => { if (x.isIntersecting) { x.target.style.setProperty("--d", Math.min(d++, 5)); x.target.classList.add("in"); io.unobserve(x.target); setTimeout(() => x.target.classList.remove("lf", "in"), 1500); } }); }, { rootMargin: "0px 0px -6% 0px" });
  const run = () => pick().forEach((n) => { n.classList.add("lf"); io.observe(n); }); run(); addEventListener("beforeprint", () => $$(".lf").forEach((n) => n.classList.remove("lf")));
})();
