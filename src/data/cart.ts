/** The example cart, as shown on the canvas. Prices are proposed retail. */
export type CartLine = {
  id: string;
  /** Design slug, so the cart shows the real tee. */
  slug: string;
  name: string;
  style: string;
  shortStyle: string;
  size: string;
  unit: number;
  addon: number;
  addonLabel: string;
  extras: string;
  bg: string;
  c1: string;
  badge: 'IN STOCK' | 'PRE-ORDER';
  badgeBg: string;
  badgeColor: string;
};

export const cartLines: CartLine[] = [
  {
    id: 'lionheart',
    slug: 'lionheart-crusader',
    name: 'Lionheart Crusader',
    style: 'Solar Active Color Art Kit',
    shortStyle: 'Solar Active Kit',
    size: 'Youth M',
    unit: 69.99,
    addon: 9.99,
    addonLabel: 'Custom name',
    extras: 'Custom name added',
    bg: '#F1EDFF',
    c1: '#C4B5FD',
    badge: 'IN STOCK',
    badgeBg: '#E4FBF0',
    badgeColor: '#1F7A5A',
  },
  {
    id: 'dragon',
    slug: 'dragon-flame-crest',
    name: 'Dragon Flame Crest',
    style: 'Premium Four-Color Solar Art Kit',
    shortStyle: 'Premium Four-Color Kit',
    size: 'Adult S',
    unit: 79.99,
    addon: 10,
    addonLabel: 'Premium markers',
    extras: 'Premium marker upgrade',
    bg: '#FFEAF4',
    c1: '#F9A8D4',
    badge: 'PRE-ORDER',
    badgeBg: '#FFF1D6',
    badgeColor: '#8A5A00',
  },
  {
    id: 'mermaid',
    slug: 'mermaid-lagoon',
    name: 'Mermaid Lagoon',
    style: 'Classic Color Art Tee',
    shortStyle: 'Classic Color Art Tee',
    size: 'Youth L',
    unit: 59.99,
    addon: 0,
    addonLabel: '',
    extras: 'No add-ons',
    bg: '#E6FBFA',
    c1: '#5EEAD4',
    badge: 'IN STOCK',
    badgeBg: '#E4FBF0',
    badgeColor: '#1F7A5A',
  },
];

export const money = (n: number) => `$${n.toFixed(2)}`;

/** Totals are derived, never hardcoded, so quantity changes stay correct. */
export function cartTotals(lines: CartLine[], qty: Record<string, number>) {
  const units = lines.reduce((s, l) => s + (qty[l.id] ?? 1), 0);
  const itemsTotal = lines.reduce((s, l) => s + l.unit * (qty[l.id] ?? 1), 0);
  const addonRows = lines
    .filter((l) => l.addon > 0)
    .map((l) => ({ label: l.addonLabel, value: money(l.addon * (qty[l.id] ?? 1)) }));
  const addonsTotal = lines.reduce((s, l) => s + l.addon * (qty[l.id] ?? 1), 0);
  return { units, itemsTotal, addonRows, addonsTotal, subtotal: itemsTotal + addonsTotal };
}
