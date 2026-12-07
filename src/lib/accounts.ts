import bcrypt from 'bcryptjs';
import { connectToDatabase } from '@/lib/db';
import { User } from '@/models/User';
import { PreOrder } from '@/models/PreOrder';
import { DesignRequest } from '@/models/DesignRequest';
import { PrintQuote } from '@/models/PrintQuote';
import { SupportRequest } from '@/models/SupportRequest';
import { PartnershipOrder } from '@/models/PartnershipOrder';
import type { RegisterInput } from '@/lib/validation/account';

export type RegisterResult =
  | { ok: true; user: { id: string; name: string; email: string } }
  | { ok: false; error: string };

/** Create a customer account, or report that the email is already taken. */
export async function registerUser(input: RegisterInput): Promise<RegisterResult> {
  await connectToDatabase();
  const email = input.email.toLowerCase().trim();

  const existing = await User.findOne({ email }).lean().exec();
  if (existing) return { ok: false, error: 'An account with that email already exists.' };

  const passwordHash = await bcrypt.hash(input.password, 10);
  try {
    const user = await User.create({ name: input.name.trim(), email, passwordHash, role: 'customer' });
    return { ok: true, user: { id: String(user._id), name: user.name, email: user.email } };
  } catch (err: unknown) {
    // unique-index race: someone registered the same email a moment ago
    if (typeof err === 'object' && err && (err as { code?: number }).code === 11000) {
      return { ok: false, error: 'An account with that email already exists.' };
    }
    throw err;
  }
}

/* --------------------------------------------------- account dashboard data */

export type AccountSummary = {
  preOrders: Array<{ reference: string; status: string; units: number; subtotal: number; placedAt: string | null }>;
  designRequests: Array<{ reference: string; status: string; prompt: string; placedAt: string | null }>;
  printQuotes: Array<{ reference: string; status: string; style: string; quantity: number; placedAt: string | null }>;
  supportRequests: Array<{ reference: string; status: string; kind: string; placedAt: string | null }>;
  partnershipOrders: Array<{
    reference: string;
    status: string;
    packageName: string;
    amount: number;
    plan: 'upfront' | 'milestones';
    installmentsPaid: number;
    installmentsTotal: number;
    placedAt: string | null;
  }>;
};

const iso = (d: unknown) => (d instanceof Date ? d.toISOString() : null);

/**
 * Everything tied to a signed-in user: by account id, and (for the flows that
 * capture an email) by the account email too, so pre-orders placed as a guest
 * before signing up still appear.
 */
export async function getAccountSummary(userId: string, email: string): Promise<AccountSummary> {
  await connectToDatabase();
  const byUserOrEmail = { $or: [{ userId }, { 'contact.email': email }] };
  // PartnershipOrder (like Purchase) stores the email at the top level, not under contact.
  const byUserOrTopEmail = { $or: [{ userId }, { email }] };

  const [preOrders, designRequests, printQuotes, supportRequests, partnershipOrders] = await Promise.all([
    PreOrder.find(byUserOrEmail).sort({ createdAt: -1 }).limit(50).lean().exec(),
    DesignRequest.find({ userId }).sort({ createdAt: -1 }).limit(50).lean().exec(),
    PrintQuote.find(byUserOrEmail).sort({ createdAt: -1 }).limit(50).lean().exec(),
    SupportRequest.find(byUserOrEmail).sort({ createdAt: -1 }).limit(50).lean().exec(),
    PartnershipOrder.find(byUserOrTopEmail).sort({ createdAt: -1 }).limit(50).lean().exec(),
  ]);

  return {
    preOrders: preOrders.map((o) => ({
      reference: o.reference,
      status: o.status,
      units: o.pricing?.units ?? 0,
      subtotal: o.pricing?.subtotal ?? 0,
      placedAt: iso((o as { createdAt?: Date }).createdAt),
    })),
    designRequests: designRequests.map((d) => ({
      reference: d.reference,
      status: d.status,
      prompt: d.prompt,
      placedAt: iso((d as { createdAt?: Date }).createdAt),
    })),
    printQuotes: printQuotes.map((q) => ({
      reference: q.reference,
      status: q.status,
      style: q.style,
      quantity: q.quantity,
      placedAt: iso((q as { createdAt?: Date }).createdAt),
    })),
    supportRequests: supportRequests.map((s) => ({
      reference: s.reference,
      status: s.status,
      kind: s.kind,
      placedAt: iso((s as { createdAt?: Date }).createdAt),
    })),
    partnershipOrders: partnershipOrders.map((p) => {
      const installments = p.billing?.installments ?? [];
      return {
        reference: p.reference,
        status: p.status,
        packageName: p.packageName,
        amount: p.payment?.amount ?? 0,
        plan: (p.billing?.plan as 'upfront' | 'milestones') ?? 'upfront',
        installmentsPaid: installments.filter((i) => i.status === 'paid').length,
        installmentsTotal: installments.length,
        placedAt: iso((p as { createdAt?: Date }).createdAt),
      };
    }),
  };
}
