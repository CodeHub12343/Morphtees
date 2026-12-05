import { useSyncExternalStore } from 'react';
import { money } from '@/data/cart';

/**
 * The customer's cart, persisted in localStorage so it survives navigation and
 * reloads. Exposed through `useSyncExternalStore` so every component (the cart
 * screens and the header count) stays in sync, including across tabs.
 *
 * `getSnapshot` must return a stable reference while nothing changes, so the
 * parsed array is cached in `memory` and only replaced on a write — otherwise
 * React would re-render forever. The server snapshot is a shared empty array,
 * and React swaps to the client snapshot after hydration without warning.
 */

const KEY = 'morphtees.cart.v1';

export type CartItem = {
  /** Stable id for this exact configuration, so repeats stack quantity. */
  id: string;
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
  qty: number;
};

const EMPTY: CartItem[] = [];
let memory: CartItem[] | null = null;
const listeners = new Set<() => void>();

function parse(raw: string | null): CartItem[] {
  if (!raw) return EMPTY;
  try {
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) return EMPTY;
    return data.filter((x) => x && typeof x.id === 'string') as CartItem[];
  } catch {
    return EMPTY;
  }
}

function read(): CartItem[] {
  if (memory) return memory;
  if (typeof window === 'undefined') return EMPTY;
  memory = parse(window.localStorage.getItem(KEY));
  return memory;
}

function write(next: CartItem[]): void {
  memory = next;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* storage full or unavailable — keep the in-memory copy */
    }
  }
  listeners.forEach((fn) => fn());
}

/** Build the configuration id so the same kit+size+add-ons stacks quantity. */
export function makeLineId(parts: {
  slug: string;
  style: string;
  size: string;
  extras: string;
}): string {
  return [parts.slug, parts.style, parts.size, parts.extras]
    .join('|')
    .toLowerCase()
    .replace(/\s+/g, '-');
}

/** Add an item (or increment its quantity if the same configuration exists). */
export function addToCart(item: Omit<CartItem, 'qty'>, qty = 1): void {
  const current = read();
  const existing = current.find((l) => l.id === item.id);
  const next = existing
    ? current.map((l) => (l.id === item.id ? { ...l, qty: l.qty + qty } : l))
    : [...current, { ...item, qty }];
  write(next);
}

export function setQty(id: string, qty: number): void {
  const n = Math.max(1, Math.round(qty));
  write(read().map((l) => (l.id === id ? { ...l, qty: n } : l)));
}

export function removeItem(id: string): void {
  write(read().filter((l) => l.id !== id));
}

export function clearCart(): void {
  write(EMPTY);
}

export type CartTotals = {
  units: number;
  itemsTotal: number;
  addonRows: { label: string; value: string }[];
  addonsTotal: number;
  subtotal: number;
};

/** Derive every total from the live quantities, so nothing is ever hardcoded. */
export function cartTotals(items: CartItem[]): CartTotals {
  const units = items.reduce((s, l) => s + l.qty, 0);
  const itemsTotal = items.reduce((s, l) => s + l.unit * l.qty, 0);
  const addonsTotal = items.reduce((s, l) => s + l.addon * l.qty, 0);
  const addonRows = items
    .filter((l) => l.addon > 0)
    .map((l) => ({ label: l.addonLabel || 'Add-on', value: money(l.addon * l.qty) }));
  return { units, itemsTotal, addonRows, addonsTotal, subtotal: itemsTotal + addonsTotal };
}

function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      memory = null; // force a re-read from the other tab's write
      fn();
    }
  };
  if (typeof window !== 'undefined') window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(fn);
    if (typeof window !== 'undefined') window.removeEventListener('storage', onStorage);
  };
}

/** The live cart. Empty during SSR/first paint, then synced from localStorage. */
export function useCart(): CartItem[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

/** Total units in the cart, for the header badge. */
export function useCartCount(): number {
  return useCart().reduce((s, l) => s + l.qty, 0);
}
