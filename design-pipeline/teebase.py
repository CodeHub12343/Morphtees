"""Cut a blank tee mock-up out of a product photo.

The site draws every tee from one image, public/brand/tee-base.webp: the garment
on a transparent background with the chest print area wiped back to clean fabric.
src/components/art/TeePhoto.tsx then lays each design into that square.

Run this to replace the shirt (for example with a higher-resolution original):

    python teebase.py --src shirt.png --out ../public/brand/tee-base.webp \
        --crop 18,18,609,662 --print 146,141,439,455

Then copy the printed "panel pct" numbers into PANEL in TeePhoto.tsx.

The background removal keys on a flat, even backdrop colour, flood-filled from
the border. It deliberately does NOT threshold on brightness: shirt shadows can
be darker than the backdrop, so a brightness cut eats holes in the garment.
"""

from __future__ import annotations

import argparse
from collections import deque

from PIL import Image, ImageFilter


def box(s: str) -> tuple[int, int, int, int]:
    x0, y0, x1, y1 = (int(v) for v in s.split(','))
    return x0, y0, x1, y1


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--src', required=True, help='source photo')
    ap.add_argument('--out', required=True, help='destination .webp')
    ap.add_argument('--crop', type=box, help='x0,y0,x1,y1 — trim to inside the backdrop first')
    ap.add_argument('--print', dest='print_box', type=box, required=True,
                    help='x0,y0,x1,y1 of the print area, in crop coordinates')
    ap.add_argument('--erase', type=box, action='append', default=[],
                    help='x0,y0,x1,y1 of an overlay to delete; repeatable')
    ap.add_argument('--bg', type=int, default=205, help='backdrop grey level')
    ap.add_argument('--tol', type=int, default=5, help='backdrop tolerance')
    args = ap.parse_args()

    src = Image.open(args.src).convert('RGB')
    if args.crop:
        src = src.crop(args.crop)
    W, H = src.size
    px = src.load()

    # Wipe the print area back to blank fabric; the design is laid over it later.
    p = args.print_box
    for y in range(max(0, p[1] - 3), min(H, p[3] + 4)):
        for x in range(max(0, p[0] - 3), min(W, p[2] + 4)):
            px[x, y] = (255, 255, 255)

    lo, hi = args.bg - args.tol, args.bg + args.tol

    def is_bg(x: int, y: int) -> bool:
        r, g, b = px[x, y]
        if abs(r - g) > 4 or abs(g - b) > 4:
            return False
        return lo <= (r + g + b) / 3 <= hi

    # Flood the backdrop in from the border, so enclosed shading stays opaque.
    outside = bytearray(W * H)
    q: deque[tuple[int, int]] = deque()
    for x in range(W):
        q.append((x, 0))
        q.append((x, H - 1))
    for y in range(H):
        q.append((0, y))
        q.append((W - 1, y))
    while q:
        x, y = q.popleft()
        i = y * W + x
        if outside[i] or not is_bg(x, y):
            continue
        outside[i] = 1
        if x > 0:
            q.append((x - 1, y))
        if x < W - 1:
            q.append((x + 1, y))
        if y > 0:
            q.append((x, y - 1))
        if y < H - 1:
            q.append((x, y + 1))

    for e in args.erase:
        for y in range(max(0, e[1]), min(H, e[3])):
            for x in range(max(0, e[0]), min(W, e[2])):
                outside[y * W + x] = 1

    alpha = Image.new('L', (W, H), 0)
    ap_ = alpha.load()
    for y in range(H):
        for x in range(W):
            ap_[x, y] = 0 if outside[y * W + x] else 255
    # Close pinholes where a deep crease happened to match the backdrop, then
    # soften the cut edge by a sub-pixel amount.
    alpha = alpha.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5))
    alpha = alpha.filter(ImageFilter.GaussianBlur(0.5))

    out = src.convert('RGBA')
    out.putalpha(alpha)
    bb = out.getbbox()
    out = out.crop(bb)
    out.save(args.out, 'WEBP', quality=95, method=6)

    nw, nh = out.size
    rel = (p[0] - bb[0], p[1] - bb[1], p[2] - bb[0], p[3] - bb[1])
    print(f'wrote {args.out}  {nw}x{nh}')
    print('TEE_RATIO = %d / %d' % (nw, nh))
    print('PANEL = { left: %.2f%%, top: %.2f%%, width: %.2f%%, height: %.2f%% }' % (
        rel[0] / nw * 100, rel[1] / nh * 100,
        (rel[2] - rel[0]) / nw * 100, (rel[3] - rel[1]) / nh * 100))


if __name__ == '__main__':
    main()
