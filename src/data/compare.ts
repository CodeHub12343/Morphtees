/** The five-column comparison table, ported row for row from the canvas. */

export type PrintedAnswer = 'printed' | 'blank' | 'any';
export type SolarAnswer = 'background' | 'strokes' | 'none' | 'any';

export type CompareColumn = {
  slug: string;
  num: string;
  name: string;
  price: string;
  accent: string;
  tint: string;
  flag: string;
  flagColor: string;
  printed: Exclude<PrintedAnswer, 'any'>;
  solar: Exclude<SolarAnswer, 'any'>;
  cells: string[];
};

export const compareRowLabels = [
  'Printed on the shirt',
  'Solar component',
  'Markers included',
  'Who colors what',
  'What sunlight does',
  'Does your color change?',
  'Designs available',
  'Best for',
];

export const compareColumns: CompareColumn[] = [
  {
    slug: 'solar-kit',
    num: 'STYLE 1',
    name: 'Solar Active Color Art Kit',
    price: '$59.99 – $79.99',
    accent: '#FF2D95',
    tint: '#FFF1F8',
    flag: 'MOST POPULAR',
    flagColor: '#B4245C',
    printed: 'printed',
    solar: 'background',
    cells: [
      'Line art, plus solar ink printed around it',
      'Pre-printed photochromic background',
      'Permanent fabric markers',
      'You color the line art; the printed background reacts',
      'The background around your drawing turns vivid',
      'Your coloring is permanent and never changes',
      'All 20 designs',
      'Families who want the full MorphTees effect',
    ],
  },
  {
    slug: 'classic',
    num: 'STYLE 2',
    name: 'Classic Color Art Tee',
    price: '$39.99 – $49.99',
    accent: '#2E7BFF',
    tint: '#EEF4FF',
    flag: 'BEST VALUE',
    flagColor: '#1D4ED8',
    printed: 'printed',
    solar: 'none',
    cells: [
      'Line art only',
      'None',
      'Permanent fabric markers',
      'You color the line art',
      'No sunlight effect',
      'Your coloring is permanent and never changes',
      'All 20 designs',
      'Classrooms, party packs and gifts on a budget',
    ],
  },
  {
    slug: 'full-solar',
    num: 'STYLE 3',
    name: 'Full Solar Marker Art Tee',
    price: '$69.99',
    accent: '#7C3AED',
    tint: '#F3EEFF',
    flag: 'MARKERS REACT',
    flagColor: '#5B21B6',
    printed: 'printed',
    solar: 'strokes',
    cells: [
      'Line art only — no solar ink printed',
      'The markers themselves',
      'Solar-reactive markers',
      'You color the line art with solar markers',
      'Your own strokes light up; outlines stay constant',
      'Reversible: pale indoors, full color in daylight',
      'Selected designs',
      'Older kids and adults who want the effect in their own hand',
    ],
  },
  {
    slug: 'blank-solar',
    num: 'STYLE 4',
    name: 'Blank Solar Art Tee',
    price: '$49.99',
    accent: '#D97706',
    tint: '#FFF8E6',
    flag: 'HIDDEN DRAWING',
    flagColor: '#92610A',
    printed: 'blank',
    solar: 'strokes',
    cells: [
      'Nothing — a blank tee',
      'The markers themselves',
      'Solar-reactive markers',
      'You draw freehand with solar markers',
      'The whole drawing appears outdoors, then fades',
      'Reversible: pale indoors, full color in daylight',
      'None — you supply the artwork',
      'Secret-message drawings, camps and science lessons',
    ],
  },
  {
    slug: 'blank-creative',
    num: 'STYLE 5',
    name: 'Blank Creative Art Tee',
    price: '$39.99',
    accent: '#0D9488',
    tint: '#E9FBF6',
    flag: 'FREEHAND',
    flagColor: '#0F766E',
    printed: 'blank',
    solar: 'none',
    cells: [
      'Nothing — a blank tee',
      'None',
      'Permanent fabric markers',
      'You draw freehand with permanent markers',
      'No sunlight effect',
      'Your drawing is permanent and never changes',
      'None — you supply the artwork',
      'Team days, birthday parties and group sessions',
    ],
  },
];

export const printedOptions: Array<{ label: string; value: PrintedAnswer }> = [
  { label: 'Printed design', value: 'printed' },
  { label: 'Blank tee', value: 'blank' },
  { label: 'Either', value: 'any' },
];

export const solarOptions: Array<{ label: string; value: SolarAnswer }> = [
  { label: 'Yes — background reacts', value: 'background' },
  { label: 'Yes — my strokes react', value: 'strokes' },
  { label: 'No sun effect', value: 'none' },
  { label: 'Either', value: 'any' },
];

export function matches(col: CompareColumn, printed: PrintedAnswer, solar: SolarAnswer) {
  return (printed === 'any' || col.printed === printed) && (solar === 'any' || col.solar === solar);
}

/** The result card above the table, including the honest "no match" case. */
export function compareResult(printed: PrintedAnswer, solar: SolarAnswer) {
  const answered = printed !== 'any' || solar !== 'any';
  const matched = compareColumns.filter((c) => matches(c, printed, solar));

  if (!answered) {
    return {
      title: 'Answer the two questions',
      body:
        'Nothing is filtered yet. All five styles use the same cotton tee, the same size range and the same care instructions.',
      href: '/shop',
      cta: 'Browse all designs',
    };
  }
  if (matched.length === 1) {
    return {
      title: matched[0].name,
      body: `${matched[0].cells[3]}. ${matched[0].cells[4]}.`,
      href: `/styles/${matched[0].slug}`,
      cta: 'See this style',
    };
  }
  if (matched.length > 1) {
    return {
      title: `${matched.length} styles match`,
      body: `Matching: ${matched.map((s) => s.name).join(', ')}. Answer the other question to narrow it to one.`,
      href: `/styles/${matched[0].slug}`,
      cta: `Start with ${matched[0].name}`,
    };
  }
  return {
    title: 'No style matches both answers',
    body:
      'A printed design with your own strokes reacting is style 3; a blank tee with a printed solar background does not exist. Change one answer, or ask our team.',
    href: '/support',
    cta: 'Ask our team',
  };
}
