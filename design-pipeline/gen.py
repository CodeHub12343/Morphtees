# -*- coding: utf-8 -*-
import os, re, sys, time
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import color, solar, tee
from catalogue import DESIGNS, FACES, PRICE, SKIN

SRC = "C:/Users/HP/AppData/Local/Temp/claude/5395dce12b0e5c35/3ed3ee18-879c-45dc-b4e6-c9f2aaace849/images/"
OUT = "C:/Users/HP/Morphtees/public/designs/"
BRAND = "C:/Users/HP/Morphtees/public/brand/"
F = "C:/Windows/Fonts/%s"


def logo(crop, height, light=False):
    """One of the exported logo crops, scaled to `height`.

    The glow version is the one to paste on the navy bars; `light` is the
    silhouette, for a pale surface where the halo would read as a smudge.
    """
    im = Image.open("%slogo-%s%s.webp" % (BRAND, crop, "-light" if light else ""))
    im = im.convert("RGBA")
    return im.resize((round(im.width * height / im.height), height), Image.LANCZOS)

def font(name, size):
    return ImageFont.truetype(F % name, size)

def slugify(s):
    return re.sub(r'(^-|-$)', '', re.sub(r'[^a-z0-9]+', '-', s.lower()))

def pill(d, box, text, fnt, fill, fg="white", r=28):
    d.rounded_rectangle(box, radius=r, fill=fill)
    w = d.textlength(text, font=fnt)
    d.text(((box[0]+box[2]-w)/2, (box[1]+box[3])/2 - fnt.size*0.68), text, font=fnt, fill=fg)

def concept(name, indoor, sun, inks):
    """A single sheet in the shape of the concept image: the tee indoors, the same
    tee in sunlight, and the rule that holds the product together."""
    W, H = 1600, 900
    img = Image.new("RGB", (W, H), (250, 249, 253))
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, W, 112], fill=(26, 23, 48))
    mark = logo("wordmark", 58)
    img.paste(mark, (44, 27), mark)
    d.text((44 + mark.width + 28, 40), name, font=font("arialbd.ttf", 34), fill=(255, 255, 255))
    d.text((W - 430, 44), "Solar-Active Color Art Tee", font=font("arial.ttf", 24), fill=(255, 196, 37))

    th = 560
    for i, (im, label, sub, col) in enumerate((
            (indoor, "INDOOR VIEW", "Line art ready to color with permanent markers", (26, 23, 48)),
            (sun, "IN SUNLIGHT", "Solar ink activates the background only", (124, 58, 237)))):
        t = im.resize((int(im.width * th / im.height), th), Image.LANCZOS)
        x = 120 + i * 740 + (420 - t.width) // 2
        img.paste(t, (x, 158), t)
        cx = 120 + i * 740 + 210
        pill(d, (cx - 190, 740, cx + 190, 800), label, font("arialbd.ttf", 30), col)
        s = font("arial.ttf", 21)
        d.text((cx - d.textlength(sub, font=s) / 2, 814), sub, font=s, fill=(92, 87, 117))

    # indoors on the left, sunlight on the right
    d.polygon([(852, 430), (806, 398), (806, 418), (762, 418), (762, 442),
               (806, 442), (806, 462)], fill=(255, 45, 149))

    d.rectangle([0, H - 54, W, H], fill=(26, 23, 48))
    note = ("Solar ink is pre-printed AROUND the line art and never inside it   •   "
            "Backdrop colors: %s   •   Illustrative render" % ", ".join(inks))
    d.text((44, H - 38), note, font=font("arial.ttf", 20), fill=(201, 196, 230))
    return img


def main(only=None):
    t0 = time.time()
    for src, crop, name, key, theme, inks, mk, badge, blurb in DESIGNS:
        slug = slugify(name)
        if only and slug not in only:
            continue
        dest = OUT + slug
        os.makedirs(dest, exist_ok=True)

        im = Image.open(SRC + src + ".jpg").convert("L")
        if crop:
            w, h = im.size
            a, b, c, dd = crop
            im = im.crop((int(a * w), int(b * h), int(c * w), int(dd * h)))
        s = 1100 / max(im.size)
        if s < 1:
            im = im.resize((int(im.width * s), int(im.height * s)), Image.LANCZOS)
        g = np.asarray(im).astype(np.float32)

        # close=2 seals the hairline gaps in the line art, so the backdrop can never
        # escape into a character; grow back by the same amount plus the anti-aliasing
        out = solar.grow(solar.outside_mask(g, close=2), 4)
        inside = (g > 150) & ~out
        sun_rgb = solar.solar_field(g.shape, inks, seed=abs(hash(slug)) % 999)
        # flat marker colour per closed shape: the artwork itself gets coloured
        mk_rgb, regions = color.marker_fill(inside, mk, seed=abs(hash(name)) % 999,
                                            skin=SKIN, faces=FACES.get(name, ()))

        # the print runs to the seams, so the artwork keeps its own edges here
        line = solar.compose(g, fade=False)
        sun = solar.compose(g, backdrop=(out, sun_rgb), fade=False)
        full = solar.compose(g, backdrop=(out, sun_rgb), inside=(inside, mk_rgb), fade=False)
        # coloured indoors: markers only, the solar backdrop is invisible without sun
        marker = solar.compose(g, inside=(inside, mk_rgb), fade=False)
        for n, i in (("line", line), ("sun", sun), ("full", full), ("marker", marker)):
            i.save("%s/%s.webp" % (dest, n), quality=86, method=5)

        t_in = tee.place(tee.blank(), line)
        t_sun = tee.place(tee.blank(), sun)
        t_full = tee.place(tee.blank(), full)
        t_mark = tee.place(tee.blank(), marker)
        for n, i in (("tee-indoor", t_in), ("tee-sun", t_sun), ("tee-full", t_full),
                     ("tee-marker", t_mark)):
            i.resize((760, int(tee.H * 760 / tee.W)), Image.LANCZOS).save(
                "%s/%s.webp" % (dest, n), quality=86, method=5)

        concept(name, t_in, t_sun, inks).save("%s/concept.webp" % dest, quality=84, method=5)
        print("%-24s %-28s %4d shapes %5.1fs" % (slug, ",".join(inks), regions, time.time() - t0))

    print("total %.1fs" % (time.time() - t0))

main(set(sys.argv[1:]) or None)
