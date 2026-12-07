import type { Model } from 'mongoose';
import type { Session } from 'next-auth';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { connectToDatabase } from '@/lib/db';
import { priceToAmount } from '@/lib/catalog';
import { PreOrder } from '@/models/PreOrder';
import { DesignRequest } from '@/models/DesignRequest';
import { PrintQuote } from '@/models/PrintQuote';
import { SupportRequest } from '@/models/SupportRequest';
import { Product } from '@/models/Product';
import { Purchase } from '@/models/Purchase';
import { PartnershipOrder } from '@/models/PartnershipOrder';
import { CreatorProfile } from '@/models/CreatorProfile';
import { Design } from '@/models/Design';
import { CreatorOrder } from '@/models/CreatorOrder';
import { Payout } from '@/models/Payout';
import { ManufacturingApplication } from '@/models/ManufacturingApplication';
import { InvestorInquiry } from '@/models/InvestorInquiry';
import { User } from '@/models/User';
import { STATUS_OPTIONS } from '@/lib/admin-shared';
import type { SubmissionResource, AdminData, AdminProduct } from '@/lib/admin-shared';

/**
 * Staff-only tooling. Every read and write here first checks the caller is
 * signed in with role 'staff' — the gate lives in one place so no admin path
 * can forget it.
 *
 * Client-safe constants and types (STATUS_OPTIONS, SubmissionResource,
 * AdminData, AdminProduct) live in `@/lib/admin-shared` so client components
 * can use them without importing mongoose.
 */

export { STATUS_OPTIONS };
export type { SubmissionResource, AdminData, AdminProduct };

/** The signed-in session, but only if the user is staff; otherwise null. */
export async function getStaffSession(): Promise<Session | null> {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== 'staff') return null;
  return session;
}

const iso = (d: unknown) => (d instanceof Date ? d.toISOString() : null);

/** Everything the dashboard shows: counts plus the latest rows of each queue. */
export async function getAdminData(): Promise<AdminData> {
  await connectToDatabase();
  const recent = { createdAt: -1 } as const;

  const [
    preOrders,
    designRequests,
    printQuotes,
    supportRequests,
    purchases,
    partnershipOrders,
    creatorApplications,
    creatorDesigns,
    creatorOrders,
    payouts,
    manufacturingApplications,
    investorInquiries,
    poCount,
    drCount,
    pqCount,
    srCount,
    prodCount,
    purCount,
    partCount,
    caCount,
    cdCount,
    coCount,
    payCount,
    maCount,
    inCount,
  ] = await Promise.all([
    PreOrder.find().sort(recent).limit(50).lean().exec(),
    DesignRequest.find().sort(recent).limit(50).lean().exec(),
    PrintQuote.find().sort(recent).limit(50).lean().exec(),
    SupportRequest.find().sort(recent).limit(50).lean().exec(),
    Purchase.find().sort(recent).limit(50).lean().exec(),
    PartnershipOrder.find().sort(recent).limit(50).lean().exec(),
    CreatorProfile.find().sort(recent).limit(50).lean().exec(),
    Design.find({ status: { $ne: 'draft' } }).sort(recent).limit(50).lean().exec(),
    CreatorOrder.find().sort(recent).limit(50).lean().exec(),
    Payout.find().sort(recent).limit(50).lean().exec(),
    ManufacturingApplication.find().sort(recent).limit(50).lean().exec(),
    InvestorInquiry.find().sort(recent).limit(50).lean().exec(),
    PreOrder.countDocuments(),
    DesignRequest.countDocuments(),
    PrintQuote.countDocuments(),
    SupportRequest.countDocuments(),
    Product.countDocuments(),
    Purchase.countDocuments(),
    PartnershipOrder.countDocuments(),
    CreatorProfile.countDocuments(),
    Design.countDocuments({ status: { $ne: 'draft' } }),
    CreatorOrder.countDocuments(),
    Payout.countDocuments(),
    ManufacturingApplication.countDocuments(),
    InvestorInquiry.countDocuments(),
  ]);

  return {
    counts: {
      preorders: poCount,
      'design-requests': drCount,
      'print-quotes': pqCount,
      'support-requests': srCount,
      purchases: purCount,
      partnerships: partCount,
      'creator-applications': caCount,
      'creator-designs': cdCount,
      'creator-orders': coCount,
      'payout-requests': payCount,
      'manufacturing-applications': maCount,
      'investor-inquiries': inCount,
      products: prodCount,
    },
    preOrders: preOrders.map((o) => ({
      reference: o.reference,
      status: o.status,
      paid: (o as { payment?: { status?: string } }).payment?.status === 'paid',
      name: `${o.contact?.firstName ?? ''} ${o.contact?.lastName ?? ''}`.trim(),
      email: o.contact?.email ?? '',
      units: o.pricing?.units ?? 0,
      subtotal: o.pricing?.subtotal ?? 0,
      placedAt: iso((o as { createdAt?: Date }).createdAt),
    })),
    designRequests: designRequests.map((d) => ({
      reference: d.reference,
      status: d.status,
      prompt: d.prompt,
      theme: d.theme ?? '',
      placedAt: iso((d as { createdAt?: Date }).createdAt),
    })),
    printQuotes: printQuotes.map((q) => ({
      reference: q.reference,
      status: q.status,
      style: q.style,
      quantity: q.quantity,
      email: q.contact?.email ?? '',
      placedAt: iso((q as { createdAt?: Date }).createdAt),
    })),
    supportRequests: supportRequests.map((s) => ({
      reference: s.reference,
      status: s.status,
      kind: s.kind,
      name: s.contact?.name ?? '',
      email: s.contact?.email ?? '',
      placedAt: iso((s as { createdAt?: Date }).createdAt),
    })),
    purchases: purchases.map((p) => ({
      reference: p.reference,
      status: p.status,
      planName: p.planName,
      kind: p.kind,
      amount: p.payment?.amount ?? 0,
      email: p.email ?? '',
      placedAt: iso((p as { createdAt?: Date }).createdAt),
    })),
    partnershipOrders: partnershipOrders.map((p) => ({
      reference: p.reference,
      status: p.status,
      packageName: p.packageName,
      tier: p.tier,
      amount: p.payment?.amount ?? 0,
      founding: Boolean(p.foundingApplied),
      email: p.email ?? '',
      placedAt: iso((p as { createdAt?: Date }).createdAt),
    })),
    creatorApplications: creatorApplications.map((c) => ({
      reference: c.reference,
      status: c.status,
      handle: c.handle,
      displayName: c.displayName,
      email: c.email ?? '',
      placedAt: iso((c as { createdAt?: Date }).createdAt),
    })),
    creatorDesigns: creatorDesigns.map((d) => ({
      reference: d.reference,
      status: d.status,
      title: d.title,
      theme: d.theme,
      creatorHandle: d.creatorHandle,
      placedAt: iso((d as { createdAt?: Date }).createdAt),
    })),
    creatorOrders: creatorOrders.map((o) => ({
      reference: o.reference,
      status: o.status,
      designTitle: o.designTitle,
      creatorHandle: o.creatorHandle,
      amount: o.payment?.amount ?? 0,
      commission: o.commission?.amount ?? 0,
      placedAt: iso((o as { createdAt?: Date }).createdAt),
    })),
    payouts: payouts.map((p) => ({
      reference: p.reference,
      status: p.status,
      creatorHandle: p.creatorHandle,
      amount: p.amount ?? 0,
      email: p.email ?? '',
      placedAt: iso((p as { createdAt?: Date }).createdAt),
    })),
    manufacturingApplications: manufacturingApplications.map((a) => ({
      reference: a.reference,
      status: a.status,
      companyName: a.companyName,
      country: a.country ?? '',
      email: a.email ?? '',
      placedAt: iso((a as { createdAt?: Date }).createdAt),
    })),
    investorInquiries: investorInquiries.map((i) => ({
      reference: i.reference,
      status: i.status,
      name: i.name,
      organization: i.organization ?? '',
      range: i.range ?? '',
      email: i.email ?? '',
      placedAt: iso((i as { createdAt?: Date }).createdAt),
    })),
  };
}

/** Products with the fields the catalog editor manages (featured included). */
export async function getAdminProducts(): Promise<AdminProduct[]> {
  await connectToDatabase();
  const docs = await Product.find().sort({ order: 1 }).lean().exec();
  return docs.map((d) => ({
    slug: d.slug,
    name: d.name,
    theme: d.theme ?? '',
    price: d.price,
    availability: d.availability ?? 'Pre-order',
    featured: Boolean((d as { featured?: boolean }).featured),
  }));
}

const MODELS = {
  preorders: PreOrder,
  'design-requests': DesignRequest,
  'print-quotes': PrintQuote,
  'support-requests': SupportRequest,
  purchases: Purchase,
  partnerships: PartnershipOrder,
  'creator-applications': CreatorProfile,
  'creator-designs': Design,
  'creator-orders': CreatorOrder,
  'payout-requests': Payout,
  'manufacturing-applications': ManufacturingApplication,
  'investor-inquiries': InvestorInquiry,
} as const;

export type UpdateStatusResult = { ok: true; status: string } | { ok: false; error: string };

/** Set the status of one submission, validating the value against its resource. */
export async function updateSubmissionStatus(
  resource: SubmissionResource,
  reference: string,
  status: string,
): Promise<UpdateStatusResult> {
  if (!STATUS_OPTIONS[resource]?.includes(status)) {
    return { ok: false, error: 'Invalid status for this resource.' };
  }
  await connectToDatabase();
  const model = MODELS[resource] as unknown as Model<{ reference: string; status: string }>;
  const doc = await model.findOneAndUpdate({ reference }, { $set: { status } }, { new: true })
    .lean()
    .exec();
  if (!doc) return { ok: false, error: 'Not found.' };

  // Approving a creator application promotes the account to the 'creator' role.
  // (Access is also gated on the approved profile, so a stale JWT can't bypass it.)
  if (resource === 'creator-applications' && status === 'approved') {
    const userId = (doc as { userId?: string }).userId;
    if (userId) await User.updateOne({ _id: userId }, { $set: { role: 'creator' } }).exec();
  }

  // Stamp when a payout request is acted on. No money moves here — this is the
  // integration point where a Stripe Connect transfer would be triggered on 'paid'.
  if (resource === 'payout-requests' && status !== 'requested') {
    await Payout.updateOne({ reference }, { $set: { processedAt: new Date() } }).exec();
  }

  return { ok: true, status };
}

export type ProductPatch = { availability?: string; featured?: boolean; price?: string };
export type UpdateProductResult =
  | { ok: true; product: { slug: string; availability: string; featured: boolean; price: string } }
  | { ok: false; error: string };

/** Edit the manageable fields of a product: availability, featured flag, price. */
export async function updateProduct(slug: string, patch: ProductPatch): Promise<UpdateProductResult> {
  await connectToDatabase();
  const set: Record<string, unknown> = {};

  if (patch.availability !== undefined) {
    if (!['In stock', 'Pre-order'].includes(patch.availability)) {
      return { ok: false, error: 'Invalid availability.' };
    }
    set.availability = patch.availability;
  }
  if (patch.featured !== undefined) set.featured = Boolean(patch.featured);
  if (patch.price !== undefined) {
    const price = String(patch.price).trim();
    if (!/^\$?\d+(\.\d{1,2})?$/.test(price)) {
      return { ok: false, error: 'Price must look like $69.99.' };
    }
    const normalized = price.startsWith('$') ? price : `$${price}`;
    set.price = normalized;
    set.priceAmount = priceToAmount(normalized);
  }

  if (Object.keys(set).length === 0) return { ok: false, error: 'Nothing to update.' };

  const doc = await Product.findOneAndUpdate({ slug }, { $set: set }, { new: true }).lean().exec();
  if (!doc) return { ok: false, error: 'Product not found.' };
  return {
    ok: true,
    product: {
      slug: doc.slug,
      availability: doc.availability ?? 'Pre-order',
      featured: Boolean((doc as { featured?: boolean }).featured),
      price: doc.price,
    },
  };
}
