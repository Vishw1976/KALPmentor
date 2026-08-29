import { z } from 'zod';

const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

export const updateVendorProfileSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'Vendor ID is required'),
  }),
  body: z.object({
    companyName: z.string().min(2).optional(),
    category: z.array(z.string()).optional(),
    gstNumber: z
      .string()
      .regex(gstRegex, 'Invalid GST number format (e.g. 27AAAAA0000A1Z5)')
      .optional(),
    contactPerson: z.string().optional(),
    phone: z.string().optional(),
    email: z.string().email().optional(),
    address: z.string().optional(),
    documents: z.array(z.string()).optional(),
  }),
});

export const updateVendorStatusSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'Vendor ID is required'),
  }),
  body: z.object({
    status: z.enum(['pending', 'approved', 'suspended']),
  }),
});
