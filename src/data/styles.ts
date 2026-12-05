/**
 * The five T-shirt styles. `sun` is the product-accuracy switch:
 *  - 'background' — photochromic ink is pre-printed AROUND the line art
 *  - 'strokes'    — the markers are solar; nothing solar is printed on the shirt
 *  - 'none'       — no solar component at all
 */
export type SunBehaviour = 'background' | 'strokes' | 'none';

export type StyleDef = {
  slug: string;
  num: string;
  title: string;
  tagline: string;
  price: string;
  priceFrom: string;
  accent: string;
  tint: string;
  sun: SunBehaviour;
  blank: boolean;
  /** Short card copy used on the homepage style grid. */
  cardBody: string;
  includes: Array<[string, string]>;
  steps: Array<[string, string]>;
  note: string;
  designs: Array<{ slug: string; name: string; theme: string; price: string; bg: string; c1: string }>;
  faq: Array<[string, string]>;
  uses?: Array<{ title: string; body: string }>;
};

export const styles: StyleDef[] = [
  {
    slug: 'solar-kit',
    num: 'STYLE 1',
    title: 'Solar Active Color Art Kit',
    tagline: 'Line art with solar ink printed around it, plus permanent fabric markers.',
    price: '$59.99 – $79.99',
    priceFrom: 'From $59.99',
    accent: '#FF2D95',
    tint: '#FFE9F4',
    sun: 'background',
    blank: false,
    cardBody:
      'Line-art tee with pre-printed solar-reactive ink surrounding the illustration, plus permanent fabric markers.',
    includes: [
      ['Line-art tee', 'Premium cotton tee with the design pre-printed in bold, colorable outlines.'],
      ['Solar ink background', 'Photochromic ink screen-printed around the illustration during manufacture.'],
      ['Permanent fabric markers', 'Twelve-color set, non-toxic, fabric safe.'],
      ['Coloring and care card', 'How to color, how to dry, how to wash.'],
    ],
    steps: [
      ['Unbox the printed tee', 'The line art and the solar background are already on the shirt. Indoors the background reads as near-invisible.'],
      ['Color inside the lines', 'Use the permanent markers. The solar ink is nowhere inside the drawing, so your colors stay exactly as you lay them down.'],
      ['Step into daylight', 'UV light switches the surrounding background to vivid color. Back indoors it fades again.'],
    ],
    note:
      'This is the flagship MorphTees experience: your coloring is permanent, the background is the part that changes. The two are never mixed.',
    designs: [
      { slug: 'lionheart-crusader', name: 'Lionheart Crusader', theme: 'Fantasy & knights', price: '$69.99', bg: '#F6F5FB', c1: '#7C3AED' },
      { slug: 'cosmic-rex-rider', name: 'Cosmic Rex Rider', theme: 'Space & astronauts', price: '$69.99', bg: '#F6F5FB', c1: '#D6008B' },
      { slug: 'mermaid-lagoon', name: 'Mermaid Lagoon', theme: 'Ocean & marine life', price: '$69.99', bg: '#F6F5FB', c1: '#38BDF8' },
      { slug: 'mecha-wolf-patrol', name: 'Mecha Wolf Patrol', theme: 'Robots & mecha', price: '$69.99', bg: '#F6F5FB', c1: '#22C55E' },
    ],
    faq: [
      ['Does the solar ink cover my coloring?', 'No. It is printed only in the background area around the illustration and never inside the lines.'],
      ['How many solar colors do I get?', 'Kits are offered with two or four solar colors. Additional solar colors are +$10 each where available.'],
      ['Does it work behind glass?', 'Window glass blocks much of the UV, so the effect is strongest outdoors in direct daylight.'],
    ],
  },
  {
    slug: 'classic',
    num: 'STYLE 2',
    title: 'Classic Color Art Tee',
    tagline: 'The same coloring experience without solar ink. Line art plus permanent markers.',
    price: '$39.99 – $49.99',
    priceFrom: 'From $39.99',
    accent: '#2E7BFF',
    tint: '#E7F0FF',
    sun: 'none',
    blank: false,
    cardBody: 'The same coloring experience without solar ink. Line-art tee plus permanent fabric markers.',
    includes: [
      ['Line-art tee', 'The same pre-printed illustrations as the solar kits, on the same cotton tee.'],
      ['Permanent fabric markers', 'Twelve-color set, non-toxic, fabric safe.'],
      ['Coloring and care card', 'How to color, how to dry, how to wash.'],
    ],
    steps: [
      ['Unbox the printed tee', 'Bold outlines, nothing else. No solar ink on this style.'],
      ['Color inside the lines', 'Exactly the same coloring session as the solar kits, at a lower price.'],
      ['Wear it anywhere', 'What you color is what you see, indoors and out. No sunlight needed.'],
    ],
    note:
      'Choose this when you want the coloring activity and the artwork, but not the solar effect — classrooms, party packs and gifts on a budget.',
    designs: [
      { slug: 'turbo-street-racer', name: 'Turbo Street Racer', theme: 'Cars & racing', price: '$59.99', bg: '#F6F5FB', c1: '#E8252B' },
      { slug: 'dino-ranch-roundup', name: 'Dino Ranch Roundup', theme: 'Dinosaurs', price: '$59.99', bg: '#F6F5FB', c1: '#22C55E' },
      { slug: 'rescue-squad-hero', name: 'Rescue Squad Hero', theme: 'Rescue & heroes', price: '$59.99', bg: '#F6F5FB', c1: '#E8252B' },
      { slug: 'nebula-dune-racer', name: 'Nebula Dune Racer', theme: 'Space & astronauts', price: '$59.99', bg: '#F6F5FB', c1: '#FF2D95' },
    ],
    faq: [
      ['Can I add solar ink later?', 'No. The solar background is screen-printed at manufacture, so pick a solar style if you want the effect.'],
      ['Are the markers the same?', 'Yes, the same permanent fabric marker set as the solar kits.'],
      ['Is it washable?', 'Yes. Let the ink dry fully, then machine wash cold inside out.'],
    ],
  },
  {
    slug: 'full-solar',
    num: 'STYLE 3',
    title: 'Full Solar Marker Art Tee',
    tagline: 'Line-art tee colored with solar-reactive markers, so your own strokes react to sunlight.',
    price: '$69.99',
    priceFrom: 'From $69.99',
    accent: '#7C3AED',
    tint: '#EDE7FF',
    sun: 'strokes',
    blank: false,
    cardBody:
      'Line-art tee designed to be colored with solar-reactive markers, so your own strokes react to sunlight.',
    includes: [
      ['Line-art tee', 'Pre-printed illustration with no solar ink in the background.'],
      ['Solar-reactive marker set', 'Markers whose color appears in daylight and fades indoors.'],
      ['Test swatch card', 'Try each marker before you commit to the shirt.'],
      ['Coloring and care card', 'How to color, how to dry, how to wash.'],
    ],
    steps: [
      ['Unbox the printed tee', 'Only the line art is printed. The whole color story is yours to make.'],
      ['Color inside the lines with solar markers', 'Indoors the strokes stay pale, so the drawing reads mostly as outlines.'],
      ['Step into daylight', 'Your own coloring is what lights up. Every stroke you made turns vivid.'],
    ],
    note:
      'This is the reverse of the flagship kit: here the markers are the solar component, not the background. The shirt has no printed solar ink.',
    designs: [
      { slug: 'moonbase-buddies', name: 'Moonbase Buddies', theme: 'Space & astronauts', price: '$69.99', bg: '#F6F5FB', c1: '#38BDF8' },
      { slug: 'sky-lion-mecha', name: 'Sky Lion Mecha', theme: 'Robots & mecha', price: '$69.99', bg: '#F6F5FB', c1: '#38BDF8' },
      { slug: 'prairie-trail-cowgirl', name: 'Prairie Trail Cowgirl', theme: 'Western', price: '$69.99', bg: '#F6F5FB', c1: '#FF2D95' },
      { slug: 'spyglass-island', name: 'Spyglass Island', theme: 'Pirates', price: '$59.99', bg: '#F6F5FB', c1: '#FF7A18' },
    ],
    faq: [
      ['Why does my coloring look faint indoors?', 'That is how solar markers work. They are near-colorless without UV and reach full color in daylight.'],
      ['Can I mix in permanent markers?', 'Yes. Many people color the main shapes permanently and use solar markers for highlights.'],
      ['Which solar colors are available?', 'Photochromic pigments are commonly made in red, pink, magenta, orange, yellow, green, blue and purple. Colors per kit are confirmed per run.'],
    ],
  },
  {
    slug: 'blank-solar',
    num: 'STYLE 4',
    title: 'Blank Solar Art Tee',
    tagline: 'A blank tee and solar-reactive markers. Draw anything, and let the sun reveal it.',
    price: '$49.99',
    priceFrom: 'From $49.99',
    accent: '#D97706',
    tint: '#FFF4D6',
    sun: 'strokes',
    blank: true,
    cardBody: 'A blank tee and solar-reactive markers. Draw anything you like and let the sun reveal it.',
    includes: [
      ['Blank cotton tee', 'No printing at all — a clean surface in white or natural.'],
      ['Solar-reactive marker set', 'Markers whose color appears in daylight and fades indoors.'],
      ['Test swatch card', 'Try each marker before you commit to the shirt.'],
      ['Drawing guide', 'Stencil ideas and tips for freehand work on fabric.'],
    ],
    steps: [
      ['Start with a blank tee', 'Nothing is printed. Sketch lightly first if you want a guide.'],
      ['Draw with solar markers', 'Indoors your drawing stays faint — almost a secret.'],
      ['Step into daylight', 'The whole drawing appears in color, then fades again when you go back inside.'],
    ],
    note:
      'The hidden-message style. Nothing is pre-printed, so what shows up in the sun is entirely your own drawing.',
    designs: [],
    faq: [
      ['Will the drawing ever be permanent?', 'No. Solar marker color is reversible by design — it appears in UV light and fades indoors.'],
      ['Can I wash it?', 'Yes, the marker stays in the fabric. Wash cold inside out to keep it reacting well.'],
      ['Good for older kids and adults?', 'Yes. With no outlines to follow it suits confident drawers best.'],
    ],
    uses: [
      { title: 'Secret messages', body: 'A word or drawing that only appears once you step outside.' },
      { title: 'Camp and field trips', body: 'A tee that does something new every time the group goes out.' },
      { title: 'Science lessons', body: 'A hands-on way to show what UV light does.' },
      { title: 'Party activity', body: 'Everyone draws their own, then the whole group goes outside together.' },
    ],
  },
  {
    slug: 'blank-creative',
    num: 'STYLE 5',
    title: 'Blank Creative Art Tee',
    tagline: 'A blank tee and permanent fabric markers for freehand artwork that stays put.',
    price: '$39.99',
    priceFrom: 'From $39.99',
    accent: '#0D9488',
    tint: '#E4FBF6',
    sun: 'none',
    blank: true,
    cardBody:
      'A blank tee and permanent fabric markers for free-hand artwork that stays exactly as you drew it.',
    includes: [
      ['Blank cotton tee', 'No printing at all — a clean surface in white or natural.'],
      ['Permanent fabric markers', 'Twelve-color set, non-toxic, fabric safe.'],
      ['Drawing guide', 'Stencil ideas and tips for freehand work on fabric.'],
    ],
    steps: [
      ['Start with a blank tee', 'Nothing is printed. Plan the layout or dive straight in.'],
      ['Draw with permanent markers', 'Bold, opaque color that reads clearly from across a room.'],
      ['Wear it as it is', 'No solar component on this style — your drawing looks the same everywhere.'],
    ],
    note:
      'The simplest entry point: a good tee, good markers, and no rules. Popular for team days, camps and birthday-party stations.',
    designs: [],
    faq: [
      ['Can I buy these in bulk?', 'Yes. Use the custom printing form to request a quote for 12 pieces or more.'],
      ['What sizes are there?', 'Youth S to Adult XL, the same range as the printed styles.'],
      ['Can I add a printed design later?', 'Send us your artwork through custom printing and we will quote a printed run.'],
    ],
    uses: [
      { title: 'Team and club days', body: 'Everyone decorates their own shirt with the same markers.' },
      { title: 'Birthday parties', body: 'A craft station that sends every guest home with something made.' },
      { title: 'Summer camps', body: 'Low-prep, high-reward, and nothing to dry overnight.' },
      { title: 'Family projects', body: 'A blank canvas for a drawing that stays exactly as drawn.' },
    ],
  },
];

export const getStyle = (slug: string) => styles.find((s) => s.slug === slug);

/** Copy for the indoor/daylight comparison, derived from `sun`. */
export function sunCopy(sun: SunBehaviour, blank: boolean) {
  if (sun === 'background') {
    return {
      leftCap: 'Indoors — your marker coloring, solar background resting',
      rightCap: 'In sunlight — the background around the art turns vivid',
      explain:
        'Only the background changes. The illustration and the colors you added stay exactly the same in both states.',
    };
  }
  if (sun === 'strokes') {
    return {
      leftCap: 'Indoors — solar marker strokes stay pale',
      rightCap: 'In sunlight — your own strokes reach full color',
      explain:
        'On this style the markers are the solar component. Nothing solar is printed on the shirt, so what lights up is whatever you drew.',
    };
  }
  return {
    leftCap: blank ? 'A blank tee — ready to draw on' : 'As it arrives — ready to color',
    rightCap: 'After coloring — permanent, unchanged in any light',
    explain:
      'There is no solar ink on this style. What you color is what you see, indoors and outdoors alike.',
  };
}
