import { connectToDatabase } from '@/lib/db';
import { generateReference, isDuplicateKeyError } from '@/lib/reference';
import { ManufacturingPartner } from '@/models/ManufacturingPartner';
import { ManufacturingApplication } from '@/models/ManufacturingApplication';
import { InvestorInquiry } from '@/models/InvestorInquiry';
import {
  RETAINER_CENTS,
  SPONSORSHIP_YEARS,
  repaymentSchedule,
  AGREEMENT_VERSION,
} from '@/lib/manufacturing';
import type { ManufacturingApplicationInput } from '@/lib/validation/manufacturing';
import type { InvestorInquiryInput } from '@/lib/validation/manufacturing';

/** How long a reserved checkout hold stays live before it can lapse. */
const RESERVATION_TTL_MS = 30 * 60 * 1000; // 30 minutes

/** True when a Mongo duplicate-key error is on the named index field. */
function dupOnField(err: unknown, field: string): boolean {
  if (!isDuplicateKeyError(err)) return false;
  const pattern = (err as { keyPattern?: Record<string, unknown> }).keyPattern;
  return Boolean(pattern && field in pattern);
}

/**
 * Server-only data access for the exclusive manufacturing partnership.
 *
 * The single most important read is `getExclusiveSlot`: is the one global
 * position still open? Everything public keys off it. The write paths that
 * reserve and activate the slot (with the database-enforced lockout) land in a
 * later phase; this phase ships the read so the landing page reflects real
 * state and closes itself the moment a partner becomes active.
 */

export type ExclusiveSlot = {
  /** True once a partner is active (payment confirmed) — the position is taken. */
  filled: boolean;
  /** True while a reservation hold is live and unexpired (checkout in progress). */
  reserved: boolean;
  /** Partner company name when filled, for public recognition. */
  partnerName: string | null;
  /** When the active partnership was confirmed. */
  activatedAt: string | null;
};

const OPEN: ExclusiveSlot = { filled: false, reserved: false, partnerName: null, activatedAt: null };

/**
 * Current state of the single exclusive position. Never lets a database problem
 * take the portal down — on any error it reports the slot as open (the public
 * page still renders; the server lockout, added next phase, is the real gate).
 */
export async function getExclusiveSlot(): Promise<ExclusiveSlot> {
  try {
    await connectToDatabase();

    const active = await ManufacturingPartner.findOne({ exclusive: true, status: 'active' })
      .lean()
      .exec();
    if (active) {
      return {
        filled: true,
        reserved: false,
        partnerName: active.companyName ?? null,
        activatedAt:
          active.payment?.paidAt instanceof Date ? active.payment.paidAt.toISOString() : null,
      };
    }

    const held = await ManufacturingPartner.findOne({
      status: 'reserved',
      reservationExpiresAt: { $gt: new Date() },
    })
      .lean()
      .exec();

    return { ...OPEN, reserved: Boolean(held) };
  } catch {
    return OPEN;
  }
}

export type CreatedRecord = { reference: string; status: string };

async function withReference(
  prefix: string,
  create: (reference: string) => Promise<CreatedRecord>,
): Promise<CreatedRecord> {
  await connectToDatabase();
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      return await create(generateReference(prefix));
    } catch (err) {
      if (isDuplicateKeyError(err)) continue;
      throw err;
    }
  }
  throw new Error('Could not allocate a reference. Please try again.');
}

export type ApplyResult = CreatedRecord | { closed: true };

/**
 * Submit a manufacturing-partner application. Refuses once the single position
 * is already filled — the portal is closed to new applicants the moment a
 * partner is active.
 */
export async function createManufacturingApplication(
  input: ManufacturingApplicationInput,
  userId?: string | null,
): Promise<ApplyResult> {
  const slot = await getExclusiveSlot();
  if (slot.filled) return { closed: true };

  return withReference('MA', async (reference) => {
    const doc = await ManufacturingApplication.create({
      reference,
      userId: userId ?? null,
      companyName: input.companyName,
      website: input.website,
      contactName: input.contactName,
      email: input.email,
      phone: input.phone,
      country: input.country,
      capabilities: input.capabilities,
      monthlyCapacity: input.monthlyCapacity,
      certifications: input.certifications,
      message: input.message,
    });
    return { reference: doc.reference, status: doc.status };
  });
}

/** Submit an investor inquiry. Always open — a contact message, never a payment. */
export async function createInvestorInquiry(
  input: InvestorInquiryInput,
  userId?: string | null,
): Promise<CreatedRecord> {
  return withReference('IN', async (reference) => {
    const doc = await InvestorInquiry.create({
      reference,
      userId: userId ?? null,
      name: input.name,
      email: input.email,
      organization: input.organization,
      phone: input.phone,
      range: input.range,
      message: input.message,
    });
    return { reference: doc.reference, status: doc.status };
  });
}

/* --------------------------------------------- agreement → reserve → pay */

export type ApplicationForAgreement = {
  reference: string;
  companyName: string;
  contactName: string;
  /** Can this application proceed to the agreement + checkout? */
  approved: boolean;
  status: string;
};

/** Public lookup of an application by reference, for the agreement page. */
export async function getApplicationForAgreement(
  reference: string,
): Promise<ApplicationForAgreement | null> {
  await connectToDatabase();
  const doc = await ManufacturingApplication.findOne({ reference }).lean().exec();
  if (!doc) return null;
  return {
    reference: doc.reference,
    companyName: doc.companyName,
    contactName: doc.contactName,
    approved: doc.status === 'approved',
    status: doc.status,
  };
}

export type ReserveResult =
  | { ok: true; partnerRef: string }
  | { ok: false; reason: 'closed' | 'held' | 'not_approved' | 'not_found' };

/**
 * Accept the agreement and reserve the single exclusive checkout, atomically.
 *
 * The slot is a race: this records the agreement acceptance on a 'reserved'
 * partner document whose `slotHold: true` is protected by a partial unique
 * index, so only one company can hold a live checkout. Expired holds are
 * released first; an application that already holds a reservation refreshes it.
 */
export async function acceptAgreementAndReserve(
  applicationRef: string,
  acceptedName: string,
  acceptedIp: string,
): Promise<ReserveResult> {
  await connectToDatabase();

  const application = await ManufacturingApplication.findOne({ reference: applicationRef }).lean().exec();
  if (!application) return { ok: false, reason: 'not_found' };
  if (application.status !== 'approved') return { ok: false, reason: 'not_approved' };

  // The position is permanently closed once a partner is active.
  const active = await ManufacturingPartner.findOne({ exclusive: true, status: 'active' }).lean().exec();
  if (active) return { ok: false, reason: 'closed' };

  // Release any reservation hold that has lapsed, freeing the slot.
  await ManufacturingPartner.updateMany(
    { status: 'reserved', reservationExpiresAt: { $lt: new Date() } },
    { $set: { status: 'released' }, $unset: { slotHold: '' } },
  ).exec();

  const now = new Date();
  const expiresAt = new Date(now.getTime() + RESERVATION_TTL_MS);
  const agreement = {
    acceptedAt: now,
    acceptedName,
    acceptedIp,
    version: AGREEMENT_VERSION,
  };

  // This application already holds a live reservation → refresh it.
  const mine = await ManufacturingPartner.findOne({
    applicationRef,
    status: 'reserved',
    slotHold: true,
  }).exec();
  if (mine) {
    mine.reservationExpiresAt = expiresAt;
    mine.agreement = agreement;
    await mine.save();
    return { ok: true, partnerRef: mine.reference };
  }

  // Try to create the one reservation. Only one `slotHold: true` can exist.
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const doc = await ManufacturingPartner.create({
        reference: generateReference('MP'),
        applicationRef,
        companyName: application.companyName,
        contactName: application.contactName,
        email: application.email,
        userId: application.userId ?? null,
        status: 'reserved',
        slotHold: true,
        reservationExpiresAt: expiresAt,
        retainerCents: RETAINER_CENTS,
        agreement,
      });
      return { ok: true, partnerRef: doc.reference };
    } catch (err) {
      if (dupOnField(err, 'slotHold')) return { ok: false, reason: 'held' };
      if (dupOnField(err, 'reference')) continue; // reference collision — retry
      throw err;
    }
  }
  throw new Error('Could not reserve the checkout. Please try again.');
}

export type CheckoutPartner = {
  reference: string;
  companyName: string;
  email: string;
  userId: string | null;
  retainerCents: number;
  agreementAccepted: boolean;
  reservationLive: boolean;
};

/** Load a reserved partner for checkout, with the guards the route needs. */
export async function getPartnerForCheckout(reference: string): Promise<CheckoutPartner | null> {
  await connectToDatabase();
  const doc = await ManufacturingPartner.findOne({ reference }).lean().exec();
  if (!doc) return null;
  const live =
    doc.status === 'reserved' &&
    doc.reservationExpiresAt instanceof Date &&
    doc.reservationExpiresAt.getTime() > Date.now();
  return {
    reference: doc.reference,
    companyName: doc.companyName,
    email: doc.email ?? '',
    userId: doc.userId ?? null,
    retainerCents: doc.retainerCents ?? RETAINER_CENTS,
    agreementAccepted: Boolean(doc.agreement?.acceptedAt),
    reservationLive: live,
  };
}

/** Record the Stripe Checkout session id against a reserved partner. */
export async function attachPartnerSession(reference: string, sessionId: string): Promise<void> {
  await connectToDatabase();
  await ManufacturingPartner.updateOne(
    { reference },
    { $set: { 'payment.stripeSessionId': sessionId } },
  ).exec();
}

/**
 * Activate the exclusive partnership on confirmed payment. Called ONLY from the
 * verified Stripe webhook. Flips `exclusive: true` — the partial unique index
 * guarantees this succeeds for at most one partner, so a second simultaneous
 * payment cannot create a second exclusive partner; it is released instead (and
 * refunding that payment is an operational/agreement concern, not simulated
 * here). Idempotent on repeat webhook delivery.
 */
export async function activateManufacturingPartner(reference: string, sessionId: string): Promise<void> {
  await connectToDatabase();
  const doc = await ManufacturingPartner.findOne({ reference }).exec();
  if (!doc) return;
  if (doc.status === 'active') return; // already activated — idempotent

  const now = new Date();
  const sponsorshipEnd = new Date(now);
  sponsorshipEnd.setFullYear(now.getFullYear() + SPONSORSHIP_YEARS);

  doc.status = 'active';
  doc.exclusive = true;
  doc.slotHold = true;
  doc.reservationExpiresAt = null;
  if (doc.payment) {
    doc.payment.stripeSessionId = sessionId;
    doc.payment.amount = doc.retainerCents ?? RETAINER_CENTS;
    doc.payment.paidAt = now;
  }
  if (doc.repayment) {
    // Repayment begins after the campaign (date set later by admin); the
    // schedule is generated now for display.
    doc.set(
      'repayment.installments',
      repaymentSchedule(doc.retainerCents ?? RETAINER_CENTS).map((i) => ({
        month: i.month,
        amountCents: i.amountCents,
        remainingCents: i.remainingCents,
        status: 'scheduled',
        paidAt: null,
      })),
    );
  }
  if (doc.sponsorship) {
    doc.sponsorship.startsAt = now;
    doc.sponsorship.endsAt = sponsorshipEnd;
  }

  try {
    await doc.save();
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      // Another partner won the exclusive slot first. This payment cannot claim
      // it — release this record. Refunding the charge is handled off-platform.
      await ManufacturingPartner.updateOne(
        { reference },
        { $set: { status: 'released', exclusive: false }, $unset: { slotHold: '' } },
      ).exec();
      return;
    }
    throw err;
  }

  // The position is secured — close everyone else out.
  await ManufacturingApplication.updateMany(
    { status: { $in: ['submitted', 'under_review', 'approved'] }, reference: { $ne: doc.applicationRef } },
    { $set: { status: 'withdrawn' } },
  ).exec();
  await ManufacturingPartner.updateMany(
    { status: 'reserved', reference: { $ne: doc.reference } },
    { $set: { status: 'released' }, $unset: { slotHold: '' } },
  ).exec();
}
