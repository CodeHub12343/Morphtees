import type {
  DesignRequestInput,
  PrintQuoteInput,
  SupportRequestInput,
} from '@/lib/validation/requests';

/**
 * Client glue for the three request intakes. Each resolves to a discriminated
 * result instead of throwing, so a screen can show an inline message.
 */

export type SubmitResult =
  | { ok: true; reference: string; status: string }
  | { ok: false; error: string };

async function post(url: string, body: unknown): Promise<SubmitResult> {
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { ok: false, error: (data as { error?: string }).error ?? 'Something went wrong.' };
    }
    return { ok: true, reference: data.reference, status: data.status };
  } catch {
    return { ok: false, error: 'Network error. Please check your connection and try again.' };
  }
}

export const submitDesignRequest = (input: DesignRequestInput) =>
  post('/api/design-requests', input);

export const submitPrintQuote = (input: PrintQuoteInput) => post('/api/print-quotes', input);

export const submitSupportRequest = (input: SupportRequestInput) =>
  post('/api/support-requests', input);
