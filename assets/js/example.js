// A sample paper marked line by line. Everything here is written by us as an example.
(function () {
  // [heading, [[part, marks, [[answer line, marks earned, marks available, examiner's note]…]]…]]
  const P = [
    ["1  A cyclist starts from rest and reaches 8.0 m/s in 5.0 s. She then rides at 8.0 m/s for 20 s.", "Motion", [
      ["(a) Calculate her acceleration during the first 5.0 s.", [["a = v / t = 8 / 5", 1, 1, "Right equation, right values."], ["a = 1.6 m/s²", 1, 1, "Correct, and the unit is there."]]],
      ["(b) Calculate the distance she travels at 8.0 m/s.", [["d = 8 × 20", 1, 1, "Correct method."], ["d = 160", 0, 1, "The number is right but the unit is missing. Write 160 m. One mark lost."]]]]],
    ["2  A metal block has a mass of 540 g and measures 10 cm by 5.0 cm by 4.0 cm.", "Density", [
      ["(a) Calculate its density in g/cm³.", [["volume = 10 × 5 × 4 = 200 cm³", 1, 1, "Volume found first. Good order."], ["density = 540 / 200 = 2.7 g/cm³", 1, 1, "Correct, with the unit."]]],
      ["(b) The density of water is 1.0 g/cm³. State and explain whether the block floats.", [["It sinks", 1, 1, "Correct statement."], ["because it is heavy", 0, 1, "Weight alone doesn't decide it. Compare densities: 2.7 is greater than 1.0. One mark lost."]]],
      ["(c) Name an instrument that measures the 4.0 cm side to the nearest 0.01 cm.", [["vernier calipers", 1, 1, "Suitable precision."]]]]],
    ["3  A 12 V supply is connected to a 4.0 Ω resistor and an 8.0 Ω resistor in series.", "Electricity", [
      ["(a) Calculate the current.", [["R = 4 + 8 = 12 Ω", 1, 1, "Series resistances added."], ["I = 12 / 12 = 1.0 A", 1, 1, "Correct."]]],
      ["(b) Calculate the potential difference across the 8.0 Ω resistor.", [["V = I R", 1, 1, "Right equation."], ["V = 1.0 × 4 = 4.0 V", 0, 1, "This uses the 4.0 Ω resistor. The question asks for the 8.0 Ω one: 8.0 V. One mark lost."]]],
      ["(c) A third resistor is connected in parallel with the 8.0 Ω resistor. State and explain what happens to the current from the supply.", [["It increases", 1, 1, "Correct."], ["because the total resistance is less", 1, 1, "Clear link between resistance and current."]]]]],
    ["4  A hot-water tank is heated by an electric heater.", "Thermal energy", [
      ["(a) Explain how thermal energy is conducted through the metal wall of the tank.", [["the particles vibrate more when heated", 1, 1, "Good start."], ["and they hit the particles next to them and pass it on", 1, 1, "Energy passed between neighbours."], ["until the other side is hot", 0, 1, "Metals also conduct by free electrons moving through the lattice. That point is missing. One mark lost."]]],
      ["(b) Explain why the heater's handle is plastic.", [["plastic is an insulator so you don't get burnt", 1, 1, "Accepted."]]],
      ["(c) Explain why the heater is near the bottom of the tank.", [["hot water rises and the cold water comes down to be heated", 1, 1, "A convection current, described well."]]]]]];
  const { $, $$, esc } = window.NX, still = matchMedia("(prefers-reduced-motion: reduce)").matches, L = [];
  P.forEach((q, i) => q[2].forEach((p) => p[1].forEach((a) => L.push({ q: i, t: a[0], got: a[1], max: a[2], note: a[3] })))); let n = 0, k = 0;
  $("#ppr").innerHTML = `<header>O Level Physics, sample test<span>20 marks</span><span>Name: A. Student (sample)</span></header>` + P.map((q, i) => `<section class="q"><h2><span>${esc(q[0])}</span><output data-o="${i}"></output></h2>${q[2].map((p) => `<div class="pp"><p><span>${esc(p[0])}</span><b>[${p[1].reduce((s, a) => s + a[2], 0)}]</b></p>${p[1].map((a) => `<div class="an" data-n="${k++}"><span class="hw">${esc(a[0])}</span><span class="pn"></span></div>`).join("")}</div>`).join("")}</section>`).join("");
  const sum = (f, w) => L.slice(0, n).filter(f).reduce((s, x) => s + x[w], 0), TICK = '<svg viewBox="0 0 24 24" aria-label="Mark earned"><path pathLength="1" d="M3 13l6 7L21 4"/></svg>', CROSS = '<svg viewBox="0 0 24 24" aria-label="Mark lost"><path pathLength="1" d="M5 5l14 14M19 5L5 19"/></svg>';
  let t = 0; const pl = $("#pl"), stop = () => { clearInterval(t); t = 0; pl.textContent = n >= L.length ? "Start again" : n ? "Carry on" : "Start marking"; };
  function step(move) { if (n >= L.length) return; const x = L[n], el = $(`.an[data-n="${n}"]`); $$(".an.now").forEach((a) => a.classList.remove("now")); el.classList.add("now"); $(".pn", el).innerHTML = x.got ? TICK : CROSS; if (!x.got) el.insertAdjacentHTML("beforeend", `<span class="mg">${esc(x.note)}</span>`); n++;
    $("#tt").textContent = sum(() => 1, "got"); $("#tx").textContent = sum(() => 1, "max"); $("#nt").textContent = x.note; $("#br").style.width = (n / L.length) * 100 + "%";
    if (n === L.length || L[n].q !== x.q) { const o = $(`[data-o="${x.q}"]`); o.textContent = sum((y) => y.q === x.q, "got") + "/" + sum((y) => y.q === x.q, "max"); o.classList.add("on"); }
    if (move) { const r = el.getBoundingClientRect(); if (r.top < 120 || r.bottom > innerHeight - (innerWidth <= 960 ? 260 : 120)) el.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "center" }); }
    if (n === L.length) done(); }
  function done() { stop(); $("#al").hidden = $("#nx").hidden = true; const got = sum(() => 1, "got"), max = sum(() => 1, "max"); $("#nt").textContent = `Finished. ${got} out of ${max}. The breakdown is below.`; const R = $("#rs"); R.hidden = false;
    R.innerHTML = `<h2>${got} out of ${max}. Four marks to win back.</h2><div class="cols"><div><h3>Question by question</h3>${P.map((q, i) => { const g = sum((y) => y.q === i, "got"), m = sum((y) => y.q === i, "max"); return `<div class="bar"><span>${i + 1}. ${q[1]}</span><span>${g} / ${m}</span><div class="meter"><i style="width:${(g / m) * 100}%"></i></div></div>`; }).join("")}</div>
      <div><h3>Where the marks went</h3><ul><li><b>A missing unit</b>Question 1(b)</li><li><b>A reason that wasn't a comparison</b>Question 2(b)</li><li><b>The wrong resistor</b>Question 3(b)</li><li><b>Free electrons left out</b>Question 4(a)</li></ul></div>
      <div><h3>What to do next</h3><ul><li><b>Circle the unit</b>before you leave any calculation.</li><li><b>Underline what's asked for</b>so you use the right value.</li><li><b>Learn conduction in metals</b>as two points: vibration and free electrons.</li></ul></div></div>
      <div class="row"><a class="btn btn-primary btn-lg" href="/check">Check your own answer</a><a class="btn btn-lg" href="/practice?q=phy-lift">Try a Physics question</a><a class="btn btn-ghost btn-lg" href="/report?id=sample">See a full written report</a></div>`; }
  function reset() { n = 0; $$(".an").forEach((a) => { a.classList.remove("now"); $(".pn", a).innerHTML = ""; const m = $(".mg", a); if (m) m.remove(); }); $$("[data-o]").forEach((o) => o.classList.remove("on")); $("#tt").textContent = $("#tx").textContent = 0; $("#br").style.width = 0; $("#rs").hidden = true; $("#al").hidden = $("#nx").hidden = false; }
  pl.onclick = () => { if (t) return stop(); if (n >= L.length) reset(); step(true); if (n < L.length) { t = setInterval(() => step(true), 1700); pl.textContent = "Pause"; } };
  $("#nx").onclick = () => { stop(); step(true); stop(); }; $("#al").onclick = () => { stop(); while (n < L.length) step(false); $("#rs").scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" }); };
})();
