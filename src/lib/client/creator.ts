import type { CreatorApplicationInput, DesignSubmissionInput } from '@/lib/validation/creator';

/**
 * Client glue for the creator intakes. Each resolves to a discriminated result
 * instead of throwing, so a screen can show an inline message.
 */

export type CreatorResult =
  | { ok: true; reference: string; handle?: string }
  | { ok: false; error: string };

async function post(url: string, body: unknown): Promise<CreatorResult> {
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
    return { ok: true, reference: data.reference, handle: data.handle };
  } catch {
    return { ok: false, error: 'Network error. Please check your connection and try again.' };
  }
}

export const applyAsCreator = (input: CreatorApplicationInput) =>
  post('/api/creator/apply', input);

export const submitDesign = (input: DesignSubmissionInput) =>
  post('/api/creator/designs', input);
