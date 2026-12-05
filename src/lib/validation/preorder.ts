import { z } from 'zod';

/**
 * Shape of a pre-order as it arrives from the cart. No mongoose here, so both
 * the API route and the client may import these types without pulling the
 * database driver into the browser bundle.
 *
 * Money fields are proposed-retail unit prices, never a charged total. The
 * server recomputes every total from quantities so a tampered client subtotal
 * can never be stored, and nothing is charged regardless: a pre-order is an
 * intake that MorphTees confirms by email.
 */

const str = (max: number) => z.string().trim().min(1).max(max);

export const preOrderLineSchema = z.object({
  slug: str(120),
  name: str(200),
  style: str(200),
  size: str(80),
  extras: z.string().trim().max(200).default(''),
  unit: z.number().nonnegative().max(100000),
  addon: z.number().nonnegative().max(100000).default(0),
  quantity: z.number().int().positive().max(999),
});

export const preOrderInputSchema = z.object({
  lines: z.array(preOrderLineSchema).min(1, 'Your cart is empty.').max(100),
  contact: z.object({
    firstName: str(120),
    lastName: str(120),
    email: z.string().trim().email('Enter a valid email address.').max(320),
    phone: z.string().trim().max(60).optional().default(''),
  }),
  shipping: z
    .object({
      address: z.string().trim().max(300).optional().default(''),
      city: z.string().trim().max(160).optional().default(''),
      postalCode: z.string().trim().max(40).optional().default(''),
      country: z.string().trim().max(120).optional().default(''),
    })
    .optional()
    .default({}),
  // the checkout acknowledgement checkbox — must be ticked
  acknowledged: z.literal(true, {
    errorMap: () => ({ message: 'Please confirm you understand the pre-order terms.' }),
  }),
});

export type PreOrderLineInput = z.infer<typeof preOrderLineSchema>;
export type PreOrderInput = z.infer<typeof preOrderInputSchema>;
