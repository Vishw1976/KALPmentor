import { z } from 'zod';

const rfqItemSchema = z.object({
  name: z.string().min(1, 'Item name is required'),
  specification: z.string().optional().default(''),
  quantity: z.number().min(1, 'Quantity must be at least 1'),
  unit: z.string().min(1, 'Unit is required'),
});

export const createRFQSchema = z.object({
  body: z.object({
    title: z.string().min(3, 'Title must be at least 3 characters'),
    description: z.string().optional(),
    items: z.array(rfqItemSchema).min(1, 'At least one line item is required'),
    attachments: z.array(z.string()).optional(),
    deadline: z.string().refine((val) => !isNaN(Date.parse(val)), {
      message: 'Invalid deadline date format',
    }),
    invitedVendorRefs: z.array(z.string()).optional().default([]),
  }),
});

export const updateRFQSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'RFQ ID is required'),
  }),
  body: z.object({
    title: z.string().min(3).optional(),
    description: z.string().optional(),
    items: z.array(rfqItemSchema).min(1).optional(),
    attachments: z.array(z.string()).optional(),
    deadline: z
      .string()
      .refine((val) => !isNaN(Date.parse(val)), {
        message: 'Invalid deadline date format',
      })
      .optional(),
    invitedVendorRefs: z.array(z.string()).optional(),
  }),
});

export const publishRFQSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'RFQ ID is required'),
  }),
  body: z.object({
    invitedVendorRefs: z.array(z.string()).optional(),
  }),
});
