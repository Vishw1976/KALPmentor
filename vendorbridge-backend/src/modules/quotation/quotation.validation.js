import { z } from 'zod';

const quoteItemSchema = z.object({
  itemName: z.string().min(1, 'Item name is required'),
  unitPrice: z.number().min(0, 'Unit price must be 0 or more'),
  quantity: z.number().min(1, 'Quantity must be at least 1'),
});

export const submitQuotationSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'RFQ ID is required'),
  }),
  body: z.object({
    items: z.array(quoteItemSchema).min(1, 'At least one line item is required'),
    deliveryTimelineDays: z.number().min(1, 'Delivery timeline is required in days'),
    notes: z.string().optional().default(''),
    attachments: z.array(z.string()).optional().default([]),
  }),
});

export const reviseQuotationSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'Quotation ID is required'),
  }),
  body: z.object({
    items: z.array(quoteItemSchema).min(1).optional(),
    deliveryTimelineDays: z.number().min(1).optional(),
    notes: z.string().optional(),
    attachments: z.array(z.string()).optional(),
  }),
});

export const shortlistQuotationSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'Quotation ID is required'),
  }),
  body: z.object({
    approverRef: z.string().optional(), // Specific manager ID if specified
    justification: z.string().optional().default('Selected as best fit quotation'),
  }),
});
