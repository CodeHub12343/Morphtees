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
  const commissionCents = Math.round((order.payment?.amount ?? 0) * level.rate);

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
          amount: commissionCents,
        },
        'payment.status': 'paid',
        'payment.stripeSessionId': sessionId,
        'payment.paidAt': new Date(),
      },
    },
  ).exec();
}

export type CreatorEarnings = {
  shirtsSold: number;
  earningsCents: number;
  recent: Array<{
    reference: string;
    designTitle: string;
    amount: number; // sale price, cents
    commission: number; // cents
    rate: number;
    placedAt: string | null;
  }>;
};

/** Everything the creator's earnings dashboard shows: paid sales and commission. */
export async function getCreatorEarnings(creatorId: string): Promise<CreatorEarnings> {
  await connectToDatabase();
  const orders = await CreatorOrder.find({ creatorId, status: 'paid' })
    .sort({ 'payment.paidAt': -1, createdAt: -1 })
    .limit(100)
    .lean()
    .exec();

  const earningsCents = orders.reduce((sum, o) => sum + (o.commission?.amount ?? 0), 0);

  return {
    shirtsSold: orders.length,
    earningsCents,
    recent: orders.slice(0, 10).map((o) => ({
      reference: o.reference,
      designTitle: o.designTitle,
      amount: o.payment?.amount ?? 0,
      commission: o.commission?.amount ?? 0,
      rate: o.commission?.rate ?? 0,
      placedAt:
        o.payment?.paidAt instanceof Date
          ? o.payment.paidAt.toISOString()
          : (o as { createdAt?: Date }).createdAt instanceof Date
            ? (o as { createdAt: Date }).createdAt.toISOString()
            : null,
    })),
  };
}
