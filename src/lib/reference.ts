import { randomBytes } from 'node:crypto';

/**
 * A readable, collision-resistant reference with a domain prefix, e.g.
 * "PQ-7F3K9Q" for a print quote. Excludes easily confused characters.
 */
export function generateReference(prefix: string): string {
  const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no 0/O/1/I
  const bytes = randomBytes(6);
  let out = '';
  for (let i = 0; i < 6; i += 1) out += alphabet[bytes[i] % alphabet.length];
  return `${prefix}-${out}`;
}

/** True when a Mongo write failed on a duplicate unique key. */
export function isDuplicateKeyError(err: unknown): boolean {
  return typeof err === 'object' && err !== null && (err as { code?: number }).code === 11000;
}
