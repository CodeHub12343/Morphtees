# -*- coding: utf-8 -*-
"""Flat tee mock-up drawn in code, on a transparent ground so the same file sits on
a light card or a dark sunlight stage."""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

W, H = 1000, 1160

HALF = [
    (0.385, 0.072), (0.318, 0.060), (0.250, 0.082), (0.150, 0.140),
    (0.062, 0.212), (0.040, 0.250), (0.058, 0.300), (0.120, 0.395),
    (0.150, 0.430), (0.190, 0.420), (0.205, 0.372), (0.196, 0.470),
    (0.188, 0.640), (0.182, 0.820), (0.180, 0.930), (0.190, 0.952),
    (0.500, 0.958),
]


def silhouette():
    pts = [(x * W, y * H) for x, y in HALF]
    pts += [((1 - x) * W, y * H) for x, y in reversed(HALF)]
    return pts


def body_mask():
    m = Image.new('L', (W, H), 0)
    ImageDraw.Draw(m).polygon(silhouette(), fill=255)
    return m


def blank(shirt=(255, 255, 255)):
    body = body_mask()

    # the shirt itself, with soft fabric shading down the sides and under the collar
    cloth = Image.new('RGB', (W, H), shirt)
    shade = Image.new('L', (W, H), 0)
    ds = ImageDraw.Draw(shade)
    for x0 in (0.18 * W, 0.74 * W):
        ds.rectangle([x0, 0.18 * H, x0 + 0.08 * W, 0.95 * H], fill=46)
    ds.ellipse([0.33 * W, 0.03 * H, 0.67 * W, 0.22 * H], fill=34)
    shade = shade.filter(ImageFilter.GaussianBlur(34))
    cloth = Image.composite(Image.new('RGB', (W, H), (222, 220, 234)), cloth, shade)

    d = ImageDraw.Draw(cloth)
    d.ellipse([0.385 * W, 0.026 * H, 0.615 * W, 0.130 * H], fill=(246, 245, 251),
              outline=(205, 202, 221), width=6)
    d.ellipse([0.400 * W, 0.040 * H, 0.600 * W, 0.120 * H], fill=(255, 255, 255),
              outline=(208, 205, 224), width=4)
    d.line(silhouette() + [silhouette()[0]], fill=(198, 195, 215), width=4, joint='curve')

    out = Image.new('RGBA', (W, H), (0, 0, 0, 0))

    drop = Image.new('L', (W, H), 0)
    ImageDraw.Draw(drop).polygon([(x + 9, y + 15) for x, y in silhouette()], fill=70)
    drop = drop.filter(ImageFilter.GaussianBlur(18))
    out.paste(Image.new('RGBA', (W, H), (150, 146, 180, 255)), (0, 0), drop)

    out.paste(cloth.convert('RGBA'), (0, 0), body)
    return out


# The print is all-over: it runs across the body and the sleeves, right to the seams,
# the way the concept tees do. Only the collar band stays clean.
PRINT_TOP = 0.052


def _print_mask():
    m = body_mask().copy()
    d = ImageDraw.Draw(m)
    d.ellipse([0.381 * W, 0.022 * H, 0.619 * W, 0.134 * H], fill=0)   # collar stays white
    d.rectangle([0, 0, W, PRINT_TOP * H], fill=0)                      # shoulder seam
    return m.filter(ImageFilter.GaussianBlur(1.2))


PRINT_MASK = None


def place(tee, art):
    """Lay the artwork over the whole shirt and multiply it into the fabric, so the
    folds and shading still read through the print."""
    global PRINT_MASK
    if PRINT_MASK is None:
        PRINT_MASK = _print_mask()

    # cover the shirt, then centre-crop: no empty fabric left around the design
    s = max(W / art.width, H / art.height)
    a = art.resize((int(art.width * s) + 1, int(art.height * s) + 1), Image.LANCZOS)
    ox, oy = (a.width - W) // 2, int((a.height - H) * 0.40)
    a = a.crop((ox, oy, ox + W, oy + H)).convert('RGB')

    cloth = np.asarray(tee.convert('RGB')).astype(np.float32)
    ink = np.asarray(a).astype(np.float32)
    blended = cloth * (ink / 255.0)
    blended = blended * 0.9 + ink * 0.1
    printed = Image.fromarray(np.clip(blended, 0, 255).astype(np.uint8)).convert('RGBA')

    out = tee.copy()
    out.paste(printed, (0, 0), PRINT_MASK)
    return out
