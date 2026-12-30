/* Class notes on a laptop: the page goes black for Print Screen, snipping shortcuts, printing, and when the window loses focus. NX_GUARD(el, on, label) */
(function () {
  let el = null, on = false, cover = null;
  const black = (v) => { if (!on || !el) return; if (v && !cover) { cover = document.createElement("div"); cover.className = "gdc"; cover.innerHTML = "<p><b>Screenshots are off here.</b>Click to carry on reading.</p>"; el.append(cover); cover.onclick = () => black(false); } else if (!v && cover) { cover.remove(); cover = null; } };
  addEventListener("keydown", (e) => { if (!on) return; const k = e.key.toLowerCase(); if (k === "printscreen" || (e.metaKey && e.shiftKey) || ((e.ctrlKey || e.metaKey) && (k === "p" || k === "s"))) { black(true); if (k === "p" || k === "s") e.preventDefault(); } }, true);
  addEventListener("keyup", (e) => { if (on && e.key === "PrintScreen") { black(true); try { navigator.clipboard.writeText("Screenshots are off for class notes on YourExaminer."); } catch (x) {} } }, true);
  addEventListener("blur", () => black(true)); document.addEventListener("visibilitychange", () => document.hidden && black(true)); addEventListener("beforeprint", () => black(true));
  window.NX_GUARD = (node, active, label) => { black(false); el = node; on = !!active; node.classList.toggle("gd", on); node.style.setProperty("--id", on && label ? `"${String(label).replace(/["\\]/g, "")}"` : ""); node.oncontextmenu = on ? (e) => e.preventDefault() : null; };
})();
