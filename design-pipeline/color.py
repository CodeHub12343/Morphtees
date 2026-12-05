# -*- coding: utf-8 -*-
"""
Coloring the artwork itself, the way a person with markers would.

The earlier pass washed a gradient across everything inside the lines. That reads as
an airbrush, not as coloring. Markers give FLAT color inside each closed shape, with
crisp edges at the ink, so this module finds every closed shape and fills it with one
color: regions are labelled with a run-length union-find, then each region takes a
single marker color chosen from the design's palette by where it sits and how big it
is. Tiny shapes (eyes, teeth, sparkles, highlights) are left white, which is what
makes a colored page look deliberate rather than filled in.
"""
import numpy as np

# A 12-color permanent fabric marker set, the kind that ships with the kit.
MARKERS = {
    'red':      (214, 40, 40),
    'scarlet':  (236, 85, 45),
    'orange':   (247, 148, 29),
    'gold':     (252, 199, 40),
    'yellow':   (255, 230, 90),
    'green':    (62, 170, 90),
    'leaf':     (142, 201, 86),
    'teal':     (42, 172, 170),
    'blue':     (40, 110, 200),
    'sky':      (104, 180, 236),
    'violet':   (124, 74, 190),
    'pink':     (236, 90, 160),
    'brown':    (140, 92, 56),
    'sand':     (219, 180, 130),
    'grey':     (150, 152, 166),
    'slate':    (96, 104, 128),
}


class _UF:
    def __init__(self):
        self.p = [0]

    def add(self):
        self.p.append(len(self.p))
        return len(self.p) - 1

    def find(self, a):
        p = self.p
        while p[a] != a:
            p[a] = p[p[a]]
            a = p[a]
        return a

    def union(self, a, b):
        ra, rb = self.find(a), self.find(b)
        if ra != rb:
            self.p[max(ra, rb)] = min(ra, rb)


def label_regions(mask):
    """Connected components of `mask`, by runs. Returns (labels, count)."""
    H, W = mask.shape
    labels = np.zeros((H, W), np.int32)
    uf = _UF()
    prev = []  # (start, end, label) of the row above

    for y in range(H):
        row = mask[y]
        d = np.diff(np.concatenate(([0], row.view(np.int8), [0])))
        starts = np.flatnonzero(d == 1)
        ends = np.flatnonzero(d == -1)
        cur = []
        for s, e in zip(starts, ends):
            lab = 0
            for ps, pe, pl in prev:
                if ps < e and s < pe:          # the runs touch
                    if lab == 0:
                        lab = pl
                    else:
                        uf.union(lab, pl)
            if lab == 0:
                lab = uf.add()
            labels[y, s:e] = lab
            cur.append((s, e, lab))
        prev = cur

    # flatten the union-find and renumber
    root = np.array([uf.find(i) for i in range(len(uf.p))], np.int32)
    uniq, root = np.unique(root, return_inverse=True)
    labels = root[labels]
    return labels, len(uniq)


def _shade(rgb, f):
    c = np.array(rgb, np.float32)
    return tuple(np.clip(c * f + 255 * (1 - f) * (f < 1), 0, 255)) if f < 1 else tuple(np.clip(c * f, 0, 255))


def _bboxes(labels, n):
    H, W = labels.shape
    yy, xx = np.mgrid[0:H, 0:W]
    f = labels.ravel()
    x0 = np.full(n, W, np.int32); x1 = np.zeros(n, np.int32)
    y0 = np.full(n, H, np.int32); y1 = np.zeros(n, np.int32)
    np.minimum.at(x0, f, xx.ravel()); np.maximum.at(x1, f, xx.ravel())
    np.minimum.at(y0, f, yy.ravel()); np.maximum.at(y1, f, yy.ravel())
    return x0, y0, x1, y1


def marker_fill(mask, palette, seed=0, white_below=0.00018, highlight=0.0012,
                skin=None, faces=()):
    """
    Flat marker color per closed shape.

    `palette` is a list of MARKERS keys, ordered: the first entries carry the body of
    the drawing, the later ones the accents. Where a shape sits in the picture decides
    which of them it gets, so neighbouring shapes stay in the same colour family and
    the result reads as one deliberate colouring job.
    """
    H, W = mask.shape
    labels, n = label_regions(mask)
    rs = np.random.RandomState(seed)

    area = np.bincount(labels.ravel(), minlength=n).astype(np.float32)
    yy, xx = np.mgrid[0:H, 0:W]
    cx = np.bincount(labels.ravel(), weights=xx.ravel(), minlength=n) / np.maximum(area, 1)
    cy = np.bincount(labels.ravel(), weights=yy.ravel(), minlength=n) / np.maximum(area, 1)

    cols = np.array([MARKERS[k] for k in palette], np.float32)
    k = len(palette)

    xn, yn = cx / W, cy / H
    # a slow field over the picture, so colour families hold together in space
    f = (0.5 + 0.5 * np.sin((xn * 1.9 + yn * 1.3) * np.pi + 0.7)
         + 0.35 * np.sin((xn * 3.7 - yn * 2.9) * np.pi))
    idx = np.clip((f / 1.35 * k).astype(np.int32), 0, k - 1)

    total = float(mask.sum()) or 1.0
    frac = area / total

    out = np.zeros((n, 3), np.float32)
    for i in range(n):
        c = cols[idx[i]].copy()
        # big shapes a touch softer, small shapes a touch stronger: marker pressure
        if frac[i] > 0.06:
            c = c * 0.86 + 255 * 0.14
        elif frac[i] < highlight:
            c = c * 1.1
        c = c * (0.94 + 0.12 * rs.rand())
        out[i] = np.clip(c, 0, 255)

    if skin is not None and faces:
        # Faces are marked by hand in the catalogue, one point per character, because
        # no rule reliably tells a face from any other rounded shape in a drawing.
        # The shape under the point takes the skin tone.
        tone = np.array(MARKERS[skin], np.float32)
        for k, (fx, fy) in enumerate(faces):
            lab = int(labels[int(np.clip(fy, 0, 1) * (H - 1)), int(np.clip(fx, 0, 1) * (W - 1))])
            if lab and frac[lab] < 0.06:
                out[lab] = np.clip(tone * (0.97 + 0.05 * (k % 2)), 0, 255)

    # the smallest shapes stay white: eyes, teeth, sparkles, catch-lights
    white = frac < white_below
    out[white] = 255.0
    out[0] = 255.0

    rgb = out[labels]
    return np.where(mask[..., None], rgb, 255.0), n
