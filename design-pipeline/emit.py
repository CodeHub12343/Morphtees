# -*- coding: utf-8 -*-
import io, re, json
from catalogue import DESIGNS, PRICE
from solar import SOLAR

def slugify(s): return re.sub(r'(^-|-$)','',re.sub(r'[^a-z0-9]+','-',s.lower()))
def hexc(k):
    r,g,b = SOLAR[k]; return '#%02X%02X%02X' % (r,g,b)

rows=[]
for src, crop, name, key, theme, inks, mk, badge, blurb in DESIGNS:
    slug=slugify(name)
    ink_list=", ".join(inks[:3])
    rows.append("""  {
    slug: '%s',
    name: '%s',
    theme: '%s',
    themeKey: '%s',
    blurb: %s,
    detail:
      %s,
    price: '%s',
    badge: '%s',
    inks: [%s],
    bg: '%s',
    c1: '%s',
    c2: '%s',
  },""" % (slug, name, theme, key, json.dumps(blurb, ensure_ascii=False),
          json.dumps(blurb + " The solar backdrop is printed around the artwork in "
                     + ink_list + " — never inside the lines — so in daylight the space "
                     "around the drawing lights up while the marker colors you chose stay "
                     "exactly as you made them.", ensure_ascii=False),
          PRICE[badge], badge,
          ", ".join("'%s'" % i for i in inks),
          '#F6F5FB', hexc(inks[0]), hexc(inks[1])))

body = """export type Product = {
  slug: string;
  name: string;
  /** Theme label shown on the card. */
  theme: string;
  themeKey: string;
  blurb: string;
  detail: string;
  price: string;
  badge: 'Solar Kit' | 'Classic' | 'Premium';
  /** Photochromic ink families used in this design's printed backdrop. */
  inks: string[];
  bg: string;
  c1: string;
  c2: string;
  availability: 'In stock' | 'Pre-order';
};

/**
 * The twenty designs of the first run.
 *
 * Each one carries real artwork: the line art the customer colors, and the solar
 * backdrop that was colored by hand around it (never inside it) rather than left
 * to an image generator. `view()` below names the file for each product view.
 */
const raw: Array<Omit<Product, 'availability'>> = [
%s
];

export const products: Product[] = raw.map((p) => ({
  ...p,
  // Every design is a pre-order in this first run; the brief forbids inventing
  // stock figures, so availability is one honest value.
  availability: 'Pre-order',
}));

export type ProductView = 'lineart' | 'marker' | 'sun' | 'full' | 'concept';

const FILES: Record<ProductView, string> = {
  lineart: 'tee-indoor',   // indoors, not yet colored
  marker: 'tee-marker',    // indoors, colored with permanent markers
  sun: 'tee-sun',          // sunlight, not yet colored
  full: 'tee-full',        // sunlight, colored
  concept: 'concept',
};

/** Tee mock-up for a product view. */
export const view = (slug: string, v: ProductView = 'lineart') =>
  `/designs/${slug}/${FILES[v]}.webp`;

/** Small tee mock-up for grid cards: a quarter of the bytes of the full view. */
export const card = (slug: string, v: 'indoor' | 'sun' | 'full' = 'indoor') =>
  `/designs/${slug}/card-${v}.webp`;

/** The flat artwork, without the tee around it. */
export const art = (slug: string, v: 'line' | 'marker' | 'sun' | 'full' = 'line') =>
  `/designs/${slug}/${v}.webp`;

export const themes = [%s];

export const sortOptions = ['Featured', 'Newest', 'Price: low to high', 'Price: high to low'];

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);

export const featured = ['lionheart-crusader', 'cosmic-rex-rider', 'mermaid-lagoon', 'dragon-flame-crest']
  .map((s) => products.find((p) => p.slug === s))
  .filter((p): p is Product => Boolean(p));

/**
 * The design the home hero opens with. Pinned by name rather than taken from
 * `featured`, so reordering the featured rail can never silently change the
 * first thing a visitor sees. Nebula Dune Racer earns the spot because its
 * solar backdrop fills the whole tee — the sunlight state reads instantly,
 * even at thumbnail size.
 */
export const heroSlug = 'nebula-dune-racer';

export const heroDesign = products.find((p) => p.slug === heroSlug) ?? products[0];

export function productDetail(p: Product) {
  return p.detail;
}

export function relatedTo(p: Product, n = 4) {
  const same = products.filter((o) => o.slug !== p.slug && o.themeKey === p.themeKey);
  const rest = products.filter((o) => o.slug !== p.slug && o.themeKey !== p.themeKey);
  return [...same, ...rest].slice(0, n);
}
"""

seen=[]
for d in DESIGNS:
    if d[3] not in seen: seen.append(d[3])
out = body % ("\n".join(rows), ", ".join("'%s'" % t for t in seen))
io.open("C:/Users/HP/Morphtees/src/data/products.ts","w",encoding="utf-8",newline="\n").write(out)
print("wrote", len(rows), "products;", len(seen), "themes")
