import { connectToDatabase } from '@/lib/db';
import { generateReference, isDuplicateKeyError } from '@/lib/reference';
import { CreatorOrder } from '@/models/CreatorOrder';
import { levelForSales } from '@/lib/commission';

/** Parse a proposed-retail string like "$69.99" to an integer number of cents. */
export function priceToCents(price: string): number {
  const n = Number(String(price).replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) ? Math.round(n * 100) : 0;
}

export type NewOrderInput = {
  designRef: string;
  designTitle: string;
  creatorId: string;
  creatorHandle: string;
  amount: number; // cents, priced on the server from the Design
  buyerUserId?: string | null;
  buyerEmail?: string;
  /** Collaborator split, resolved from the Design; null when there is none. */
  collaborator?: { userId: string; handle: string; split: number } | null;
};

export type CreatedCreatorOrder = { reference: string; amount: number };

/** Create a pending order for a creator design. */
export async function createCreatorOrder(input: NewOrderInput): Promise<CreatedCreatorOrder> {
  await connectToDatabase();
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const doc = await CreatorOrder.create({
        reference: generateReference('CO'),
        designRef: input.designRef,
        designTitle: input.designTitle,
        creatorId: input.creatorId,
        creatorHandle: input.creatorHandle,
        buyerUserId: input.buyerUserId ?? null,
        buyerEmail: input.buyerEmail ?? '',
        status: 'pending_payment',
        collaborator: input.collaborator
          ? {
              userId: input.collaborator.userId,
              handle: input.collaborator.handle,
              split: input.collaborator.split,
              amount: 0,
            }
          : { userId: '', handle: '', split: 0, amount: 0 },
        payment: { provider: 'stripe', amount: input.amount, currency: 'usd' },
      });
      return { reference: doc.reference, amount: input.amount };
    } catch (err) {
      if (isDuplicateKeyError(err)) continue;
      throw err;
    }
  }
  throw new Error('Could not allocate an order reference. Please try again.');
}

/** Record the Stripe Checkout session id against an order. */
export async function attachCreatorOrderSession(reference: string, sessionId: string): Promise<void> {
  await connectToDatabase();
  await CreatorOrder.updateOne(
    { reference },
    { $set: { 'payment.stripeSessionId': sessionId } },
  ).exec();
}

/**
 * Mark an order paid and snapshot the creator's commission.
 *
 * The rate is the creator's progressive level based on shirts sold BEFORE this
 * sale ("higher rates apply to future sales once a level is unlocked"). Called
 * only from the verified Stripe webhook; idempotent, so Stripe retries cannot
 * double-count a commission.
 */
export async function markCreatorOrderPaid(reference: string, sessionId: string): Promise<void> {
  await connectToDatabase();
  const order = await CreatorOrder.findOne({ reference }).lean().exec();
  if (!order || order.status === 'paid') return;

  const priorSales = await CreatorOrder.countDocuments({
    creatorId: String(order.creatorId),
    status: 'paid',
  }).exec();
  const level = levelForSales(priorSales);
  const totalCommission = Math.round((order.payment?.amount ?? 0) * level.rate);

  // Split: the collaborator earns their percent of the total commission; the
  // owning creator earns the remainder. Rounding favours the owner.
  const collab = order.collaborator;
  const collabSplit = collab?.userId && collab.split > 0 ? collab.split : 0;
  const collabAmount = collabSplit > 0 ? Math.round((totalCommission * collabSplit) / 100) : 0;
  const ownerAmount = totalCommission - collabAmount;

  // `status: { $ne: 'paid' }` keeps this idempotent if Stripe retries the event.
  await CreatorOrder.updateOne(
    { reference, status: { $ne: 'paid' } },
    {
      $set: {
        status: 'paid',
        commission: {
          level: level.level,
          levelName: level.name,
          rate: level.rate,
          amount: ownerAmount,
        },
        'collaborator.amount': collabAmount,
        'payment.status': 'paid',
        'payment.stripeSessionId': sessionId,
        'payment.paidAt': new Date(),
      },
    },
  ).exec();
}

/**
 * Total commission a creator has earned across paid sales, in cents — both as
 * the owning creator and as a collaborator on others' designs. Shared by the
 * earnings dashboard and the payout balance so the two never drift.
 */
export async function lifetimeCommissionCents(creatorId: string): Promise<number> {
  await connectToDatabase();
  const rows = await CreatorOrder.aggregate<{ own: number; collab: number }>([
    {
      $match: {
        status: 'paid',
        $or: [{ creatorId }, { 'collaborator.userId': creatorId }],
      },
    },
    {
      $group: {
        _id: null,
        own: {
          $sum: { $cond: [{ $eq: ['$creatorId', creatorId] }, '$commission.amount', 0] },
        },
        collab: {
          $sum: { $cond: [{ $eq: ['$collaborator.userId', creatorId] }, '$collaborator.amount', 0] },
        },
      },
    },
  ]).exec();
  return (rows[0]?.own ?? 0) + (rows[0]?.collab ?? 0);
}

export type CreatorEarnings = {
  shirtsSold: number;
  earningsCents: number;
  recent: Array<{
    reference: string;
    designTitle: string;
    amount: number; // sale price, cents
    commission: number; // the creator's own share for this sale, cents
    rate: number;
    role: 'owner' | 'collaborator';
    placedAt: string | null;
  }>;
};

/** Everything the creator's earnings dashboard shows: paid sales and commission. */
export async function getCreatorEarnings(creatorId: string): Promise<CreatorEarnings> {
  await connectToDatabase();

  // Sales span designs this creator owns AND designs where they are a credited
  // collaborator, so the dashboard shows every dollar they earned.
  const [earningsCents, shirtsSold, orders] = await Promise.all([
    lifetimeCommissionCents(creatorId),
    CreatorOrder.countDocuments({ creatorId, status: 'paid' }).exec(),
    CreatorOrder.find({
      status: 'paid',
      $or: [{ creatorId }, { 'collaborator.userId': creatorId }],
    })
      .sort({ 'payment.paidAt': -1, createdAt: -1 })
      .limit(10)
      .lean()
      .exec(),
  ]);

  return {
    shirtsSold,
    earningsCents,
    recent: orders.map((o) => {
      const isOwner = String(o.creatorId) === creatorId;
      return {
        reference: o.reference,
        designTitle: o.designTitle,
        amount: o.payment?.amount ?? 0,
        commission: isOwner ? (o.commission?.amount ?? 0) : (o.collaborator?.amount ?? 0),
        rate: isOwner ? (o.commission?.rate ?? 0) : (o.collaborator?.split ?? 0) / 100,
        role: isOwner ? 'owner' : 'collaborator',
        placedAt:
          o.payment?.paidAt instanceof Date
            ? o.payment.paidAt.toISOString()
            : (o as { createdAt?: Date }).createdAt instanceof Date
              ? (o as { createdAt: Date }).createdAt.toISOString()
              : null,
      };
    }),
  };
}
