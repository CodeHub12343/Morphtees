# -*- coding: utf-8 -*-
"""
MorphTees solar-backdrop renderer.

James's note: the AI will not colour the backdrop on its own, so the backdrop is
coloured here by hand -- deterministically, in code, from a mask.

The mask is the key to the product rule: starting from the border of the sheet we
flood through white pixels only, stopping at every ink stroke. What we reach is the
space AROUND the line art. Anything enclosed by a stroke is never reached, so the
solar ink can never land inside the drawing. That is the printed product: the
photochromic ink surrounds the design, the customer colours the design itself with
permanent markers.
"""
import numpy as np
from PIL import Image, ImageFilter

# Photochromic pigment families that exist as textile screen-printing inks.
SOLAR = {
    'red':     (232, 37, 43),
    'pink':    (255, 45, 149),
    'magenta': (214, 0, 139),
    'orange':  (255, 122, 24),
    'yellow':  (255, 212, 0),
    'green':   (34, 197, 94),
    'blue':    (56, 189, 248),
    'violet':  (124, 58, 237),
}


def load_art(path, size=1200):
    im = Image.open(path).convert('L')
    w, h = im.size
    s = size / max(w, h)
    if s < 1:
        im = im.resize((int(w * s), int(h * s)), Image.LANCZOS)
    return np.asarray(im).astype(np.float32)


def _sweep(out, free):
    """Propagate the reached-set one full pass in all four directions."""
    H, W = out.shape
    for i in range(1, H):
        out[i] |= out[i - 1] & free[i]
    for i in range(H - 2, -1, -1):
        out[i] |= out[i + 1] & free[i]
    for j in range(1, W):
        out[:, j] |= out[:, j - 1] & free[:, j]
    for j in range(W - 2, -1, -1):
        out[:, j] |= out[:, j + 1] & free[:, j]
    return out


def outside_mask(gray, thresh=150, close=1):
    """White space connected to the edge of the sheet: everything around the art.

    `close` thickens the ink before flooding. Hand-drawn line art has hairline gaps
    where two strokes nearly meet, and without this the fill escapes through one of
    them and spreads inside the character -- which would put solar ink inside the
    drawing, the one thing the product must never do.
    """
    ink = Image.fromarray(((gray <= thresh) * 255).astype(np.uint8))
    if close:
        ink = ink.filter(ImageFilter.MaxFilter(close * 2 + 1))
    free = np.asarray(ink) < 128
    out = np.zeros_like(free)
    out[0] = free[0]
    out[-1] = free[-1]
    out[:, 0] = free[:, 0]
    out[:, -1] = free[:, -1]
    for _ in range(12):
        n = int(out.sum())
        out = _sweep(out, free)
        if int(out.sum()) == n:
            break
    return out


def grow(mask, px=2):
    """Slide the fill a little way under the anti-aliased edge of each stroke so
    no white halo is left between the ink and the colour."""
    im = Image.fromarray((mask * 255).astype(np.uint8))
    im = im.filter(ImageFilter.MaxFilter(px * 2 + 1))
    return np.asarray(im) > 127


def _ramp(stops, t):
    """Piecewise-linear colour ramp over t in [0,1]."""
    n = len(stops) - 1
    x = np.clip(t, 0, 1) * n
    i = np.clip(x.astype(np.int32), 0, n - 1)
    f = (x - i)[..., None]
    a = np.array(stops, dtype=np.float32)[i]
    b = np.array(stops, dtype=np.float32)[np.minimum(i + 1, n)]
    return a * (1 - f) + b * f


def solar_field(shape, keys, angle=35.0, swirl=0.22, seed=7):
    """The hand-built backdrop: a sweep through the chosen photochromic inks with a
    slow swirl, a bright core and a little ink grain."""
    H, W = shape
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    xn, yn = xx / W, yy / H
    a = np.radians(angle)
    t = xn * np.cos(a) + yn * np.sin(a)
    t = (t - t.min()) / (t.max() - t.min())
    r = np.hypot(xn - 0.5, yn - 0.52) * 1.9
    t = np.clip(t + swirl * np.sin((xn * 2.3 + yn * 1.7) * np.pi) * 0.5 - 0.18 * (1 - r), 0, 1)

    stops = [SOLAR[k] for k in keys]
    rgb = _ramp(stops, t)

    # a bright core behind the figure, so the drawing reads against the colour
    core = np.clip(1.25 - r * 1.35, 0, 1)[..., None]
    rgb = rgb * (1 - core * 0.42) + np.float32([255, 255, 255]) * core * 0.42

    # screen-print grain
    rs = np.random.RandomState(seed)
    grain = rs.normal(0, 5.5, (H, W, 1)).astype(np.float32)
    return np.clip(rgb + grain, 0, 255)


def marker_field(shape, keys, seed=3):
    """Illustrative marker colouring INSIDE the line art, for the full-colour view.
    Permanent-marker colours, applied only to the enclosed areas."""
    H, W = shape
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    xn, yn = xx / W, yy / H
    t = np.clip(0.5 + 0.5 * np.sin((xn * 1.6 - yn * 1.1) * np.pi * 1.15), 0, 1)
    stops = [SOLAR[k] for k in keys]
    rgb = _ramp(stops, t)
    rs = np.random.RandomState(seed)
    rgb = rgb * 0.82 + 255 * 0.18  # markers sit lighter on white cotton
    return np.clip(rgb + rs.normal(0, 4, (H, W, 1)).astype(np.float32), 0, 255)


def edge_fade(shape, pad=0.085):
    """The printed panel has no hard edge on fabric: the ink fades out at the border."""
    H, W = shape
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    dx = np.minimum(xx, W - 1 - xx) / (W * pad)
    dy = np.minimum(yy, H - 1 - yy) / (H * pad)
    d = np.clip(np.minimum(dx, dy), 0, 1)
    return (d * d * (3 - 2 * d))[..., None]


def compose(gray, backdrop=None, inside=None, ink=(18, 18, 24), fade=True):
    """Lay the ink back over the colour. Ink coverage comes from the grey level, so
    the strokes keep their anti-aliasing."""
    H, W = gray.shape
    base = np.full((H, W, 3), 255.0, np.float32)
    if backdrop is not None:
        m, col = backdrop
        base = np.where(m[..., None], col, base)
    if inside is not None:
        m, col = inside
        base = np.where(m[..., None], col, base)
    if fade and (backdrop is not None or inside is not None):
        f = edge_fade(gray.shape)
        base = base * f + 255.0 * (1 - f)
    a = np.clip((255.0 - gray) / 255.0, 0, 1)[..., None]
    a = np.clip((a - 0.12) / 0.78, 0, 1)
    out = base * (1 - a) + np.float32(ink) * a
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))
