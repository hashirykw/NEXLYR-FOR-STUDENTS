# python3 -I scripts/logo.py  → draws the logo everywhere: nav partial, favicons, app icons, and the teacher panel's copies.
# Five original bars, sharpened like pencils. Each bar has a lit side and a shaded side, over the site's own cyan.
import base64, io, os, re
from PIL import Image
from playwright.sync_api import sync_playwright
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); A = os.path.join(os.path.dirname(R), "admin.nexlyr-for-students")
STOPS = '<stop offset="0" stop-color="#5CE2FD"/><stop offset=".36" stop-color="#18C8F0"/><stop offset="1" stop-color="#0A6CBC"/>'
def grad(i, x2, y2, s=STOPS): return f'<linearGradient id="{i}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="{x2}" y2="{y2}">{s}</linearGradient>'
n = lambda v: f"{v:.2f}".rstrip("0").rstrip(".")
def pencil(x, y, w, h, tip, gap, fill, tf, cls=""):
    a, b = w * .3, w * .3; yb = y + h
    t = f'class="tp"' if cls else f'fill="{tf}"'
    return (f'<path fill="{fill}" d="M{n(x)} {n(y)}h{n(w)}V{n(yb)}h-{n(w)}z"/><path fill="#fff" opacity=".34" d="M{n(x)} {n(y)}h{n(a)}V{n(yb)}h-{n(a)}z"/><path opacity=".2" d="M{n(x+w-b)} {n(y)}h{n(b)}V{n(yb)}h-{n(b)}z"/>'
            f'<path {t} d="M{n(x)} {n(yb+gap)}h{n(w)}l-{n(w/2)} {n(tip)}z"/>')
nav = '<svg class="lg" viewBox="0 0 73 100" aria-hidden="true"><defs>' + grad("nxl", 62, 76) + '</defs>' + "".join(f'<g class="pc">{pencil(i*15.2, 0, 12.2, 80 if i < 3 else 52, 17, 3, "url(#nxl)", "", "tp")}</g>' for i in range(5)) + '</svg>'
p = os.path.join(R, "scripts/partials/nav.html"); s = open(p).read(); s, c = re.subn(r'<svg class="lg"[\s\S]*?</svg>', nav, s, count=1); assert c == 1; open(p, "w").write(s)
def tile(bg, fill, tf, r=24, k=1, defs=""):
    body = "".join(pencil(14.5 + i * 14.9, 14, 11.4, 52 if i < 3 else 33, 16, 3, fill, tf) for i in range(5)); o = 50 * (1 - k)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs>{grad("b", 88, 80)}{defs}</defs><rect width="100" height="100" rx="{r}" fill="{bg}"/><g transform="translate({n(o)} {n(o)}) scale({k})">{body}</g></svg>'
INK = '<linearGradient id="k" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#141B24"/><stop offset="1" stop-color="#05070A"/></linearGradient>'
ink = tile("url(#k)", "url(#b)", "#F3F4F1", defs=INK); cyan = tile("url(#c)", "#07090D", "#fff", defs=grad("c", 100, 100))
def png(g, svg, size, path, flat=False):
    d = g.evaluate("""async([s,n])=>{const i=new Image();i.src='data:image/svg+xml;base64,'+btoa(s);await i.decode();const c=document.createElement('canvas');c.width=c.height=n;c.getContext('2d').drawImage(i,0,0,n,n);return c.toDataURL()}""", [svg, size])
    im = Image.open(io.BytesIO(base64.b64decode(d.split(",")[1]))); (im.convert("RGB") if flat else im).save(path) if path else None; return im
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"]); g = b.new_page()
    for root, svg, own in ((R, ink, "students-logo.svg"), (A, cyan, "panel-logo.svg")):
        if not os.path.isdir(root): continue
        sq = svg.replace('rx="24"', 'rx="0"'); I = os.path.join(root, "assets/img")
        open(os.path.join(root, "favicon.svg"), "w").write(svg); open(os.path.join(I, own), "w").write(svg)
        png(g, sq, 180, f"{I}/apple-touch-icon.png", True)
        for z in (192, 512): png(g, svg, z, f"{I}/icon-{z}.png")
        png(g, re.sub(r'translate\([^)]*\) scale\([^)]*\)', 'translate(11 11) scale(.78)', sq), 512, f"{I}/icon-maskable.png", True)
        png(g, svg, 48, None).save(os.path.join(root, "favicon.ico"), sizes=[(16, 16), (32, 32), (48, 48)])
print("logo drawn")
