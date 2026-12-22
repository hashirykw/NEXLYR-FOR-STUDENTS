/* Lecture player. Unlisted YouTube underneath the site's own controls: students never touch YouTube's
   title link, logo or share button, the student ID drifts across the video, and the picture blacks
   out when the window loses focus. A browser can't block a phone's own screenshot or screen-record
   buttons — the moving ID is what traces a leaked copy. */
(function () {
  const { $, openModal, api } = window.NX;
  let yt = null, ready = null, timer = null, drift = null, who = "", cur = 0, played = 0, sent = 0;
  // real playing seconds only: a paused or hidden lecture adds nothing
  const flush = () => { if (!cur || !yt || !yt.getDuration || played < 3) return; const add = Math.min(90, played); played = 0; sent = Date.now(); api.saveWatch(cur, yt.getCurrentTime() || 0, yt.getDuration() || 0, add); };
  const fmt = (s) => { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };

  function loadApi() {
    if (ready) return ready;
    ready = new Promise((res) => {
      if (window.YT && window.YT.Player) return res();
      window.onYouTubeIframeAPIReady = res;
      const s = document.createElement("script"); s.src = "https://www.youtube.com/iframe_api"; document.head.appendChild(s);
    });
    return ready;
  }
  const stage = () => $("#stage");
  function msg(t) { const m = $("#plMsg"); m.hidden = !t; m.innerHTML = t || ""; }
  function paintPlay() { const p = yt && yt.getPlayerState && yt.getPlayerState() === 1; $("#plPlay").textContent = p ? "❚❚" : "▶"; $("#plPlay").setAttribute("aria-label", p ? "Pause" : "Play"); }
  function tick() {
    if (!yt || !yt.getDuration) return;
    const d = yt.getDuration() || 0, c = yt.getCurrentTime() || 0;
    if (yt.getPlayerState() === 1) { played += .5 * (yt.getPlaybackRate ? yt.getPlaybackRate() : 1); if (played >= 30) flush(); }
    if (d && document.activeElement !== $("#plSeek")) $("#plSeek").value = Math.round((c / d) * 1000);
    $("#plTime").textContent = fmt(c) + " / " + fmt(d);
  }
  function moveMark() { const w = $("#wm"); w.style.left = 5 + Math.random() * 60 + "%"; w.style.top = 6 + Math.random() * 80 + "%"; }

  async function open(id, studentLabel, start) {
    who = studentLabel || ""; flush(); cur = id; played = 0; start = Math.max(0, Math.floor(start || 0) - 5);
    $("#wm").textContent = who;
    openModal("player"); msg("");
    const l = await api.lecture(id).catch(() => null);
    $("#plTitle").textContent = (l && l.t) || "Lecture";
    if (!l) { msg("This lecture isn't available on your plan."); return; }
    if (!l.v) { msg("Preview mode: the lecture video plays here once Supabase is connected and a teacher adds the unlisted YouTube link."); return; }
    await loadApi();
    if (yt) { yt.loadVideoById({ videoId: l.v, startSeconds: start }); }
    else {
      yt = new YT.Player("ytHost", { videoId: l.v, playerVars: { controls: 0, disablekb: 1, modestbranding: 1, rel: 0, playsinline: 1, iv_load_policy: 3, fs: 0, start, origin: location.origin },
        events: { onStateChange: (e) => { paintPlay(); if (e.data === 0 || e.data === 2) flush(); }, onReady: () => { yt.playVideo(); } } });
    }
    clearInterval(timer); timer = setInterval(tick, 500);
    clearInterval(drift); moveMark(); drift = setInterval(moveMark, 5000);
  }
  function stop() { flush(); clearInterval(timer); cur = 0; document.dispatchEvent(new Event("nx:watched")); clearInterval(drift); try { yt && yt.stopVideo(); } catch (e) {} $("#player").classList.remove("full"); }

  document.addEventListener("DOMContentLoaded", () => {
    if (!$("#player")) return;
    $("#plPlay").addEventListener("click", () => { if (!yt || !yt.getPlayerState) return; yt.getPlayerState() === 1 ? yt.pauseVideo() : yt.playVideo(); });
    $("#shield").addEventListener("click", () => $("#plPlay").click());
    $("#plBack").addEventListener("click", () => yt && yt.seekTo(Math.max(0, yt.getCurrentTime() - 10), true));
    $("#plSeek").addEventListener("change", (e) => yt && yt.seekTo((e.target.value / 1000) * yt.getDuration(), true));
    $("#plSpeed").addEventListener("change", (e) => yt && yt.setPlaybackRate(+e.target.value));
    $("#plFull").addEventListener("click", async () => {
      const p = $("#player");
      if (document.fullscreenElement) { await document.exitFullscreen(); return; }
      if (p.requestFullscreen) { try { await p.requestFullscreen(); return; } catch (e) {} }
      p.classList.toggle("full");                       // iPhone: fill the window instead
    });
    document.addEventListener("fullscreenchange", () => $("#player").classList.toggle("full", !!document.fullscreenElement));
    $("#player").addEventListener("closed", stop);
    addEventListener("pagehide", flush);
    const black = (on) => { stage().classList.toggle("blackout", on); if (on) try { yt && yt.pauseVideo(); } catch (e) {} };
    window.addEventListener("blur", () => { if ($("#player").classList.contains("open")) black(true); });
    window.addEventListener("focus", () => black(false));
    document.addEventListener("visibilitychange", () => { if (document.hidden && $("#player").classList.contains("open")) black(true); });
    document.addEventListener("keydown", (e) => { if ($("#player").classList.contains("open") && (e.key === "PrintScreen" || e.metaKey && e.shiftKey)) black(true); });
    $("#stage").addEventListener("contextmenu", (e) => e.preventDefault());
  });
  window.NX_PLAYER = { open };
})();
