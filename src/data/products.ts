export type Product = {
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
  {
    slug: 'lionheart-crusader',
    name: 'Lionheart Crusader',
    theme: 'FANTASY & KNIGHTS',
    themeKey: 'Fantasy',
    blurb: "A young knight with a cross shield beside a crowned winged lion, mountains and a castle behind them.",
    detail:
      "A young knight with a cross shield beside a crowned winged lion, mountains and a castle behind them. The solar backdrop is printed around the artwork in violet, magenta, pink — never inside the lines — so in daylight the space around the drawing lights up while the marker colors you chose stay exactly as you made them.",
    price: '$69.99',
    badge: 'Solar Kit',
    inks: ['violet', 'magenta', 'pink', 'blue'],
    bg: '#F6F5FB',
    c1: '#7C3AED',
    c2: '#D6008B',
  },
  {
    slug: 'dragonwatch-knight',
    name: 'Dragonwatch Knight',
    theme: 'FANTASY & KNIGHTS',
    themeKey: 'Fantasy',
    blurb: "A knight raises a crystal sword while a wolf guards his side and a dragon roars above the falls.",
    detail:
      "A knight raises a crystal sword while a wolf guards his side and a dragon roars above the falls. The solar backdrop is printed around the artwork in orange, red, magenta — never inside the lines — so in daylight the space around the drawing lights up while the marker colors you chose stay exactly as you made them.",
    price: '$69.99',
    badge: 'Solar Kit',
    inks: ['orange', 'red', 'magenta', 'violet'],
    bg: '#F6F5FB',
    c1: '#FF7A18',
    c2: '#E8252B',
  },
  {
    slug: 'dragon-flame-crest',
    name: 'Dragon Flame Crest',
    theme: 'FANTASY & KNIGHTS',
    themeKey: 'Fantasy',
    blurb: "A close-up dragon crest: scaled wings, a long neck and an open roar filling the whole chest panel.",
    detail:
      "A close-up dragon crest: scaled wings, a long neck and an open roar filling the whole chest panel. The solar backdrop is printed around the artwork in red, orange, yellow — never inside the lines — so in daylight the space around the drawing lights up while the marker colors you chose stay exactly as you made them.",
    price: '$79.99',
    badge: 'Premium',
    inks: ['red', 'orange', 'yellow'],
    bg: '#F6F5FB',
    c1: '#E8252B',
    c2: '#FF7A18',
  },
  {
    slug: 'winged-lion-crest',
    name: 'Winged Lion Crest',
    theme: 'FANTASY & KNIGHTS',
    themeKey: 'Fantasy',
    blurb: "A crowned lion with spread feathered wings, drawn large so every strand of the mane can be colored.",
    detail:
      "A crowned lion with spread feathered wings, drawn large so every strand of the mane can be colored. The solar backdrop is printed around the artwork in yellow, orange, magenta — never inside the lines — so in daylight the space around the drawing lights up while the marker colors you chose stay exactly as you made them.",
    price: '$79.99',
    badge: 'Premium',
    inks: ['yellow', 'orange', 'magenta'],
    bg: '#F6F5FB',
    c1: '#FFD400',
    c2: '#FF7A18',
  },
  {
    slug: 'sky-lion-mecha',
    name: 'Sky Lion Mecha',
    theme: 'ROBOTS & MECHA',
    themeKey: 'Robots',
    blurb: "A rider on a winged mechanical lion above floating islands, planets and a castle in the clouds.",
    detail:
      "A rider on a winged mechanical lion above floating islands, planets and a castle in the clouds. The solar backdrop is printed around the artwork in blue, violet, magenta — never inside the lines — so in daylight the space around the drawing lights up while the marker colors you chose stay exactly as you made them.",
    price: '$69.99',
    badge: 'Solar Kit',
    inks: ['blue', 'violet', 'magenta'],
    bg: '#F6F5FB',
    c1: '#38BDF8',
    c2: '#7C3AED',
  },
  {
    slug: 'mecha-wolf-patrol',
    name: 'Mecha Wolf Patrol',
    theme: 'ROBOTS & MECHA',
    themeKey: 'Robots',
    blurb: "An armoured hero and a robot wolf on a ridge, with a domed city and waterfalls behind them.",
    detail:
      "An armoured hero and a robot wolf on a ridge, with a domed city and waterfalls behind them. The solar backdrop is printed around the artwork in green, blue, violet — never inside the lines — so in daylight the space around the drawing lights up while the marker colors you chose stay exactly as you made them.",
    price: '$69.99',
    badge: 'Solar Kit',
    inks: ['green', 'blue', 'violet'],
    bg: '#F6F5FB',
    c1: '#22C55E',
    c2: '#38BDF8',
  },
  {
    slug: 'robo-rex-roar',
    name: 'Robo Rex Roar',
    theme: 'ROBOTS & MECHA',
    themeKey: 'Robots',
    blurb: "A plated robot T-Rex head mid-roar, built from bolts, panels and gears for bold block coloring.",
    detail:
      "A plated robot T-Rex head mid-roar, built from bolts, panels and gears for bold block coloring. The solar backdrop is printed around the artwork in green, yellow, orange — never inside the lines — so in daylight the space around the drawing lights up while the marker colors you chose stay exactly as you made them.",
    price: '$79.99',
    badge: 'Premium',
    inks: ['green', 'yellow', 'orange'],
    bg: '#F6F5FB',
    c1: '#22C55E',
    c2: '#FFD400',
  },
  {
    slug: 'moonbase-buddies',
    name: 'Moonbase Buddies',
    theme: 'SPACE & ASTRONAUTS',
    themeKey: 'Space',
    blurb: "An astronaut and a robot dog waving from a crater ridge, with a shuttle and a domed base beyond.",
    detail:
      "An astronaut and a robot dog waving from a crater ridge, with a shuttle and a domed base beyond. The solar backdrop is printed around the artwork in blue, violet, pink — never inside the lines — so in daylight the space around the drawing lights up while the marker colors you chose stay exactly as you made them.",
    price: '$69.99',
    badge: 'Solar Kit',
    inks: ['blue', 'violet', 'pink'],
    bg: '#F6F5FB',
    c1: '#38BDF8',
    c2: '#7C3AED',
  },
  {
    slug: 'cosmic-rex-rider',
    name: 'Cosmic Rex Rider',
    theme: 'SPACE & ASTRONAUTS',
    themeKey: 'Space',
    blurb: "An astronaut rides a robot dinosaur across a crystal planet while comets streak past the rings.",
    detail:
      "An astronaut rides a robot dinosaur across a crystal planet while comets streak past the rings. The solar backdrop is printed around the artwork in magenta, violet, blue — never inside the lines — so in daylight the space around the drawing lights up while the marker colors you chose stay exactly as you made them.",
    price: '$69.99',
    badge: 'Solar Kit',
    inks: ['magenta', 'violet', 'blue'],
    bg: '#F6F5FB',
    c1: '#D6008B',
    c2: '#7C3AED',
  },
  {
    slug: 'nebula-dune-racer',
    name: 'Nebula Dune Racer',
    theme: 'SPACE & ASTRONAUTS',
    themeKey: 'Space',
    blurb: "A buggy and its goggled dog co-pilot tear along a sky track past moons and a floating city.",
    detail:
      "A buggy and its goggled dog co-pilot tear along a sky track past moons and a floating city. The solar backdrop is printed around the artwork in pink, magenta, violet — never inside the lines — so in daylight the space around the drawing lights up while the marker colors you chose stay exactly as you made them.",
    price: '$59.99',
    badge: 'Classic',
    inks: ['pink', 'magenta', 'violet'],
    bg: '#F6F5FB',
    c1: '#FF2D95',
    c2: '#D6008B',
  },
  {
    slug: 'turbo-street-racer',
    name: 'Turbo Street Racer',
    theme: 'CARS & RACING',
    themeKey: 'Cars',
    blurb: "A low racing car sweeping under the chequered arch, grandstand and skyline on the far straight.",
    detail:
      "A low racing car sweeping under the chequered arch, grandstand and skyline on the far straight. The solar backdrop is printed around the artwork in red, orange, yellow — never inside the lines — so in daylight the space around the drawing lights up while the marker colors you chose stay exactly as you made them.",
    price: '$59.99',
    badge: 'Classic',
    inks: ['red', 'orange', 'yellow'],
    bg: '#F6F5FB',
    c1: '#E8252B',
    c2: '#FF7A18',
  },
  {
    slug: 'dino-ranch-roundup',
    name: 'Dino Ranch Roundup',
    theme: 'DINOSAURS',
    themeKey: 'Dinosaurs',
    blurb: "A young rancher swings a lasso from the back of a saddled dinosaur, with a herd and a volcano behind.",
    detail:
      "A young rancher swings a lasso from the back of a saddled dinosaur, with a herd and a volcano behind. The solar backdrop is printed around the artwork in green, yellow, orange — never inside the lines — so in daylight the space around the drawing lights up while the marker colors you chose stay exactly as you made them.",
    price: '$59.99',
    badge: 'Classic',
    inks: ['green', 'yellow', 'orange'],
    bg: '#F6F5FB',
    c1: '#22C55E',
    c2: '#FFD400',
  },
  {
    slug: 'sundown-lasso',
    name: 'Sundown Lasso',
    theme: 'WESTERN',
    themeKey: 'Western',
    blurb: "A rider rears his horse outside the saloon at sundown, a steam train crossing the canyon behind.",
    detail:
      "A rider rears his horse outside the saloon at sundown, a steam train crossing the canyon behind. The solar backdrop is printed around the artwork in orange, red, magenta — never inside the lines — so in daylight the space around the drawing lights up while the marker colors you chose stay exactly as you made them.",
    price: '$59.99',
    badge: 'Classic',
    inks: ['orange', 'red', 'magenta'],
    bg: '#F6F5FB',
    c1: '#FF7A18',
    c2: '#E8252B',
  },
  {
    slug: 'prairie-trail-cowgirl',
    name: 'Prairie Trail Cowgirl',
    theme: 'WESTERN',
    themeKey: 'Western',
    blurb: "A cowgirl gallops the desert trail with her dog running alongside, cacti and buttes all around.",
    detail:
      "A cowgirl gallops the desert trail with her dog running alongside, cacti and buttes all around. The solar backdrop is printed around the artwork in pink, magenta, orange — never inside the lines — so in daylight the space around the drawing lights up while the marker colors you chose stay exactly as you made them.",
    price: '$69.99',
    badge: 'Solar Kit',
    inks: ['pink', 'magenta', 'orange'],
    bg: '#F6F5FB',
    c1: '#FF2D95',
    c2: '#D6008B',
  },
  {
    slug: 'treasure-cove-captain',
    name: 'Treasure Cove Captain',
    theme: 'PIRATES',
    themeKey: 'Pirates',
    blurb: "A pirate captain stands over an open chest with a parrot, a patched pup and a ship in the bay.",
    detail:
      "A pirate captain stands over an open chest with a parrot, a patched pup and a ship in the bay. The solar backdrop is printed around the artwork in blue, green, yellow — never inside the lines — so in daylight the space around the drawing lights up while the marker colors you chose stay exactly as you made them.",
    price: '$69.99',
    badge: 'Solar Kit',
    inks: ['blue', 'green', 'yellow'],
    bg: '#F6F5FB',
    c1: '#38BDF8',
    c2: '#22C55E',
  },
  {
    slug: 'spyglass-island',
    name: 'Spyglass Island',
    theme: 'PIRATES',
    themeKey: 'Pirates',
    blurb: "A lookout raises a spyglass at sunset while a parrot perches and the crew's ship waits offshore.",
    detail:
      "A lookout raises a spyglass at sunset while a parrot perches and the crew's ship waits offshore. The solar backdrop is printed around the artwork in orange, pink, violet — never inside the lines — so in daylight the space around the drawing lights up while the marker colors you chose stay exactly as you made them.",
    price: '$59.99',
    badge: 'Classic',
    inks: ['orange', 'pink', 'violet'],
    bg: '#F6F5FB',
    c1: '#FF7A18',
    c2: '#FF2D95',
  },
  {
    slug: 'mermaid-lagoon',
    name: 'Mermaid Lagoon',
    theme: 'OCEAN & MARINE LIFE',
    themeKey: 'Ocean',
    blurb: "A mermaid greets a leaping dolphin above a coral garden, a sea turtle and a sunken palace.",
    detail:
      "A mermaid greets a leaping dolphin above a coral garden, a sea turtle and a sunken palace. The solar backdrop is printed around the artwork in blue, green, violet — never inside the lines — so in daylight the space around the drawing lights up while the marker colors you chose stay exactly as you made them.",
    price: '$69.99',
    badge: 'Solar Kit',
    inks: ['blue', 'green', 'violet'],
    bg: '#F6F5FB',
    c1: '#38BDF8',
    c2: '#22C55E',
  },
  {
    slug: 'rescue-squad-hero',
    name: 'Rescue Squad Hero',
    theme: 'RESCUE & HEROES',
    themeKey: 'Rescue',
    blurb: "A firefighter and a rescue dog signal the crew as the engine and a water-dropping helicopter arrive.",
    detail:
      "A firefighter and a rescue dog signal the crew as the engine and a water-dropping helicopter arrive. The solar backdrop is printed around the artwork in red, orange, yellow — never inside the lines — so in daylight the space around the drawing lights up while the marker colors you chose stay exactly as you made them.",
    price: '$59.99',
    badge: 'Classic',
    inks: ['red', 'orange', 'yellow'],
    bg: '#F6F5FB',
    c1: '#E8252B',
    c2: '#FF7A18',
  },
  {
    slug: 'wolf-song-ranger',
    name: 'Wolf Song Ranger',
    theme: 'WILDLIFE',
    themeKey: 'Wildlife',
    blurb: "A young ranger draws a bow beside a wolf companion, an eagle overhead and a waterfall beyond.",
    detail:
      "A young ranger draws a bow beside a wolf companion, an eagle overhead and a waterfall beyond. The solar backdrop is printed around the artwork in violet, blue, green — never inside the lines — so in daylight the space around the drawing lights up while the marker colors you chose stay exactly as you made them.",
    price: '$69.99',
    badge: 'Solar Kit',
    inks: ['violet', 'blue', 'green'],
    bg: '#F6F5FB',
    c1: '#7C3AED',
    c2: '#38BDF8',
  },
  {
    slug: 'wolf-spirit-crest',
    name: 'Wolf Spirit Crest',
    theme: 'WILDLIFE',
    themeKey: 'Wildlife',
    blurb: "A wolf head drawn close and large, every tuft of fur outlined as its own area to color.",
    detail:
      "A wolf head drawn close and large, every tuft of fur outlined as its own area to color. The solar backdrop is printed around the artwork in blue, violet, magenta — never inside the lines — so in daylight the space around the drawing lights up while the marker colors you chose stay exactly as you made them.",
    price: '$79.99',
    badge: 'Premium',
    inks: ['blue', 'violet', 'magenta'],
    bg: '#F6F5FB',
    c1: '#38BDF8',
    c2: '#7C3AED',
  },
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

export const themes = ['Fantasy', 'Robots', 'Space', 'Cars', 'Dinosaurs', 'Western', 'Pirates', 'Ocean', 'Rescue', 'Wildlife'];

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
