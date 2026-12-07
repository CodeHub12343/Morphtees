export const routes = {
  home: '/',
  shop: '/shop',
  product: (slug: string) => `/product/${slug}`,
  portal: '/ai-portal',
  partners: '/partners',
  manufacturing: '/manufacturing',
  manufacturingApply: '/manufacturing/apply',
  manufacturingAgreement: '/manufacturing/agreement',
  manufacturingDashboard: '/manufacturing/dashboard',
  investors: '/investors',
  marketplace: '/marketplace',
  creator: '/creator',
  studio: '/creator/studio',
  creatorStore: (handle: string) => `/creators/${handle}`,
  customPrint: '/custom-printing',
  support: '/support',
  cart: '/cart',
  about: '/about',
  account: '/account',
  signIn: '/account/sign-in',
  signUp: '/account/sign-up',
  admin: '/admin',
  style: (slug: string) => `/styles/${slug}`,
  compare: '/styles/compare',
  how: '/#how',
  /** The mobile tree carries its own section ids; `#how` belongs to the desktop one. */
  howMobile: '/#how-mobile',
  styles: '/#styles',
};

/**
 * Kickstarter pre-launch mode.
 *
 * The first run funds through Kickstarter, so the shop is price-free for now:
 * tee/kit/style product prices, cart and checkout are hidden, and the buy
 * actions point to the campaign instead. Partnership and sponsorship pricing is
 * unaffected. Set `KICKSTARTER_URL` to the live campaign link when it goes up
 * (placeholder for now), and this is the single place to change it.
 */
export const KICKSTARTER_URL = 'https://www.kickstarter.com/';
export const KICKSTARTER_CTA = 'Back us on Kickstarter';

export const primaryNav = [
  { label: 'Shop', href: routes.shop },
  { label: 'How It Works', href: routes.how },
  { label: 'T-Shirt Styles', href: routes.compare },
  { label: 'AI Creation Portal', href: routes.portal },
  { label: 'Sell With Us', href: routes.partners },
  { label: 'Support', href: routes.support },
];

/** Tablet keeps three primary links plus a menu button (canvas note n12). */
export const tabletNav = [
  { label: 'Shop', href: routes.shop },
  { label: 'Styles', href: routes.compare },
  { label: 'AI Portal', href: routes.portal },
];

/**
 * The menu overlay. Grouped, with a line on each destination so the menu
 * explains the site instead of listing it. `mobileHref` exists only where the
 * mobile tree owns a different section id.
 */
export const navGroups: {
  title: string;
  items: { label: string; href: string; mobileHref?: string; note: string }[];
}[] = [
  {
    title: 'Shop',
    items: [
      { label: 'All 20 designs', href: routes.shop, note: 'Space, wildlife, dinosaurs, dragons, ocean, robots' },
      { label: 'Creator marketplace', href: routes.marketplace, note: 'Original designs from independent creators' },
      { label: 'T-shirt styles', href: routes.compare, note: 'Five ways to make one, side by side' },
      {
        label: 'How it works',
        href: routes.how,
        mobileHref: routes.howMobile,
        note: 'Printed line art, your markers, then sunlight',
      },
    ],
  },
  {
    title: 'Create',
    items: [
      { label: 'AI Creation Portal', href: routes.portal, note: 'Describe a design and get line art to color' },
      { label: 'Custom printing', href: routes.customPrint, note: 'Your own artwork, names, teams and bulk orders' },
      { label: 'Sell with us', href: routes.partners, note: 'Creator & brand partnerships — design, publish, earn' },
    ],
  },
  {
    title: 'Company',
    items: [
      { label: 'About MorphTees', href: routes.about, note: 'Creative Design Networks and the solar ink' },
      { label: 'Support', href: routes.support, note: 'Sizing, washing, orders and design help' },
      { label: 'Your account', href: routes.account, note: 'Pre-orders and saved AI briefs' },
    ],
  },
];

export const footerColumns = [
  {
    title: 'Shop',
    links: [
      { label: 'All designs', href: routes.shop },
      { label: 'Creator marketplace', href: routes.marketplace },
      { label: 'Solar Active kits', href: routes.style('solar-kit') },
      { label: 'Classic color art', href: routes.style('classic') },
      { label: 'Blank tees', href: routes.style('blank-creative') },
    ],
  },
  {
    title: 'Create',
    links: [
      { label: 'AI Creation Portal', href: routes.portal },
      { label: 'Custom printing', href: routes.customPrint },
      { label: 'Creator & brand partnerships', href: routes.partners },
      { label: 'Creator hub', href: routes.creator },
      { label: 'Design assistance', href: routes.support },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About MorphTees', href: routes.about },
      { label: 'Solar ink technology', href: routes.how },
      { label: 'Manufacturing partnership', href: routes.manufacturing },
      { label: 'Investor inquiries', href: routes.investors },
      { label: 'Contact', href: routes.support },
      { label: 'Your account', href: routes.account },
    ],
  },
];

/**
 * The creator-economy and partnership destinations, surfaced together on the
 * home page so visitors can discover and reach everything the site now offers
 * beyond our own catalogue. `feature` marks the one shown large; the rest tile
 * beside it. Order is the order they appear.
 */
export type PlatformFeature = {
  key: string;
  feature: boolean;
  tag: string;
  title: string;
  body: string;
  href: string;
  cta: string;
  /** Light tint for the tile background. */
  tint: string;
  /** Accent for the tag, number and link. */
  accent: string;
};

export const platformFeatures: PlatformFeature[] = [
  {
    key: 'creator',
    feature: true,
    tag: 'Creator Program',
    title: 'Design, publish & earn',
    body: 'Open your creator hub, submit solar-active designs and get your own storefront — then earn progressive commissions, up to 35%, as your lifetime sales grow.',
    href: routes.creator,
    cta: 'Open the creator hub',
    tint: '',
    accent: '#FFC425',
  },
  {
    key: 'marketplace',
    feature: false,
    tag: 'Marketplace',
    title: 'Shop creator designs',
    body: 'Original solar-active tees from independent creators — now woven into the main shop and the marketplace.',
    href: routes.marketplace,
    cta: 'Browse the marketplace',
    tint: '#FFE9F4',
    accent: '#B4245C',
  },
  {
    key: 'studio',
    feature: false,
    tag: 'Creator Studio',
    title: 'Design in the Studio',
    body: 'An immersive editor: pick a solar colour kit, preview indoors and in sunlight, and save drafts as you go.',
    href: routes.studio,
    cta: 'Open the Studio',
    tint: '#EEF3FF',
    accent: '#3B6FE0',
  },
  {
    key: 'partners',
    feature: false,
    tag: 'For brands',
    title: 'Creator & brand partnerships',
    body: 'Launch a brand with artwork, samples, a storefront and marketing — pay in full or in milestones.',
    href: routes.partners,
    cta: 'See partnership packages',
    tint: '#FFF4D6',
    accent: '#92610A',
  },
  {
    key: 'manufacturing',
    feature: false,
    tag: 'Manufacturing',
    title: 'Become our global partner',
    body: 'One exclusive manufacturing & shipping partner for our Kickstarter campaign — with a ten-year sponsorship.',
    href: routes.manufacturing,
    cta: 'Explore the opportunity',
    tint: '#EDE7FF',
    accent: '#7C3AED',
  },
];

export const tagline =
  'Solar-Active Color Art T-Shirts by Creative Design Networks. Color inside the lines, step into the sun, watch the background come to life.';

export const howItWorks = [
  {
    n: '1',
    tint: '#FFE9F4',
    title: 'Start with pre-printed line art',
    body:
      'Every tee arrives with a bold illustration and, on solar styles, photochromic ink already printed in the background around it.',
  },
  {
    n: '2',
    tint: '#E7F0FF',
    title: 'Color inside the lines',
    body:
      'Use the permanent fabric markers in the kit. The drawing is yours to color however you like — the solar ink never touches it.',
  },
  {
    n: '3',
    tint: '#FFF4D6',
    title: 'Go outside and watch',
    body:
      'Natural sunlight switches the surrounding background to vivid color. It fades back indoors, ready to surprise again.',
  },
];

export const benefits = [
  { tint: '#FFF4D6', title: 'Solar-activated background', body: 'Photochromic ink printed around the art reacts to natural sunlight.' },
  { tint: '#FFE9F4', title: 'Color with permanent markers', body: 'Markers included in most kits. Bold, fabric-safe, long lasting.' },
  { tint: '#E7F0FF', title: 'Washable and durable', body: 'Designed to survive the laundry and plenty of wearing.' },
  { tint: '#E4FBF6', title: 'Kid-safe and non-toxic', body: 'Family-friendly materials for ages that love to color.' },
  { tint: '#EDE7FF', title: 'Twenty themes and growing', body: 'Space, wildlife, dinosaurs, dragons, ocean, robots and more.' },
];

/** Kit options on the product page. Prices are proposed retail, not final. */
export const kits = [
  { name: 'Solar Active Color Art Kit', price: '$69.99', amount: 69.99 },
  { name: 'Classic Color Art Tee', price: '$39.99', amount: 39.99 },
  { name: 'Full Solar Marker Art Tee', price: '$69.99', amount: 69.99 },
  { name: 'Premium Four-Color Solar Art Kit', price: '$79.99', amount: 79.99 },
];

export const sizes = ['Youth S', 'Youth M', 'Youth L', 'Adult S', 'Adult M', 'Adult L', 'Adult XL'];

export const addOns = [
  { id: 'solar-color', label: 'Additional solar color', price: '+$10', amount: 10 },
  { id: 'premium-markers', label: 'Premium marker upgrade', price: '+$10', amount: 10 },
  { id: 'custom-name', label: 'Custom name or message', price: '+$9.99', amount: 9.99 },
];

export const aiPlans = [
  {
    name: 'AI Design Pack',
    price: '$10',
    kind: 'AI' as const,
    body: 'Three AI-generated line-art designs from your prompts, ready to print or color.',
    bullets: ['3 designs', 'Line art tuned for coloring', 'Download or send to printing'],
  },
  {
    name: 'Unlimited AI Designs',
    price: '$24.99',
    kind: 'AI' as const,
    body: 'Generate as many concepts as you like while your plan is active.',
    bullets: ['Unlimited generations', 'Save every concept', 'Tee preview on each design'],
  },
  {
    name: 'Text-to-Human Design',
    price: '$20',
    kind: 'HUMAN' as const,
    body: 'Write a brief in your own words and one of our designers draws it by hand.',
    bullets: ['One human-drawn design', 'One round of revisions', 'Print-ready line art'],
  },
  {
    name: 'Professional Design Package',
    price: '$100',
    kind: 'HUMAN' as const,
    body: 'Ten human-designed concepts for a collection, a team or a brand.',
    bullets: ['10 human-designed concepts', 'Theme and style direction', 'Commercial print files'],
  },
];

export const prompts = {
  themes: ['Space', 'Wildlife', 'Dinosaurs', 'Fantasy', 'Ocean', 'Robots', 'Nature', 'Unicorns', 'Sports', 'Abstract'],
  lineWeights: ['Thick — easiest to color', 'Medium', 'Fine detail'],
  teeStyles: [
    'Solar Active Color Art Kit',
    'Classic Color Art Tee',
    'Full Solar Marker Art Tee',
    'Blank Solar Art Tee',
    'Blank Creative Art Tee',
  ],
};

/** Everything MorphTees still has to supply is a bracketed placeholder, never invented. */
export const placeholders = {
  supportEmail: '[SUPPORT EMAIL]',
  supportPhone: '[SUPPORT PHONE]',
  supportHours: '[SUPPORT HOURS]',
  responseTime: '[RESPONSE TIME]',
  orderId: '[ORDER ID]',
  requestId: '[REQUEST ID]',
  quotedByTeam: '[QUOTED BY TEAM]',
  shipping: '[SHIPPING OPTIONS]',
  payment: '[PAYMENT PROVIDER FIELDS]',
};

export const preorderNote =
  'We confirm sizes, final pricing and shipping details by email before anything is charged.';
