# MorphTees design pipeline

James's note: *"AI isn't coloring in the back drop only so we need to do the back drop
colors by hand. Then have a final image like the concept image."*

That is what this folder does. No image generator touches the backdrop here — it is
painted from a mask, in code, so it can never land inside the drawing.

| file | what it does |
| --- | --- |
| `solar.py` | the mask and the paint: flood the sheet from its border through white only, stopping at every stroke. What is reached is the space **around** the line art; anything enclosed by a stroke is never reached. The photochromic ramp is painted into that mask alone. |
| `color.py` | colouring the artwork itself: every closed shape is found with a run-length union-find and filled with ONE flat marker colour, the way a person with markers would. Tiny shapes stay white as highlights, and each character's face takes a skin tone from the point marked in `faces.json`. |
| `tee.py` | the tee mock-up, drawn in code on a transparent ground so one file sits on a light card or a dark sunlight stage. The print is all-over: it covers the body and the sleeves to the seams, only the collar stays clean. |
| `faces.json` | one point per character, marked by hand. No rule tells a face from any other rounded shape, so the shape under the point is the one that gets the skin tone. |
| `catalogue.py` | the twenty designs: source art, crop, name, theme, solar inks, marker inks, badge, description. |
| `gen.py` | renders every view for all twenty into `public/designs/<slug>/`. |
| `emit.py` | writes `src/data/products.ts` from the catalogue. |
| `sheet.py` | builds `public/designs/morphtees-20-designs.pdf` — one page per design, both lighting states, with its description. |

## Rendered views, per design

- `line` / `sun` / `marker` / `full` — flat artwork: line art, line art + solar backdrop,
  colored with markers, colored + solar backdrop.
- `tee-*` (760px) and `card-*` (380px) — the same views on the tee.
- `concept.webp` — the two-up sheet in the shape of James's concept image.

## Ink palette

Backdrop: only the photochromic pigment families that exist as textile screen-printing
inks — red, pink, magenta, orange, yellow, green, blue, violet (`solar.SOLAR`).

Artwork: a 12-colour permanent fabric marker set (`color.MARKERS`). Each design names
its own ordered palette in `catalogue.py`, body colours first, accents last.

## Why the ink is closed before flooding

`outside_mask(..., close=2)` thickens the line work before the flood runs. Hand-drawn
art has hairline gaps where two strokes nearly meet; without closing them the fill
escapes through one and spreads inside the character — which would put solar ink
inside the drawing, the one thing the product must never do. On several designs this
was happening across whole faces before it was fixed.

## Re-running

    python gen.py                      # re-render all twenty  (~2.5 min)
    python gen.py mermaid-lagoon       # or just one, by slug
    python emit.py     # rewrite src/data/products.ts
    python sheet.py    # rebuild the client PDF

Source line art is read from the path at the top of `gen.py`. Needs Pillow + numpy.
