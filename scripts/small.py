# python3 -I scripts/small.py  → phone-sized copies of the big pictures, and card-sized copies of the subject drawings.
import glob, os
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + "/assets/img/"
for f in "check class parent plan notes report lecture".split():
    im = Image.open(f"{R}art/{f}.webp"); im = im.convert("RGBA" if "A" in im.getbands() else "RGB"); im.resize((800, round(im.height * 800 / im.width)), Image.LANCZOS).save(f"{R}art/{f}-800.webp", quality=74, method=6)
os.makedirs(R + "m3/s", exist_ok=True)
for p in glob.glob(R + "m3/*.webp"):
    if p.endswith(("-800.webp", "-1100.webp")): continue
    im = Image.open(p); im.thumbnail((240, 240), Image.LANCZOS); im.save(R + "m3/s/" + os.path.basename(p), quality=62, method=6)
