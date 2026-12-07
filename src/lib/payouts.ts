/**
 * Creator payout constants and client-safe types.
 *
 * No database imports here, so both the creator hub (client) and the payout
 * store (server) can share these. Phase 4 is COMPUTE-AND-DISPLAY: balances are
 * real, requests are recorded and moderated, but no money is transferred. The
 * minimum and schedule below are PROPOSED program terms, pending legal review
 * and a live Stripe Connect integration.
 */

/** Minimum balance before a creator can request a payout — $25 (proposed). */
export const PAYOUT_MIN_CENTS = 2500;

/** When payouts are expected to run once Stripe Connect is live (proposed). */
export const PAYOUT_SCHEDULE_LABEL = 'Weekly';

export type PayoutStatus = 'requested' | 'approved' | 'paid' | 'rejected';

export type PayoutView = {
  reference: string;
  amount: number; // cents
  status: PayoutStatus;
  note: string;
  requestedAt: string | null;
  processedAt: string | null;
};

/** A creator's withdrawable balance, derived from paid sales and prior payouts. */
export type CreatorBalance = {
  /** Total commission earned across all paid sales, cents. */
  lifetimeCents: number;
  /** Commission already paid out, cents. */
  paidOutCents: number;
  /** Commission in an open payout request (requested or approved), cents. */
  pendingCents: number;
  /** Still withdrawable: lifetime − paid − pending, cents. */
  availableCents: number;
  /** True when the available balance meets the minimum. */
  canRequest: boolean;
};

export const EMPTY_BALANCE: CreatorBalance = {
  lifetimeCents: 0,
  paidOutCents: 0,
  pendingCents: 0,
  availableCents: 0,
  canRequest: false,
};
