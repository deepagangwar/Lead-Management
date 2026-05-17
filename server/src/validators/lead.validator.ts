import { z } from 'zod';

const leadStatusEnum = z.enum(['New', 'Contacted', 'Qualified', 'Lost']);
const leadSourceEnum = z.enum(['Website', 'Instagram', 'Referral']);

export const createLeadSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  status: leadStatusEnum.optional().default('New'),
  source: leadSourceEnum,
});

export const updateLeadSchema = z.object({
  name: z.string().min(2).optional(),
  email: z.string().email().optional(),
  status: leadStatusEnum.optional(),
  source: leadSourceEnum.optional(),
});

export const leadQuerySchema = z.object({
  status: leadStatusEnum.optional(),
  source: leadSourceEnum.optional(),
  search: z.string().optional(),
  sort: z.enum(['latest', 'oldest']).optional().default('latest'),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(10),
});

export const leadIdSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid lead ID'),
});

export type LeadQueryInput = z.infer<typeof leadQuerySchema>;
export type LeadIdParams = z.infer<typeof leadIdSchema>;
