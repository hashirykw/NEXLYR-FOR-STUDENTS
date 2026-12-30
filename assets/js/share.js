/* Result card: any [data-share] button, or NX_SHARE({ big, of, title, line }). Drawn on this device, nothing is uploaded. */
(function () {
  let dl = null;
  const wrap = (c, t, w) => { const L = []; let l = ""; for (const x of String(t).split(" ")) { const n = l ? l + " " + x : x; if (c.measureText(n).width > w && l) { L.push(l); l = x; } else l = n; } return L.concat(l); };
  async function draw(o) {
    const cv = document.createElement("canvas"), W = (cv.width = 1080), H = (cv.height = 1350), c = cv.getContext("2d"), D = '"Dela Gothic One"', B = '"Instrument Sans"';
    await Promise.all([document.fonts.load(`80px ${D}`), document.fonts.load(`600 40px ${B}`)]).catch(() => {});
    c.fillStyle = "#07090D"; c.fillRect(0, 0, W, H); c.strokeStyle = "rgba(243,244,241,.07)"; c.lineWidth = 1; for (let i = 45; i < H; i += 45) { c.beginPath(); c.moveTo(0, i); c.lineTo(W, i); c.moveTo(i, 0); c.lineTo(i, H); c.stroke(); }
    // the logo, large, in the top corner
    c.save(); c.translate(790, 190); c.scale(1.5, 1.5); c.fillStyle = "#F3F4F1"; c.fill(new Path2D("M66.98 -74 25.02 -74 -3.02 -21.58 -22.39 -46 -69.61 -46 -18.50 18.45 -18.50 74 18.50 74 18.50 16.64Z")); c.fillStyle = "#F0382B"; c.fill(new Path2D("M91.98 -59.63 74.51 -65.31 70.19 -52 87.65 -46.32 76.86 -31.46 88.19 -23.23 98.98 -38.09 109.78 -23.23 121.10 -31.46 110.31 -46.32 127.77 -52 123.45 -65.31 105.98 -59.63 105.98 -78 91.98 -78Z")); c.restore();
    c.fillStyle = "#F3F4F1"; c.font = `46px ${D}`; c.fillText("YourExaminer", 80, 132); c.fillStyle = "#C3CAD1"; c.font = `600 28px ${B}`; c.fillText("A project of Nexlyr Solutions", 80, 178);
    const big = String(o.big), of = o.of ? "/" + o.of : ""; let fs = 540; do { fs -= 10; c.font = `${fs}px ${D}`; } while (c.measureText(big + of).width > 910); const w = c.measureText(big).width, y = 790;
    c.fillStyle = "#F0382B"; c.fillText(big, 74, y); c.strokeStyle = "#F3F4F1"; c.lineWidth = 5; c.lineJoin = "round"; c.strokeText(of, 74 + w, y);
    c.fillStyle = "#F3F4F1"; c.font = `68px ${D}`; let ty = 910; wrap(c, o.title, 920).slice(0, 3).forEach((l) => { c.fillText(l, 80, ty); ty += 80; }); c.fillStyle = "#C3CAD1"; c.font = `600 38px ${B}`; wrap(c, o.line || "", 900).slice(0, 2).forEach((l) => { c.fillText(l, 80, ty); ty += 52; });
    c.fillStyle = "#F0382B"; c.fillRect(0, 1238, W, 112); c.fillStyle = "#07090D"; c.font = `650 36px ${B}`; c.fillText("Try one free", 80, 1307); c.textAlign = "right"; c.fillText("yourexaminer.com", W - 80, 1307);
    return new Promise((r) => cv.toBlob((b) => r(b), "image/png"));
  }
  window.NX_SHARE = async (o) => {
    const b = await draw(o), url = URL.createObjectURL(b), f = new File([b], "yourexaminer-result.png", { type: "image/png" }), can = navigator.canShare && navigator.canShare({ files: [f] });
    if (!dl) { dl = document.createElement("dialog"); dl.className = "shr"; dl.setAttribute("aria-label", "Share your result"); document.body.append(dl); dl.addEventListener("click", (e) => { if (e.target === dl || e.target.closest("[data-x]")) dl.close(); }); }
    dl.innerHTML = `<img src="${url}" width="1080" height="1350" alt="${window.NX.esc(`${o.big}${o.of ? " out of " + o.of : ""}. ${o.title}`)}"><div>${can ? '<button class="btn btn-primary" type="button" id="shrGo">Share</button>' : ""}<a class="btn ${can ? "btn-line" : "btn-primary"}" href="${url}" download="yourexaminer-result.png">Save picture</a><button class="btn btn-line" type="button" data-x>Close</button></div>`;
    const go = dl.querySelector("#shrGo"); if (go) go.onclick = () => navigator.share({ files: [f], text: "yourexaminer.com" }).catch(() => {}); dl.onclose = () => URL.revokeObjectURL(url); dl.showModal();
  };
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-share]"); if (!b) return; try { window.NX_SHARE(JSON.parse(b.dataset.share)); } catch (x) {} });
})();
