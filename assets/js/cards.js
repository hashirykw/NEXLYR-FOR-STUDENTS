/* Pure HTML builders shared by the pages and by scripts/build.mjs (which pre-renders them so
   nothing pops in on load). No DOM access in here. */
(function (root) {
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const money = (n) => "Rs " + Number(n).toLocaleString("en-US");

  function planCard(p, opts = {}) {
    const teacher = p.audience === "teacher";
    const hi = p.id === "student";
    const cta = teacher
      ? `<a class="btn btn-line" href="/for-teachers#contact">Talk to us</a>`
      : p.price_pkr === 0
        ? `<a class="btn btn-line" href="/join?plan=free">Start free</a>`
        : `<a class="btn ${hi ? "btn-primary" : "btn-line"}" href="${opts.signedIn ? "/portal#billing" : "/join?plan=" + esc(p.id)}">Choose ${esc(p.name)}</a>`;
    return `<article class="plan${hi ? " plan-hi" : ""}${teacher ? " plan-teacher" : ""}" id="${esc(p.id)}">
      <div class="plan-top">
        <h3 class="plan-name">${esc(p.name)}${hi ? ' <span class="tag tag-accent">For weekly practice</span>' : ""}${teacher ? ' <span class="tag">For teachers</span>' : ""}</h3>
        <p class="plan-tag">${esc(p.tagline || "")}</p>
      </div>
      <p class="plan-price">${teacher ? "<b>Up to 50% off</b><span>for now, message us for a price</span>" : `<b>${money(p.price_pkr)}</b><span>${esc(p.price_note || "")}</span>`}</p>
      <ul>${(p.features || []).map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
      ${cta}
    </article>`;
  }

  function noteRow(n, subject) {
    const code = subject ? subject.code : "";
    const lvl = subject ? (subject.level === "A" ? "A Level" : "O Level") + " " + subject.name : "";
    return `<li><button class="note-row" type="button" data-note="${esc(n.id)}">
      <span class="code">${esc(code)}</span>
      <span style="min-width:0"><h3>${esc(n.title)}</h3><p>${esc([lvl, n.topic, n.teacher].filter(Boolean).join(" · "))}</p></span>
      <span class="side">${n.pages ? `<span class="pages num">${esc(n.pages)} pp</span>` : ""}${n.locked ? '<span class="tag tag-warn">Members</span>' : n.visibility === "members" ? '<span class="tag tag-good">Unlocked</span>' : '<span class="tag">Free</span>'}</span>
    </button></li>`;
  }

  function subjectLists(subjects) {
    const col = (lvl, title) => {
      const list = subjects.filter((s) => s.level === lvl);
      return `<div><h3>${title} <span>${list.length} syllabuses</span></h3><ul class="sub-list">${list.map((s) =>
        `<li><a href="/check?subject=${esc(s.level)}-${esc(s.code)}"><span>${esc(s.name)}</span><span class="code">${esc(s.code)}</span></a></li>`).join("")}</ul></div>`;
    };
    return col("O", "O Level") + col("A", "AS &amp; A Level");
  }

  root.NX_CARDS = { planCard, noteRow, subjectLists, esc };
})(typeof window !== "undefined" ? window : globalThis);
