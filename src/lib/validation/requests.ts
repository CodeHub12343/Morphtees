import { z } from 'zod';

/**
 * Validation for the three "request" intakes: an AI design brief, a custom
 * print quote, and a support / design-assistance message. No mongoose here, so
 * the client may import the inferred types freely.
 *
 * None of these promise a price, a date or a generated image. They capture what
 * the customer asked for; a person (or, later, a connected pipeline) follows up.
 */

const str = (max: number) => z.string().trim().min(1).max(max);
const optStr = (max: number) => z.string().trim().max(max).optional().default('');
const email = z.string().trim().email('Enter a valid email address.').max(320);

/* ----------------------------------------------------- AI design brief */

export const designRequestSchema = z.object({
  prompt: z.string().trim().min(3, 'Describe the artwork you want.').max(4000),
  theme: optStr(80),
  lineWeight: optStr(40),
  teeStyle: optStr(160),
  // the concept the customer kept, once they pick one (prototype labels only)
  savedConcept: optStr(80),
});

export type DesignRequestInput = z.infer<typeof designRequestSchema>;

/* ----------------------------------------------------- custom print quote */

export const PRINT_MIN_QUANTITY = 12;

export const printQuoteSchema = z
  .object({
    style: str(200),
    shirtColor: optStr(80),
    placement: optStr(120),
    // per-size counts keyed by the form's size ids (ys, ym, …)
    sizes: z.record(z.string().max(40), z.number().int().nonnegative().max(100000)).default({}),
    instructions: z.string().trim().max(4000).optional().default(''),
    contact: z.object({
      name: str(200),
      org: optStr(200),
      email,
      phone: optStr(60),
    }),
    // metadata only — the binary is not uploaded in this phase
    artwork: z
      .object({
        filename: z.string().trim().max(400),
        size: z.number().nonnegative().max(1024 * 1024 * 1024).optional(),
        type: z.string().trim().max(200).optional(),
      })
      .nullable()
      .optional(),
    rightsConfirmed: z.boolean().optional().default(false),
  })
  .refine(
    (q) => Object.values(q.sizes).reduce((a, b) => a + b, 0) >= PRINT_MIN_QUANTITY,
    { message: `Minimum order for custom printing is ${PRINT_MIN_QUANTITY} pieces.`, path: ['sizes'] },
  );

export type PrintQuoteInput = z.infer<typeof printQuoteSchema>;

/* ----------------------------------------------------- support / assistance */

export const supportRequestSchema = z.object({
  kind: str(160),
  idea: z.string().trim().min(3, 'Tell us a little about the artwork you want.').max(4000),
  timing: optStr(80),
  quantity: optStr(80),
  hints: z.array(z.string().trim().max(80)).max(20).optional().default([]),
  contact: z.object({
    name: str(200),
    email,
  }),
});

export type SupportRequestInput = z.infer<typeof supportRequestSchema>;
