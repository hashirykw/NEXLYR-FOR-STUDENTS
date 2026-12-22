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
  try { if (Object.keys(localStorage).some((k) => k === "nx-students-auth" && localStorage.getItem(k).length > 40)) { $$("[data-auth-out]").forEach((a) => (a.hidden = true)); $$("[data-auth-in]").forEach((a) => (a.hidden = false)); $$(".nb-go[data-join]").forEach((a) => { a.removeAttribute("data-join"); a.href = "/check"; a.querySelector("span").innerHTML = innerWidth < 561 && a.closest(".nb-a") ? "Check" : "Mark an answer"; if (at === "/parent") a.hidden = true; }); } } catch (e) {}
})();

// Footer fill, floating art and rows that rise into view. Everything stays readable without this script.
(function () {
  const RM = matchMedia("(prefers-reduced-motion:reduce)").matches, R = document.documentElement, $$ = (s) => [...document.querySelectorAll(s)];
  $$("[data-year]").forEach((n) => (n.textContent = new Date().getFullYear()));
  document.addEventListener("click", (e) => { if (e.target.closest(".nf-up")) { e.preventDefault(); scrollTo({ top: 0, behavior: RM ? "auto" : "smooth" }); } });
  if (RM) return;
  const ft = document.querySelector(".nf"), h = ft && ft.querySelector("h2"), FL = $$(".fl"), cl = (x) => Math.max(0, Math.min(1, x)); let on = 0;
  const paint = () => { on = 0; const vh = innerHeight; if (ft) { const b = h.getBoundingClientRect(); h.style.setProperty("--fh", cl((vh * .95 - b.top) / (vh * .3)).toFixed(3)); }
    FL.forEach((n) => { const p = n.parentNode.getBoundingClientRect(); if (p.bottom > -200 && p.top < vh + 200) n.style.setProperty("--py", ((p.top + p.height / 2 - vh / 2) / vh * (+n.dataset.k || 90)).toFixed(1)); }); };
  const ask = () => { if (!on) on = requestAnimationFrame(paint); }; addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask); paint();
  // rise: only what is still below the fold gets hidden, so nothing flashes
  const pick = () => $$(".hd,.fq,.qa details,.spx-r,.enq .side,.enq form,.nts2 .fan>*,.fee .l1,.fee .tk2,.still,.sheet,.tf>*,.ef>*,.lsec,.t-card,.plan-grid>*,.cmp").filter((n) => !n.classList.contains("lf") && n.getBoundingClientRect().top > innerHeight * .98);
  if (!("IntersectionObserver" in window)) return; R.classList.add("js-l");
  const io = new IntersectionObserver((L) => { let d = 0; L.forEach((x) => { if (x.isIntersecting) { x.target.style.setProperty("--d", Math.min(d++, 5)); x.target.classList.add("in"); io.unobserve(x.target); setTimeout(() => x.target.classList.remove("lf", "in"), 1500); } }); }, { rootMargin: "0px 0px -6% 0px" });
  const run = () => pick().forEach((n) => { n.classList.add("lf"); io.observe(n); }); run(); addEventListener("beforeprint", () => $$(".lf").forEach((n) => n.classList.remove("lf")));
})();

// Footer groups turn into tabs on small screens. The cookie card asks once, and the footer opens it again.
(function () {
  const G = [...document.querySelectorAll(".nf-c>div")]; G.forEach((g) => { g.querySelector("button").onclick = () => G.forEach((x) => x.classList.toggle("on", x === g)); });
  const K = "nx-cookies", get = () => { try { return localStorage.getItem(K); } catch (e) { return "essential"; } }; let c = null;
  const save = (v) => { try { localStorage.setItem(K, v); } catch (e) {} if (v === "all") c.classList.add("yum"); setTimeout(() => (c.dataset.off = ""), v === "all" ? 620 : 60); };
  function make() { c = document.createElement("section"); c.className = "ckc"; c.dataset.off = ""; c.setAttribute("aria-label", "Cookies");
    c.innerHTML = `<div class="ckc-h"><svg class="ckb" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 6a44 44 0 1 0 44 46 14 14 0 0 1-17-13A14 14 0 0 1 62 22 13 13 0 0 1 50 6Z" fill="#18C8F0" stroke="#07090D" stroke-width="4" stroke-linejoin="round"/><path d="M14 66a44 44 0 0 0 66 18" fill="none" stroke="#07090D" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 6"/><g fill="#07090D"><circle cx="34" cy="36" r="6"/><circle cx="55" cy="50" r="7"/><circle cx="31" cy="62" r="7"/><circle cx="60" cy="74" r="5.5"/><circle cx="76" cy="60" r="4"/></g><g fill="#F3F4F1"><circle cx="32.4" cy="34" r="1.8"/><circle cx="53" cy="47.6" r="2"/><circle cx="29" cy="59.6" r="2"/></g><g class="bt" fill="var(--color-paper-2,var(--paper2))" stroke="#07090D" stroke-width="4"><path d="M100 28a20 20 0 0 0-36 10 11 11 0 0 0 9 14 13 13 0 0 0 23 8" stroke-linejoin="round"/></g><g class="cr" fill="#18C8F0" stroke="#07090D" stroke-width="2"><circle cx="82" cy="46" r="4"/><circle cx="90" cy="38" r="3"/><circle cx="74" cy="40" r="2.6"/></g></svg><div><h2>One small cookie.</h2><p>It keeps you signed in, remembers your theme and counts visits. No ads, ever.</p></div></div>
      <div class="ckc-b"><button type="button" class="btn yes" data-c="all">Accept</button><button type="button" class="btn" data-c="essential">Only needed</button></div>
      <div class="ckc-s"><div><label class="ckc-r"><b>Needed</b><small>Sign-in, theme, sound and answers you haven't sent yet.</small><input type="checkbox" checked disabled></label><label class="ckc-r"><b>Visit counts</b><small>Lets us see that the same person came back. No names, never sold.</small><input type="checkbox" id="ckv"></label></div></div>
      <button type="button" class="ckc-m" aria-expanded="false">Choose for myself</button>`; document.body.append(c); const m = c.querySelector(".ckc-m"), v = c.querySelector("#ckv"); v.checked = get() === "all";
    m.onclick = () => { if (c.classList.contains("set")) return save(v.checked ? "all" : "essential"); c.classList.add("set"); m.setAttribute("aria-expanded", "true"); m.textContent = "Save my choice"; };
    c.querySelectorAll("[data-c]").forEach((b) => (b.onclick = () => save(b.dataset.c))); }
  const show = () => { if (c) c.remove(); make(); void c.offsetWidth; delete c.dataset.off; };
  document.addEventListener("click", (e) => { if (e.target.closest("[data-cookies]")) { show(); c.querySelector("button").focus({ preventScroll: true }); } }); if (!get()) setTimeout(show, 2200);
})();
