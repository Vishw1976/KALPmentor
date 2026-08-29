import { z } from 'zod';

export const updateRoleSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'User ID is required'),
  }),
  body: z.object({
    role: z.enum(['admin', 'procurement_officer', 'manager', 'vendor']).optional(),
    isActive: z.boolean().optional(),
  }),
});
