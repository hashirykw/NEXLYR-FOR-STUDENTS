/* Step-by-step forms: <form class="steps"> with <fieldset class="step" data-title> groups.
   NX_STEPS(form, { onSubmit, skip(step) }) — validates each step before moving on. */
(function () {
  const COUNTRIES = ["Pakistan", "United Arab Emirates", "Saudi Arabia", "Qatar", "Oman", "Kuwait", "Bahrain", "United Kingdom", "Bangladesh", "Sri Lanka", "Malaysia", "Mauritius", "Kenya", "Nigeria", "Egypt", "India", "Other"];
  document.querySelectorAll("[data-countries]").forEach((s) => { s.innerHTML = COUNTRIES.map((c) => `<option>${c}</option>`).join(""); });
  document.querySelectorAll(".pw-show").forEach((b) => b.addEventListener("click", () => { const i = document.getElementById(b.getAttribute("aria-controls")); const show = i.type === "password"; i.type = show ? "text" : "password"; b.textContent = show ? "Hide" : "Show"; }));

  function checkField(input) {
    const f = input.closest(".field"); if (!f || input.type === "hidden" || input.closest("[hidden]")) return true;
    let ok = input.checkValidity();
    if (ok && input.type === "email") ok = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(input.value.trim());
    if (ok && input.hasAttribute("data-phone")) { const d = input.value.replace(/\D/g, ""); ok = d.length >= 7 && d.length <= 15; }
    f.classList.toggle("invalid", !ok); if (ok && input.value) f.classList.add("valid");
    return ok;
  }

  window.NX_STEPS = function (form, opts = {}) {
    const steps = () => [...form.querySelectorAll(".step")].filter((s) => !(opts.skip && opts.skip(s)));
    const names = form.querySelector(".step-names"), bar = form.querySelector(".progress i");
    const back = form.querySelector("[data-back]"), next = form.querySelector("[data-next]");
    let i = 0;
    function paint() {
      const list = steps();
      [...form.querySelectorAll(".step")].forEach((s) => (s.hidden = s !== list[i]));
      names.innerHTML = list.map((s, k) => `<li class="${k === i ? "on" : k < i ? "done" : ""}">${k + 1}. ${s.dataset.title}</li>`).join("");
      bar.style.width = ((i + 1) / list.length) * 100 + "%";
      back.hidden = i === 0;
      next.textContent = i === list.length - 1 ? (opts.finalLabel ? opts.finalLabel() : "Send") : "Next";
    }
    function valid() {
      const s = steps()[i]; let ok = true, first = null;
      s.querySelectorAll("input, select, textarea").forEach((el) => { if (!checkField(el)) { ok = false; first = first || el; } });
      if (ok && opts.validate) { const bad = opts.validate(s); if (bad) { ok = false; first = bad; } }
      if (first) first.focus();
      return ok;
    }
    form.addEventListener("input", (e) => { const f = e.target.closest(".field"); if (f && f.classList.contains("invalid")) checkField(e.target); });
    back.addEventListener("click", () => { i = Math.max(0, i - 1); paint(); form.scrollIntoView({ behavior: "smooth", block: "start" }); });
    form.addEventListener("submit", (e) => {
      e.preventDefault(); if (!valid()) return;
      if (i < steps().length - 1) { i++; paint(); const f = steps()[i].querySelector("input:not([type=hidden]), select, textarea"); f && f.focus({ preventScroll: true }); form.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
      opts.onSubmit && opts.onSubmit(next);
    });
    paint();
    return { paint, reset: () => { i = 0; paint(); } };
  };
})();
