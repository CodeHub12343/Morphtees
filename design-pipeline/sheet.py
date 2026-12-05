# -*- coding: utf-8 -*-
"""One PDF for James: every design, both lighting states, and its description."""
import re, textwrap
from PIL import Image, ImageDraw, ImageFont
from catalogue import DESIGNS, PRICE

OUT = "C:/Users/HP/Morphtees/public/designs/"
BRAND = "C:/Users/HP/Morphtees/public/brand/"
F = "C:/Windows/Fonts/%s"
def font(n, s): return ImageFont.truetype(F % n, s)
def slug(s): return re.sub(r'(^-|-$)','',re.sub(r'[^a-z0-9]+','-',s.lower()))

pages = []

# cover
cov = Image.new("RGB", (1600, 1100), (26, 23, 48))
d = ImageDraw.Draw(cov)
lock = Image.open(BRAND + "logo-lockup.webp").convert("RGBA")
lock = lock.resize((700, round(lock.height * 700 / lock.width)), Image.LANCZOS)
cov.paste(lock, (90, 150), lock)
d.text((90, 150 + lock.height + 40), "The first twenty designs",
       font=font("arial.ttf", 38), fill=(255, 196, 37))
ages = Image.open(BRAND + "logo-ages.webp").convert("RGBA")
ages = ages.resize((300, round(ages.height * 300 / ages.width)), Image.LANCZOS)
cov.paste(ages, (1600 - 300 - 90, 1100 - ages.height - 80), ages)
for i, line in enumerate([
    "Every design is shown twice: indoors, where the line art is ready to color,",
    "and in sunlight, where the photochromic backdrop wakes up.",
    "",
    "The backdrop was colored by hand around each drawing — never inside it.",
    "Customers color the artwork themselves with permanent fabric markers;",
    "the solar ink is pre-printed at manufacture and is a separate component.",
    "",
    "Prices shown are proposed retail. Tee mock-ups are illustrative renders.",
]):
    d.text((90, 620 + i * 46), line, font=font("arial.ttf", 30), fill=(201, 196, 230))
pages.append(cov)

for src, crop, name, key, theme, inks, mk, badge, blurb in DESIGNS:
    s = slug(name)
    con = Image.open(OUT + s + "/concept.webp").convert("RGB")
    page = Image.new("RGB", (1600, 1100), (255, 255, 255))
    page.paste(con, (0, 0))
    d = ImageDraw.Draw(page)
    d.text((44, 925), "%s  ·  %s  ·  %s  ·  %s" % (name, theme, badge, PRICE[badge]),
           font=font("arialbd.ttf", 30), fill=(26, 23, 48))
    for i, line in enumerate(textwrap.wrap(blurb, 118)):
        d.text((44, 975 + i * 34), line, font=font("arial.ttf", 26), fill=(92, 87, 117))
    d.text((44, 1055), "Solar backdrop inks: %s   ·   printed around the line art only"
           % ", ".join(inks), font=font("arial.ttf", 24), fill=(124, 58, 237))
    pages.append(page)

pages[0].save(OUT + "morphtees-20-designs.pdf", save_all=True, append_images=pages[1:],
              resolution=150.0)
print("pages:", len(pages))
