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
});

export type DesignSubmissionInput = z.infer<typeof designSubmissionSchema>;
