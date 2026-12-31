/* Visit counts, our own and nobody else's. Without "Accept" we count the visit but can't tell if the same person came back.
   Open the site once with ?nx=off to leave your own visits out (?nx=on brings them back). */
(function run() {
  if (document.prerendering) return document.addEventListener("prerenderingchange", run, { once: true });
  const L = localStorage, S = sessionStorage; let on = true, sid, src = "";
  try { const q = new URLSearchParams(location.search); if (q.get("nx") === "off") L.setItem("nx-nocount", "1"); if (q.get("nx") === "on") L.removeItem("nx-nocount");
    if (L.getItem("nx-nocount") || navigator.webdriver || !/(^|\.)yourexaminer\.com$/.test(location.hostname)) on = false;
    sid = S.getItem("nx-sid"); if (!sid) { sid = Math.random().toString(36).slice(2) + Date.now().toString(36); S.setItem("nx-sid", sid);
      const u = (q.get("utm_source") || "").toLowerCase(), r = document.referrer ? new URL(document.referrer).hostname.replace(/^(www|l|m|lm|out)\./, "") : "";
      src = u || (/google\./.test(r) ? "Google" : /instagram/.test(r) ? "Instagram" : /facebook|fb\./.test(r) ? "Facebook" : /whatsapp|wa\.me/.test(r) ? "WhatsApp" : /linkedin|lnkd/.test(r) ? "LinkedIn" : /chatgpt|openai/.test(r) ? "ChatGPT" : /youtu/.test(r) ? "YouTube" : /nexlyr/.test(r) ? "Nexlyr" : r) || "Direct"; S.setItem("nx-src", src); } else src = S.getItem("nx-src") || "Direct";
  } catch (e) { sid = sid || Math.random().toString(36).slice(2) + "nostore"; }
  const vid = () => { try { if (L.getItem("nx-cookies") !== "all") return; let v = L.getItem("nx-vid"); if (!v) { v = Math.random().toString(36).slice(2) + Date.now().toString(36); L.setItem("nx-vid", v); } return v; } catch (e) {} };
  const send = (o) => { if (!on) return; const b = JSON.stringify({ s: sid, v: vid(), p: location.pathname, r: src.slice(0, 60), d: innerWidth < 700 ? "phone" : innerWidth < 1100 && matchMedia("(pointer:coarse)").matches ? "tablet" : "laptop", ...o }); try { if (!navigator.sendBeacon("/api/t", new Blob([b], { type: "application/json" }))) throw 0; } catch (e) { fetch("/api/t", { method: "POST", headers: { "Content-Type": "application/json" }, body: b, keepalive: true }).catch(() => {}); } };
  send({ e: "view" }); if (location.pathname.startsWith("/demo")) send({ e: "demo" });
  let t0 = Date.now(), secs = 0; const hold = () => { secs += Math.min(1800, (Date.now() - t0) / 1000); t0 = Date.now(); };
  document.addEventListener("visibilitychange", () => { if (document.hidden) { hold(); if (secs > 1) send({ secs: Math.round(secs) }); } else t0 = Date.now(); });
  document.addEventListener("click", (e) => { const a = e.target.closest("a,button"); if (!a) return; const h = a.getAttribute("href") || ""; if (/wa\.me/.test(h)) send({ e: "whatsapp" }); else if (/^\/join/.test(h) || a.hasAttribute("data-join")) send({ e: "start" }); else if (a.id === "go") send({ e: "check" }); });
  window.NX_VISIT = (e) => send({ e });
})();
