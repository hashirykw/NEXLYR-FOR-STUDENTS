// Bottom dock on every page: light or dark, and sounds. Also the ink cursor. Sounds are synthesised, nothing is downloaded.
(function () {
  const R = document.documentElement, get = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const dark = () => R.dataset.mode === "dark", RM = matchMedia("(prefers-reduced-motion:reduce)").matches;
  // ── sound: a pencil tap, a tick, a page, a bell. Short and quiet.
  let ac, on = get("nx-sound") !== "off";
  const ctx = () => { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); return ac; };
  const tone = (f, at, len, v, type) => { const c = ctx(), o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at; o.type = type || "sine"; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(c.destination); o.start(t); o.stop(t + len + .02); };
  const tap = (f, at, len, v) => { const c = ctx(), n = Math.ceil(c.sampleRate * len), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 5); const s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(); q.type = "bandpass"; q.frequency.value = f; q.Q.value = 1.6; g.gain.value = v; s.buffer = b; s.connect(q).connect(g).connect(c.destination); s.start(c.currentTime + at); };
  const S = { tap: () => tap(2300, 0, .035, .3), tick: () => { tap(1900, 0, .04, .28); tap(2900, .07, .06, .26); }, open: () => { tap(700, 0, .05, .34); tone(392, 0, .12, .04, "triangle"); }, on: () => { tone(523, 0, .14, .06, "triangle"); tone(784, .07, .2, .05, "triangle"); }, off: () => tone(330, 0, .14, .05, "triangle"), done: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .085, .42, .05, "triangle")), bell: () => [0, .55, 1.1].forEach((a) => { tone(880, a, .9, .12); tone(1320, a, .6, .05); }), no: () => { tone(220, 0, .16, .06, "triangle"); tone(196, .1, .2, .05, "triangle"); } };
  const play = (n) => { if (on && S[n]) try { S[n](); } catch (e) {} };
  window.NX_SOUND = play;
  document.addEventListener("click", (e) => { const b = e.target.closest("button,a,summary,[role=option],label"); if (!b || b.closest(".dock")) return; play(b.matches("summary,[aria-haspopup],[aria-expanded]") ? "open" : b.matches(".pt,.ck,[data-ok]") || b.querySelector("input[type=checkbox]") ? "tick" : "tap"); });
  // ── dock
  const d = document.createElement("div"); d.className = "dock";
  d.innerHTML = `<button type="button" id="dkT"><span class="sw"></span><span class="tx"></span></button><button type="button" id="dkS"><svg class="wv" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 10v4"/></svg><span class="tx"></span></button>`;
  document.body.append(d); const bt = d.querySelector("#dkT"), bs = d.querySelector("#dkS");
  const paint = () => { bt.querySelector(".tx").textContent = dark() ? "Dark" : "Light"; bt.setAttribute("aria-label", dark() ? "Dark theme. Switch to light" : "Light theme. Switch to dark"); bs.setAttribute("aria-pressed", on); bs.querySelector(".tx").textContent = on ? "Sound on" : "Sound off"; bs.setAttribute("aria-label", on ? "Sound on" : "Sound off"); };
  bt.onclick = () => { const m = dark() ? "light" : "dark", f = () => { R.dataset.mode = m; dispatchEvent(new Event("nx-mode")); paint(); }; put("nx-mode", m); document.startViewTransition && !RM ? document.startViewTransition(f) : f(); play("on"); };
  bs.onclick = () => { on = !on; put("nx-sound", on ? "on" : "off"); paint(); if (on) play("on"); };
  delete R.dataset.tone; try { localStorage.removeItem("nx-tone"); } catch (e) {} paint();   // the old paper colours are gone
  // ── phones: step aside on the way down, come back on the way up or when the page rests
  { let y = scrollY, rest; addEventListener("scroll", () => { const s = scrollY, dn = s > y + 6, up = s < y - 6; if (dn && s > 160) d.classList.add("away"); else if (up) d.classList.remove("away"); if (dn || up) y = s; clearTimeout(rest); rest = setTimeout(() => d.classList.remove("away"), 1400); }, { passive: true }); }
  // ── depth: panels lean towards the cursor, their artwork floats a little in front
  if (matchMedia("(hover:hover) and (pointer:fine)").matches && !RM) { let cur = null; const PICK = ".page-head,.dk article,.sg2 a,.plan,.t-card,.pph,.gate,.lsec,.cta,.tf,.ef,.sheet";
    const flat = (n) => { n.style.transition = "transform .7s cubic-bezier(.16,1,.3,1)"; n.style.transform = ""; n.style.setProperty("--ax", "0px"); n.style.setProperty("--ay", "0px"); };
    document.addEventListener("pointermove", (e) => { const n = e.target.closest && e.target.closest(PICK); if (cur && cur !== n) flat(cur); cur = n; if (!n) return; const r = n.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5, k = r.width > 700 ? 2.4 : 6; n.style.transition = "transform .18s linear"; n.style.transform = `perspective(1300px) rotateX(${-y * k}deg) rotateY(${x * k}deg)`; n.style.setProperty("--ax", x * -22 + "px"); n.style.setProperty("--ay", y * -16 + "px"); }, { passive: true }); }
  // ── the ink cursor
  if (matchMedia("(hover:hover) and (pointer:fine)").matches && !RM) { const n = document.createElement("i"); n.className = "nib"; document.body.append(n); let x = 0, y = 0, a = 0, b = 0, go = 0;
    const step = () => { a += (x - a) * .22; b += (y - b) * .22; n.style.transform = `translate(${a}px,${b}px)`; go = Math.abs(x - a) + Math.abs(y - b) > .3 ? requestAnimationFrame(step) : 0; };
    addEventListener("pointermove", (e) => { x = e.clientX; y = e.clientY; if (!n.classList.contains("on")) { a = x; b = y; } n.classList.add("on"); n.classList.toggle("big", !!e.target.closest("a,button,label,summary,[role=option],.pn")); if (!go) go = requestAnimationFrame(step); }, { passive: true }); document.documentElement.addEventListener("pointerleave", () => n.classList.remove("on"));
    addEventListener("pointerdown", (e) => { const s = document.createElement("i"); s.className = "blot"; s.style.left = e.clientX + "px"; s.style.top = e.clientY + "px"; document.body.append(s); setTimeout(() => s.remove(), 600); }); }
})();
