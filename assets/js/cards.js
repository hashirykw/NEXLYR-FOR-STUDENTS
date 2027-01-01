/* Pure HTML builders shared by the pages and by scripts/build.mjs (which pre-renders them so
   nothing pops in on load). No DOM access in here. */
(function (root) {
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const money = (n) => "Rs " + Number(n).toLocaleString("en-US");

  const ARW = '<i class="of-a" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7"/></svg></i>';
  // the season pass: one wide ticket, with a date box that says how many papers a week that is
  function seasonCard(p, opts = {}) {
    return `<article class="ssn" id="season" data-season="${opts.signedIn ? "in" : ""}" data-n="${esc(p.checks_per_month)}"><div class="ssn-a"><h3>${esc(p.name)}</h3><p class="ssn-w">Pay once. Send ${esc(p.checks_per_month)} papers any time until your last exam.</p><ul>${(p.features || []).slice(1).map((f) => `<li>${esc(f)}</li>`).join("")}</ul></div><div class="ssn-c"><b class="ssn-n" aria-hidden="true">${esc(p.checks_per_month)}</b><label>When is your last exam?<input type="date" data-exam></label><p data-say aria-live="polite">25% more papers than five months of Student.</p></div><div class="ssn-b"><p><strong>${money(p.price_pkr)}</strong><span>one payment</span></p><a class="of-b" data-go href="${opts.signedIn ? "/portal?pay=season#billing" : "/join?plan=season"}">Get the pass${ARW}</a></div></article>`;
  }
  function planCard(p, opts = {}) {
    if (p.id === "season" || p.whole_period) return seasonCard(p, opts);
    const teacher = p.audience === "teacher";
    const hi = p.id === "pro";
    const cta = teacher
      ? `<a class="btn btn-line" href="/for-teachers#contact">Talk to us</a>`
      : p.price_pkr === 0
        ? `<a class="btn btn-line" href="/join?plan=free">Start free</a>`
        : `<a class="btn ${hi ? "btn-primary" : "btn-line"}" href="${opts.signedIn ? "/portal#billing" : "/join?plan=" + esc(p.id)}">Choose ${esc(p.name)}</a>`;
    if (!teacher) { const n = p.checks_per_month || 0, tag = { student: ["Recommended", "Start here if you practise every week."], pro: ["Best value", "125% more papers for twice the price."] }[p.id], F = (p.features || []).filter((f) => !/papers checked a month|more papers than/i.test(f));
      return `<article class="tkt tkt-${esc(p.id)}" id="${esc(p.id)}"><div class="tkt-a"><p class="tkt-t">${tag ? `<b>${tag[0]}</b>` : "<b>No card needed</b>"}</p><h3>${esc(p.name)}</h3><p class="tkt-p"><strong>${money(p.price_pkr)}</strong><span>${esc(p.price_note || "")}</span></p></div><div class="tkt-b"><p class="tkt-n"><b>${n}</b><span>${p.price_pkr ? "papers checked<br>a month, at most" : "papers checked<br>a month"}</span></p><p class="tkt-w">${esc(tag ? tag[1] : p.tagline || "")}</p><ul>${F.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>${cta.replace("btn-line", p.id === "student" ? "btn-primary" : "btn-line")}</div></article>`; }
    return `<article class="plan${hi ? " plan-hi" : ""}${teacher ? " plan-teacher" : ""}" id="${esc(p.id)}">
      <div class="plan-top">
        <h3 class="plan-name">${esc(p.name)}${hi ? ' <span class="tag tag-accent">Best value</span>' : ""}${teacher ? ' <span class="tag">For teachers</span>' : ""}</h3>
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
