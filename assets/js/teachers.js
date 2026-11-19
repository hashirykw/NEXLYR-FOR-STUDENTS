/* Teacher directory and public teacher pages (/teachers?t=slug). */
(async function () {
  const { api, $, esc, qs, C } = window.NX, K = window.NX_CARDS;
  const [teachers, subjects] = await Promise.all([api.teachers().catch(() => []), api.subjects().catch(() => [])]);
  const initials = (n) => n.replace(/^(sir|miss|ms|mr|mrs|dr)\.?\s+/i, "").split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  const photo = (t) => t.photo_path && api.live ? `style="background-image:url('${C.SUPABASE_URL}/storage/v1/object/public/avatars/${esc(t.photo_path)}')"` : "";
  const subName = (code) => { const s = subjects.find((x) => x.code === code); return s ? `${s.name} ${s.code}` : code; };

  const slug = qs("t");
  if (!slug) {
    $("#tGrid").innerHTML = teachers.length ? teachers.map((t) => `<li><a class="t-card" href="/teachers?t=${esc(t.slug)}">
      <div class="t-top"><span class="t-avatar" ${photo(t)}>${photo(t) ? "" : esc(initials(t.name))}</span><div style="min-width:0"><h3>${esc(t.name)}</h3><p>${esc(t.title || "")}</p></div></div>
      <div class="t-codes">${(t.subjects || []).map((c) => `<span class="tag">${esc(subName(c))}</span>`).join("")}</div>
      <div class="t-meta">${t.verified ? '<span class="tag tag-good">Verified</span>' : ""}<span class="num">${t.notes} note${t.notes === 1 ? "" : "s"}</span><span class="num">${t.lectures} lecture${t.lectures === 1 ? "" : "s"}</span>${t.city ? `<span>${esc(t.city)}</span>` : ""}</div></a></li>`).join("")
      : `<li class="empty" style="grid-column:1/-1">The first teachers are joining now. Check back soon.</li>`;
    return;
  }

  const t = teachers.find((x) => x.slug === slug);
  $("#directory").hidden = true; $("#profile").hidden = false;
  if (!t) { $("#profile").innerHTML = `<div class="empty" style="margin-top:var(--space-2xl)">This teacher's page isn't available. <a class="link" href="/teachers">See all teachers</a></div>`; return; }
  document.title = `${t.name} · Nexlyr for Students`;
  $("#pAvatar").outerHTML = `<span class="t-avatar t-avatar-lg" ${photo(t)}>${photo(t) ? "" : esc(initials(t.name))}</span>`;
  $("#pName").textContent = t.name; $("#pTitle").textContent = t.title || "";
  $("#pTags").innerHTML = (t.verified ? '<span class="tag tag-good">Verified teacher</span>' : "") + (t.subjects || []).map((c) => `<span class="tag">${esc(subName(c))}</span>`).join("") + (t.city ? `<span class="tag">${esc(t.city)}</span>` : "");
  $("#pBio").textContent = t.bio || "";
  $("#pNoteCount").textContent = t.notes; $("#pLecCount").textContent = t.lectures;
  const notes = await api.notes({ teacher: slug }).catch(() => []);
  $("#pNotes").innerHTML = notes.length ? notes.map((n) => K.noteRow(n, subjects.find((s) => s.id === n.subject_id))).join("") : `<li class="empty">No notes published yet.</li>`;
  $("#pNotes").addEventListener("click", (e) => { const b = e.target.closest("[data-note]"); if (b) location.href = `/notes?teacher=${slug}&open=${b.dataset.note}`; });
})();
