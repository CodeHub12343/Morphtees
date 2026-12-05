# -*- coding: utf-8 -*-
"""Cut the client's brand art into the pieces the site actually uses.

The five sheets James supplied are wide marketing banners. Dropped whole into a
phone layout they shrink to an illegible stripe, so each one is cropped down to
the single idea it carries best, exported at a size a phone can load quickly.
"""
import sys
from PIL import Image

SRC = "C:/Users/HP/AppData/Local/Temp/claude/5395dce12b0e5c35/3ed3ee18-879c-45dc-b4e6-c9f2aaace849/images/%s.jpg"
OUT = "C:/Users/HP/Morphtees/public/brand/%s.webp"

# name: (source sheet, left, top, right, bottom as fractions, longest edge in px)
CROPS = {
    # 29 — the lifestyle banner: a boy wearing a finished tee, the three views,
    # and the marker set.
    "wearing":    (29, 0.000, 0.000, 0.272, 1.000, 900),
    "three-views": (29, 0.272, 0.330, 0.800, 0.810, 1400),
    "marker-set": (29, 0.800, 0.330, 0.998, 0.810, 700),
    "promises":   (29, 0.270, 0.855, 0.998, 0.975, 1400),
    # 30 / 31 / 33 — indoor vs sunlight pairs, one per theme.
    "pair-lion":     (30, 0.085, 0.150, 1.000, 0.753, 1500),
    "pair-astro":    (31, 0.000, 0.192, 1.000, 0.772, 1500),
    "pair-dragon":   (33, 0.000, 0.192, 1.000, 0.772, 1500),
    # the three-step strip and the fact list, from the dragon sheet
    "steps":   (33, 0.015, 0.812, 0.520, 1.000, 1200),
    "facts":   (33, 0.530, 0.775, 0.995, 1.000, 1100),
}


def cut(name, spec):
    sheet, l, t, r, b, longest = spec
    im = Image.open(SRC % sheet).convert("RGB")
    w, h = im.size
    im = im.crop((int(l * w), int(t * h), int(r * w), int(b * h)))
    s = longest / max(im.size)
    if s < 1:
        im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    im.save(OUT % name, quality=82, method=5)
    return im.size


if __name__ == "__main__":
    only = set(sys.argv[1:])
    for name, spec in CROPS.items():
        if only and name not in only:
            continue
        print("%-14s %s" % (name, cut(name, spec)))
