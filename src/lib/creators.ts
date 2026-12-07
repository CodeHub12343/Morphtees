import { connectToDatabase } from '@/lib/db';
import { generateReference, isDuplicateKeyError } from '@/lib/reference';
import { CreatorProfile } from '@/models/CreatorProfile';
import { Design } from '@/models/Design';
import { CreatorOrder } from '@/models/CreatorOrder';
import { earnedBadges, type Badge } from '@/lib/rewards';
import type {
  CreatorApplicationInput,
  DesignSubmissionInput,
  DesignDraftInput,
} from '@/lib/validation/creator';

/**
 * Server-only creator operations: apply, submit a design, and read the creator
 * hub and public storefront. All moderation (approve/reject) goes through the
 * shared admin status pipeline in `@/lib/admin`.
 */

const iso = (d: unknown) => (d instanceof Date ? d.toISOString() : null);
const normalizePrice = (p: string) => {
  const t = p.trim();
  return t.startsWith('$') ? t : `$${t}`;
};

/* ------------------------------------------------------------ public types */

export type CreatorProfileView = {
  reference: string;
  handle: string;
  displayName: string;
  bio: string;
  links: { website: string; instagram: string; x: string; tiktok: string };
  status: 'pending' | 'approved' | 'rejected' | 'suspended';
};

export type DesignView = {
  reference: string;
  title: string;
  theme: string;
  themeKey: string;
  blurb: string;
  detail: string;
  badge: 'Solar Kit' | 'Classic' | 'Premium';
  price: string;
  lineArt: 'rocket' | 'simple' | 'free';
  c1: string;
  c2: string;
  creatorHandle: string;
  collaboratorHandle: string;
  collaboratorSplit: number;
  status: 'draft' | 'pending' | 'approved' | 'rejected';
  placedAt: string | null;
};

function toProfileView(doc: Record<string, unknown>): CreatorProfileView {
  const links = (doc.links ?? {}) as Record<string, string>;
  return {
    reference: String(doc.reference),
    handle: String(doc.handle),
    displayName: String(doc.displayName),
    bio: String(doc.bio ?? ''),
    links: {
      website: links.website ?? '',
      instagram: links.instagram ?? '',
      x: links.x ?? '',
      tiktok: links.tiktok ?? '',
    },
    status: doc.status as CreatorProfileView['status'],
  };
}

function toDesignView(doc: Record<string, unknown>): DesignView {
  return {
    reference: String(doc.reference),
    title: String(doc.title),
    theme: String(doc.theme),
    themeKey: String(doc.themeKey),
    blurb: String(doc.blurb),
    detail: String(doc.detail ?? ''),
    badge: doc.badge as DesignView['badge'],
    price: String(doc.price ?? '$69.99'),
    lineArt: (doc.lineArt as DesignView['lineArt']) ?? 'rocket',
    c1: String(doc.c1),
    c2: String(doc.c2),
    creatorHandle: String(doc.creatorHandle ?? ''),
    collaboratorHandle: String(doc.collaboratorHandle ?? ''),
    collaboratorSplit: Number(doc.collaboratorSplit ?? 0),
    status: doc.status as DesignView['status'],
    placedAt: iso((doc as { createdAt?: Date }).createdAt),
  };
}

/* ---------------------------------------------------------------- apply */

export type ApplyResult =
  | { ok: true; reference: string; handle: string }
  | { ok: false; error: string };

/** Create a pending creator profile for a signed-in user. */
export async function applyAsCreator(
  userId: string,
  email: string,
  input: CreatorApplicationInput,
): Promise<ApplyResult> {
  await connectToDatabase();

  const existing = await CreatorProfile.findOne({ userId }).lean().exec();
  if (existing) {
    return { ok: false, error: 'You already have a creator profile.' };
  }
  const handleTaken = await CreatorProfile.findOne({ handle: input.handle }).lean().exec();
  if (handleTaken) {
    return { ok: false, error: 'That handle is taken. Try another.' };
  }

  // Resolve an optional referral handle to an approved referrer. Self-referral is
  // impossible here (the applicant has no profile yet), and an unknown or
  // unapproved code is simply ignored rather than rejected.
  let referredBy: string | null = null;
  let referredByHandle = '';
  if (input.referredBy && input.referredBy !== input.handle) {
    const referrer = await CreatorProfile.findOne({
      handle: input.referredBy,
      status: 'approved',
    })
      .lean()
      .exec();
    if (referrer) {
      referredBy = String(referrer.userId);
      referredByHandle = String(referrer.handle);
    }
  }

  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const doc = await CreatorProfile.create({
        reference: generateReference('CR'),
        userId,
        email,
        handle: input.handle,
        displayName: input.displayName,
        bio: input.bio,
        links: input.links,
        status: 'pending',
        referredBy,
        referredByHandle,
      });
      return { ok: true, reference: doc.reference, handle: doc.handle };
    } catch (err) {
      if (isDuplicateKeyError(err)) {
        // Could be the reference (retry) or the unique userId/handle (report).
        const taken = await CreatorProfile.findOne({ handle: input.handle }).lean().exec();
        if (taken) return { ok: false, error: 'That handle is taken. Try another.' };
        continue;
      }
      throw err;
    }
  }
  return { ok: false, error: 'Could not submit your application. Please try again.' };
}

/* --------------------------------------------------------- submit design */

export type SubmitDesignResult =
  | { ok: true; reference: string }
  | { ok: false; error: string };

/** Submit a design. Requires an approved creator profile. */
export async function submitDesign(
  userId: string,
  input: DesignSubmissionInput,
): Promise<SubmitDesignResult> {
  await connectToDatabase();

  const profile = await CreatorProfile.findOne({ userId }).lean().exec();
  if (!profile) return { ok: false, error: 'Apply as a creator first.' };
  if (profile.status !== 'approved') {
    return { ok: false, error: 'Your creator profile is not approved yet.' };
  }

  // A collaborator is only recorded with a positive split, and never the owner
  // themselves. The handle is resolved to an account at purchase time.
  const collaboratorHandle =
    input.collaboratorHandle && input.collaboratorHandle !== profile.handle && input.collaboratorSplit > 0
      ? input.collaboratorHandle
      : '';
  const collaboratorSplit = collaboratorHandle ? input.collaboratorSplit : 0;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const doc = await Design.create({
        reference: generateReference('CD'),
        creatorId: userId,
        creatorHandle: profile.handle,
        title: input.title,
        theme: input.themeKey.toUpperCase(),
        themeKey: input.themeKey,
        blurb: input.blurb,
        detail: input.detail,
        badge: input.badge,
        price: normalizePrice(input.price),
        lineArt: input.lineArt,
        c1: input.c1,
        c2: input.c2,
        collaboratorHandle,
        collaboratorSplit,
        status: 'pending',
      });
      return { ok: true, reference: doc.reference };
    } catch (err) {
      if (isDuplicateKeyError(err)) continue;
      throw err;
    }
  }
  return { ok: false, error: 'Could not submit your design. Please try again.' };
}

/* --------------------------------------------------- studio drafts */

type DesignLikeInput = {
  title: string;
  themeKey: string;
  blurb: string;
  detail: string;
  badge: 'Solar Kit' | 'Classic' | 'Premium';
  price: string;
  lineArt: 'rocket' | 'simple' | 'free';
  c1: string;
  c2: string;
  collaboratorHandle: string;
  collaboratorSplit: number;
};

/** Map a studio/submission input to Design document fields for a given status. */
function designFieldsFrom(ownHandle: string, input: DesignLikeInput, status: 'draft' | 'pending') {
  const hasCollab =
    !!input.collaboratorHandle && input.collaboratorHandle !== ownHandle && input.collaboratorSplit > 0;
  return {
    creatorHandle: ownHandle,
    title: input.title || 'Untitled design',
    theme: input.themeKey.toUpperCase(),
    themeKey: input.themeKey,
    blurb: input.blurb,
    detail: input.detail,
    badge: input.badge,
    price: normalizePrice(input.price || '$69.99'),
    lineArt: input.lineArt,
    c1: input.c1,
    c2: input.c2,
    collaboratorHandle: hasCollab ? input.collaboratorHandle : '',
    collaboratorSplit: hasCollab ? input.collaboratorSplit : 0,
    status,
  };
}

async function approvedProfile(userId: string) {
  const profile = await CreatorProfile.findOne({ userId }).lean().exec();
  if (!profile) return { ok: false as const, error: 'Apply as a creator first.' };
  if (profile.status !== 'approved') {
    return { ok: false as const, error: 'Your creator profile is not approved yet.' };
  }
  return { ok: true as const, handle: String(profile.handle) };
}

async function createDesign(userId: string, fields: Record<string, unknown>): Promise<SubmitDesignResult> {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const doc = await Design.create({ reference: generateReference('CD'), creatorId: userId, ...fields });
      return { ok: true, reference: doc.reference };
    } catch (err) {
      if (isDuplicateKeyError(err)) continue;
      throw err;
    }
  }
  return { ok: false, error: 'Could not save. Please try again.' };
}

/** Save (create or update) a Creator Studio draft. Approved creators only. */
export async function saveDesignDraft(
  userId: string,
  input: DesignDraftInput,
  ref?: string,
): Promise<SubmitDesignResult> {
  await connectToDatabase();
  const gate = await approvedProfile(userId);
  if (!gate.ok) return gate;

  const fields = designFieldsFrom(gate.handle, input, 'draft');
  if (ref) {
    const updated = await Design.findOneAndUpdate(
      { reference: ref, creatorId: userId, status: 'draft' },
      { $set: fields },
      { new: true },
    )
      .lean()
      .exec();
    if (!updated) return { ok: false, error: 'Draft not found.' };
    return { ok: true, reference: ref };
  }
  return createDesign(userId, fields);
}

/**
 * Submit a design from the studio for review. If `ref` names one of the
 * creator's own drafts it is promoted to 'pending' with the final fields;
 * otherwise a new pending design is created.
 */
export async function submitStudioDesign(
  userId: string,
  input: DesignSubmissionInput,
  ref?: string,
): Promise<SubmitDesignResult> {
  await connectToDatabase();
  const gate = await approvedProfile(userId);
  if (!gate.ok) return gate;

  const fields = designFieldsFrom(gate.handle, input, 'pending');
  if (ref) {
    const updated = await Design.findOneAndUpdate(
      { reference: ref, creatorId: userId, status: 'draft' },
      { $set: fields },
      { new: true },
    )
      .lean()
      .exec();
    if (updated) return { ok: true, reference: ref };
    // Not a draft of this creator's — fall through to create a fresh submission.
  }
  return createDesign(userId, fields);
}

/** Load one of the creator's own drafts for editing in the studio. */
export async function getDraftForEdit(userId: string, ref: string): Promise<DesignView | null> {
  await connectToDatabase();
  const doc = await Design.findOne({ reference: ref, creatorId: userId, status: 'draft' }).lean().exec();
  return doc ? toDesignView(doc as unknown as Record<string, unknown>) : null;
}

/* ------------------------------------------------------------- hub read */

export type CreatorContext = {
  profile: CreatorProfileView | null;
  designs: DesignView[];
};

/** Everything the signed-in creator's hub shows: their profile and designs. */
export async function getCreatorContext(userId: string): Promise<CreatorContext> {
  await connectToDatabase();
  const profileDoc = await CreatorProfile.findOne({ userId }).lean().exec();
  if (!profileDoc) return { profile: null, designs: [] };

  const designDocs = await Design.find({ creatorId: userId })
    .sort({ createdAt: -1 })
    .limit(100)
    .lean()
    .exec();

  return {
    profile: toProfileView(profileDoc as unknown as Record<string, unknown>),
    designs: designDocs.map((d) => toDesignView(d as unknown as Record<string, unknown>)),
  };
}

/* -------------------------------------------------------- storefront read */

export type Storefront = {
  profile: CreatorProfileView;
  designs: DesignView[];
  badges: Badge[];
};

/** A public creator storefront by handle: approved profile and approved designs only. */
export async function getStorefront(handle: string): Promise<Storefront | null> {
  await connectToDatabase();
  const profileDoc = await CreatorProfile.findOne({
    handle: handle.toLowerCase(),
    status: 'approved',
  })
    .lean()
    .exec();
  if (!profileDoc) return null;

  const creatorId = String(profileDoc.userId);
  const [designDocs, salesRows, referrals] = await Promise.all([
    Design.find({ creatorId, status: 'approved' })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean()
      .exec(),
    CreatorOrder.aggregate<{ count: number; commission: number }>([
      { $match: { creatorId, status: 'paid' } },
      { $group: { _id: null, count: { $sum: 1 }, commission: { $sum: '$commission.amount' } } },
    ]).exec(),
    CreatorProfile.countDocuments({ referredBy: creatorId }).exec(),
  ]);

  const stats = {
    shirtsSold: salesRows[0]?.count ?? 0,
    earningsCents: salesRows[0]?.commission ?? 0,
    referrals,
  };

  return {
    profile: toProfileView(profileDoc as unknown as Record<string, unknown>),
    designs: designDocs.map((d) => toDesignView(d as unknown as Record<string, unknown>)),
    badges: earnedBadges(stats),
  };
}

/* ------------------------------------------------------- marketplace / buy */

export type ApprovedDesign = {
  reference: string;
  title: string;
  price: string;
  creatorId: string;
  creatorHandle: string;
  /** Resolved collaborator split, present only when a valid approved collaborator exists. */
  collaborator: { userId: string; handle: string; split: number } | null;
};

/** Look up a single approved design for pricing a purchase. Null if not buyable. */
export async function getApprovedDesign(reference: string): Promise<ApprovedDesign | null> {
  await connectToDatabase();
  const doc = await Design.findOne({ reference, status: 'approved' }).lean().exec();
  if (!doc) return null;

  // Resolve the collaborator to an approved account at purchase time. If the
  // handle is unknown, unapproved, or the owner's own, there is simply no split.
  let collaborator: ApprovedDesign['collaborator'] = null;
  const collabHandle = String(doc.collaboratorHandle ?? '');
  const collabSplit = Number(doc.collaboratorSplit ?? 0);
  if (collabHandle && collabSplit > 0 && collabHandle !== String(doc.creatorHandle)) {
    const collabProfile = await CreatorProfile.findOne({
      handle: collabHandle,
      status: 'approved',
    })
      .lean()
      .exec();
    if (collabProfile && String(collabProfile.userId) !== String(doc.creatorId)) {
      collaborator = {
        userId: String(collabProfile.userId),
        handle: String(collabProfile.handle),
        split: Math.min(50, Math.max(0, collabSplit)),
      };
    }
  }

  return {
    reference: String(doc.reference),
    title: String(doc.title),
    price: String(doc.price ?? '$69.99'),
    creatorId: String(doc.creatorId),
    creatorHandle: String(doc.creatorHandle),
    collaborator,
  };
}

/** Every approved design across all creators, newest first — the marketplace. */
export async function getAllApprovedDesigns(limit = 120): Promise<DesignView[]> {
  await connectToDatabase();
  const docs = await Design.find({ status: 'approved' })
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean()
    .exec();
  return docs.map((d) => toDesignView(d as unknown as Record<string, unknown>));
}
