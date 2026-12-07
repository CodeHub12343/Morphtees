import { z } from 'zod';

/**
 * Validation for the manufacturing-partner application and the (non-
 * transactional) investor inquiry. No mongoose here, so the client may import
 * the inferred types freely.
 *
 * Neither intake moves money or promises a position. The application captures a
 * company's manufacturing capabilities for Morph Tees to verify; the investor
 * inquiry is a strategic-interest message only — deliberately NOT a securities
 * offering or a payment.
 */

const str = (max: number) => z.string().trim().min(1).max(max);
const optStr = (max: number) => z.string().trim().max(max).optional().default('');
const email = z.string().trim().email('Enter a valid email address.').max(320);

/* ---------------------------------------------- manufacturing application */

export const manufacturingApplicationSchema = z.object({
  companyName: str(200),
  website: optStr(300),
  contactName: str(200),
  email,
  phone: optStr(60),
  country: str(120),
  capabilities: z.array(z.string().trim().max(120)).max(20).optional().default([]),
  monthlyCapacity: optStr(120),
  certifications: optStr(400),
  message: z.string().trim().max(4000).optional().default(''),
  // "I confirm the information above is accurate." Must be true to submit.
  accurate: z.boolean().refine((v) => v === true, {
    message: 'Please confirm the information is accurate.',
  }),
});

export type ManufacturingApplicationInput = z.infer<typeof manufacturingApplicationSchema>;

/* ------------------------------------------------------- investor inquiry */

export const INVESTOR_RANGES = [
  'Under $10,000',
  '$10,000 – $50,000',
  '$50,000 – $250,000',
  '$250,000+',
  'Prefer to discuss',
] as const;

export const investorInquirySchema = z.object({
  name: str(200),
  email,
  organization: optStr(200),
  phone: optStr(60),
  // A rough range for context only — captured, never charged.
  range: optStr(60),
  message: z.string().trim().min(3, 'Tell us a little about your interest.').max(4000),
});

export type InvestorInquiryInput = z.infer<typeof investorInquirySchema>;
