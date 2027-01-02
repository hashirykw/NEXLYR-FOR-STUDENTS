// Full-length practice papers: print, show the scheme, mark the multiple choice, turn a mark into an estimated grade.
(function () {
  const all = (s) => [].slice.call(document.querySelectorAll(s)), b = document.querySelector("[data-all]"), word = b.textContent.replace("Show", ""), f = document.querySelector(".gt form"), inp = f.querySelector("input"), out = f.querySelector("output");
  all("[data-pr]").forEach((x) => { x.onclick = () => { const m = x.dataset.pr === "m", D = all(".ms"), was = D.map((d) => d.open); document.body.classList.toggle("pms", m); if (m) D.forEach((d) => { d.open = true; }); const back = () => { document.body.classList.remove("pms"); D.forEach((d, i) => { d.open = was[i]; }); removeEventListener("afterprint", back); }; addEventListener("afterprint", back); print(); }; });
  let last = 0; b.onclick = () => { if (Date.now() - last < 500) return; last = Date.now(); const D = all(".ms"), o = D.some((d) => !d.open); D.forEach((d) => { d.open = o; }); b.textContent = (o ? "Hide" : "Show") + word; };
  const grade = () => { const v = inp.value, n = +v, max = +f.dataset.m; if (v === "") { out.textContent = ""; return; } if (n < 0 || n > max || n % 1) { out.textContent = "Enter a whole number from 0 to " + max + "."; return; } const i = f.dataset.g.split(",").findIndex((x) => n >= +x); out.textContent = i < 0 ? "Below our estimate for an E." : "About " + (i === 0 || i === 4 ? "an " : "a ") + "ABCDE"[i] + " on this paper, by our estimate."; };
  inp.oninput = grade; f.onsubmit = (e) => { e.preventDefault(); grade(); };
  const mk = document.querySelector("[data-mark]"); if (mk) mk.onclick = () => { let s = 0; all(".mc").forEach((q) => { const a = q.dataset.a, c = q.querySelector(":checked"); q.classList.add("end"); [].slice.call(q.querySelectorAll("label")).forEach((l, i) => { l.classList.toggle("ok", String(i) === a); l.classList.toggle("no", !!c && c.value === String(i) && c.value !== a); }); if (c && c.value === a) s++; }); inp.value = s; grade(); all(".ms").forEach((d) => { d.open = true; }); document.getElementById("grades").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }); };
  // listening papers: read the recording aloud in French when the device can
  const S = window.speechSynthesis, say = all("[data-say]");
  if (S && say.length) {
    let on = null; const fr = () => S.getVoices().filter((v) => /^fr/i.test(v.lang)), show = () => { if (fr().length) say.forEach((x) => { x.hidden = false; }); };
    const stop = () => { S.cancel(); if (on) on.textContent = on.dataset.t; on = null; };
    say.forEach((x) => { x.dataset.t = x.textContent; x.onclick = () => { const same = on === x; stop(); if (same) return; on = x; x.textContent = "Stop"; const V = fr(), L = [].slice.call(x.parentNode.querySelectorAll("[data-v]")); L.forEach((p, i) => { const k = "ABC".indexOf(p.dataset.v), u = new SpeechSynthesisUtterance(p.textContent); u.voice = V[k % V.length]; u.lang = u.voice.lang; u.rate = .85; u.pitch = V.length > k ? 1 : [1.1, .8, 1.35][k]; if (i === L.length - 1) u.onend = () => { if (on === x) stop(); }; S.speak(u); }); }; });
    show(); S.onvoiceschanged = show; addEventListener("pagehide", stop);
  }
})();
