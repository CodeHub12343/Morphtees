/**
 * Client-safe admin constants and types. No database or mongoose imports here,
 * so client components can import `STATUS_OPTIONS` (a runtime value) without
 * pulling the server-only `@/lib/admin` module — and mongoose — into the
 * browser bundle.
 */

export type SubmissionResource =
  | 'preorders'
  | 'design-requests'
  | 'print-quotes'
  | 'support-requests'
  | 'purchases'
  | 'partnerships'
  | 'creator-applications'
  | 'creator-designs'
  | 'creator-orders'
  | 'payout-requests'
  | 'manufacturing-applications'
  | 'investor-inquiries';

/** Allowed status values per resource, mirroring each model's enum. */
export const STATUS_OPTIONS: Record<SubmissionResource, readonly string[]> = {
  preorders: ['pending_confirmation', 'confirmed', 'cancelled'],
  'design-requests': ['pending', 'in_progress', 'delivered', 'cancelled'],
  'print-quotes': ['received', 'quoted', 'approved', 'cancelled'],
  'support-requests': ['new', 'replied', 'closed'],
  purchases: ['pending_payment', 'paid', 'cancelled'],
  partnerships: ['pending_payment', 'active', 'paid', 'cancelled'],
  'creator-applications': ['pending', 'approved', 'rejected', 'suspended'],
  'creator-designs': ['pending', 'approved', 'rejected'],
  'creator-orders': ['pending_payment', 'paid', 'cancelled'],
  'payout-requests': ['requested', 'approved', 'paid', 'rejected'],
  'manufacturing-applications': ['submitted', 'under_review', 'approved', 'rejected', 'withdrawn'],
  'investor-inquiries': ['new', 'reviewing', 'contacted', 'closed'],
};

export type AdminData = {
  counts: Record<SubmissionResource | 'products', number>;
  preOrders: Array<{ reference: string; status: string; paid: boolean; name: string; email: string; units: number; subtotal: number; placedAt: string | null }>;
  designRequests: Array<{ reference: string; status: string; prompt: string; theme: string; placedAt: string | null }>;
  printQuotes: Array<{ reference: string; status: string; style: string; quantity: number; email: string; placedAt: string | null }>;
  supportRequests: Array<{ reference: string; status: string; kind: string; name: string; email: string; placedAt: string | null }>;
  purchases: Array<{ reference: string; status: string; planName: string; kind: string; amount: number; email: string; placedAt: string | null }>;
  partnershipOrders: Array<{ reference: string; status: string; packageName: string; tier: string; amount: number; founding: boolean; email: string; placedAt: string | null }>;
  creatorApplications: Array<{ reference: string; status: string; handle: string; displayName: string; email: string; placedAt: string | null }>;
  creatorDesigns: Array<{ reference: string; status: string; title: string; theme: string; creatorHandle: string; placedAt: string | null }>;
  creatorOrders: Array<{ reference: string; status: string; designTitle: string; creatorHandle: string; amount: number; commission: number; placedAt: string | null }>;
  payouts: Array<{ reference: string; status: string; creatorHandle: string; amount: number; email: string; placedAt: string | null }>;
  manufacturingApplications: Array<{ reference: string; status: string; companyName: string; country: string; email: string; placedAt: string | null }>;
  investorInquiries: Array<{ reference: string; status: string; name: string; organization: string; range: string; email: string; placedAt: string | null }>;
};

export type AdminProduct = {
  slug: string;
  name: string;
  theme: string;
  price: string;
  availability: string;
  featured: boolean;
};
