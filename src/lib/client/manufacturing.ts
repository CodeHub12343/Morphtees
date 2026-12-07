import type {
  ManufacturingApplicationInput,
  InvestorInquiryInput,
} from '@/lib/validation/manufacturing';

/**
 * Client glue for the manufacturing portal intakes. Each resolves to a
 * discriminated result instead of throwing, so a screen can show an inline
 * message (including the 409 "applications closed" case).
 */

export type SubmitResult =
  | { ok: true; reference: string; status: string }
  | { ok: false; error: string; closed?: boolean };

async function post(url: string, body: unknown): Promise<SubmitResult> {
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        ok: false,
        error: (data as { error?: string }).error ?? 'Something went wrong.',
        closed: res.status === 409,
      };
    }
    return { ok: true, reference: data.reference, status: data.status };
  } catch {
    return { ok: false, error: 'Network error. Please check your connection and try again.' };
  }
}

export const submitManufacturingApplication = (input: ManufacturingApplicationInput) =>
  post('/api/manufacturing/apply', input);

export const submitInvestorInquiry = (input: InvestorInquiryInput) =>
  post('/api/investors', input);

/* ------------------------------------------------ agreement → checkout */

export type AgreementResult =
  | { ok: true; partnerRef: string }
  | { ok: false; error: string; reason?: string };

/** Accept the agreement and reserve the single checkout. */
export async function acceptAgreement(
  applicationRef: string,
  acceptedName: string,
): Promise<AgreementResult> {
  try {
    const res = await fetch('/api/manufacturing/agreement', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ applicationRef, acceptedName }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { ok: false, error: (data as { error?: string }).error ?? 'Something went wrong.', reason: (data as { reason?: string }).reason };
    }
    return { ok: true, partnerRef: (data as { partnerRef: string }).partnerRef };
  } catch {
    return { ok: false, error: 'Network error. Please check your connection and try again.' };
  }
}

/** Start Stripe Checkout for the retainer and redirect to Stripe. */
export async function startRetainerCheckout(
  partnerRef: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const res = await fetch('/api/manufacturing/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ partnerRef }),
    });
    const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
    if (!res.ok || !data.url) {
      return { ok: false, error: data.error ?? 'Could not start checkout.' };
    }
    window.location.assign(data.url);
    return { ok: true };
  } catch {
    return { ok: false, error: 'Network error. Please check your connection and try again.' };
  }
}
