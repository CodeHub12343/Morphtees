import { connectToDatabase } from '@/lib/db';
import { generateReference, isDuplicateKeyError } from '@/lib/reference';
import { DesignRequest } from '@/models/DesignRequest';
import { PrintQuote } from '@/models/PrintQuote';
import { SupportRequest } from '@/models/SupportRequest';
import type {
  DesignRequestInput,
  PrintQuoteInput,
  SupportRequestInput,
} from '@/lib/validation/requests';

export type CreatedRequest = { reference: string; status: string };

/** Run `create` with a freshly generated reference, retrying on collision. */
async function withReference(
  prefix: string,
  create: (reference: string) => Promise<{ reference: string; status: string }>,
): Promise<CreatedRequest> {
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

export function createDesignRequest(
  input: DesignRequestInput,
  userId?: string | null,
): Promise<CreatedRequest> {
  return withReference('AI', async (reference) => {
    const doc = await DesignRequest.create({ reference, kind: 'ai', userId: userId ?? null, ...input });
    return { reference: doc.reference, status: doc.status };
  });
}

export function createPrintQuote(
  input: PrintQuoteInput,
  userId?: string | null,
): Promise<CreatedRequest> {
  const quantity = Object.values(input.sizes).reduce((a, b) => a + b, 0);
  return withReference('PQ', async (reference) => {
    const doc = await PrintQuote.create({
      reference,
      userId: userId ?? null,
      style: input.style,
      shirtColor: input.shirtColor,
      placement: input.placement,
      sizes: input.sizes,
      quantity,
      instructions: input.instructions,
      artwork: input.artwork
        ? { ...input.artwork, provided: true }
        : { provided: false },
      contact: input.contact,
      rightsConfirmed: input.rightsConfirmed,
    });
    return { reference: doc.reference, status: doc.status };
  });
}

export function createSupportRequest(
  input: SupportRequestInput,
  userId?: string | null,
): Promise<CreatedRequest> {
  return withReference('SR', async (reference) => {
    const doc = await SupportRequest.create({ reference, userId: userId ?? null, ...input });
    return { reference: doc.reference, status: doc.status };
  });
}
