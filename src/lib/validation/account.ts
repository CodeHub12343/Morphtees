import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(1, 'Enter your name.').max(120),
  email: z.string().trim().email('Enter a valid email address.').max(320),
  password: z.string().min(8, 'Use at least 8 characters.').max(200),
});

export type RegisterInput = z.infer<typeof registerSchema>;
