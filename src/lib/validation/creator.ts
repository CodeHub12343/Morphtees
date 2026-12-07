import { z } from 'zod';

/**
 * Validation for the creator intakes: a creator application and a design
 * submission. No mongoose here, so client components may import the inferred
 * types freely.
 */

const str = (max: number) => z.string().trim().min(1).max(max);
const optStr = (max: number) => z.string().trim().max(max).optional().default('');
const hex = z
  .string()
  .trim()
  .regex(/^#([0-9a-fA-F]{6})$/, 'Use a 6-digit hex colour like #7C3AED.');

/* --------------------------------------------------- creator application */

export const creatorApplicationSchema = z.object({
  handle: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, 'Handle must be at least 3 characters.')
    .max(32)
    .regex(
      /^[a-z0-9][a-z0-9-]*[a-z0-9]$/,
      'Use lowercase letters, numbers and hyphens (no spaces).',
    ),
  displayName: str(80),
  bio: z.string().trim().max(600).optional().default(''),
  links: z
    .object({
      website: optStr(300),
      instagram: optStr(120),
      x: optStr(120),
      tiktok: optStr(120),
    })
    .optional()
    .default({ website: '', instagram: '', x: '', tiktok: '' }),
  /** Optional handle of the creator who referred this applicant. */
  referredBy: z
    .string()
    .trim()
    .toLowerCase()
    .max(32)
    .optional()
    .default(''),
});

export type CreatorApplicationInput = z.infer<typeof creatorApplicationSchema>;

/* --------------------------------------------------- design submission */

export const DESIGN_THEMES = [
  'Fantasy',
  'Robots',
  'Space',
  'Cars',
  'Dinosaurs',
  'Western',
  'Pirates',
  'Ocean',
  'Rescue',
  'Wildlife',
] as const;

export const designSubmissionSchema = z.object({
  title: str(80),
  themeKey: z.enum(DESIGN_THEMES),
  blurb: str(240),
  detail: z.string().trim().max(1200).optional().default(''),
  badge: z.enum(['Solar Kit', 'Classic', 'Premium']).default('Solar Kit'),
  price: z
    .string()
    .trim()
    .regex(/^\$?\d+(\.\d{1,2})?$/, 'Price must look like $69.99.')
    .default('$69.99'),
  lineArt: z.enum(['rocket', 'simple', 'free']).default('rocket'),
  c1: hex,
  c2: hex,
  /** Optional collaborator handle; if set, they share the commission. */
  collaboratorHandle: z
    .string()
    .trim()
    .toLowerCase()
    .max(32)
    .optional()
    .default(''),
  /** The collaborator's share of commission, percent (0–50). */
  collaboratorSplit: z.coerce.number().int().min(0).max(50).optional().default(0),
});

export type DesignSubmissionInput = z.infer<typeof designSubmissionSchema>;

/* --------------------------------------------------- studio draft */

/**
 * A Creator Studio draft. Every field is optional with a safe default, so a
 * work-in-progress can always be saved. The strict rules (required title, hex
 * colours, valid price) are enforced by `designSubmissionSchema` at submit time.
 */
export const designDraftSchema = z.object({
  title: z.string().trim().max(80).optional().default(''),
  themeKey: z.enum(DESIGN_THEMES).optional().default('Space'),
  blurb: z.string().trim().max(240).optional().default(''),
  detail: z.string().trim().max(1200).optional().default(''),
  badge: z.enum(['Solar Kit', 'Classic', 'Premium']).optional().default('Solar Kit'),
  price: z.string().trim().max(16).optional().default('$69.99'),
  lineArt: z.enum(['rocket', 'simple', 'free']).optional().default('rocket'),
  c1: z.string().trim().max(7).optional().default('#7C3AED'),
  c2: z.string().trim().max(7).optional().default('#FF2D95'),
  collaboratorHandle: z.string().trim().toLowerCase().max(32).optional().default(''),
  collaboratorSplit: z.coerce.number().int().min(0).max(50).optional().default(0),
});

export type DesignDraftInput = z.infer<typeof designDraftSchema>;
