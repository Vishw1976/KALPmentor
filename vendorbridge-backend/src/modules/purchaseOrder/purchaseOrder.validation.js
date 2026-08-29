import { z } from 'zod';

export const updatePOStatusSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'Purchase Order ID is required'),
  }),
  body: z.object({
    status: z.enum(['issued', 'acknowledged', 'completed', 'cancelled']),
  }),
});
