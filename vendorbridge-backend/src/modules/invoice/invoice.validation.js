import { z } from 'zod';

export const createInvoiceSchema = z.object({
  body: z.object({
    poRef: z.string().min(1, 'Purchase Order ID is required'),
    taxRate: z.number().min(0).max(100).optional().default(18),
  }),
});

export const updateInvoiceStatusSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'Invoice ID is required'),
  }),
  body: z.object({
    status: z.enum(['generated', 'sent', 'paid']),
  }),
});
