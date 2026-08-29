import { z } from 'zod';

export const approvalDecisionSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'Approval ID is required'),
  }),
  body: z
    .object({
      decision: z.enum(['approved', 'rejected']),
      remarks: z.string().optional(),
    })
    .refine(
      (data) => {
        if (data.decision === 'rejected' && (!data.remarks || data.remarks.trim().length === 0)) {
          return false;
        }
        return true;
      },
      {
        message: 'Remarks are mandatory when rejecting an approval request',
        path: ['remarks'],
      }
    ),
});
