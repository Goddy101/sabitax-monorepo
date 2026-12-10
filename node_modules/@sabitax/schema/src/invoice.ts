import { z } from 'zod';

const optionalCleanString = (maxLen: number) =>
  z
    .string()
    .trim()
    .max(maxLen)
    .optional()
    .transform((val) => (val && val.length > 0 ? val : undefined));

export const lineItemSchema = z.object({
  description: z.string().trim().min(1, 'Item description is required').max(200),
  qty: z
    .number()
    .finite('Quantity must be a valid number')
    .positive('Quantity must be greater than 0')
    .max(1_000_000, 'Quantity cannot exceed 1,000,000'),
  unitPrice: z
    .number()
    .finite('Unit price must be a valid number')
    .nonnegative('Unit price cannot be negative')
    .max(100_000_000_000, 'Unit price exceeds maximum allowed value'),
});

export const taxModeSchema = z.enum(['EXEMPT_SMALL_BIZ', 'VAT_7_5', 'ZERO_RATED']);

export const createInvoiceSchema = z.object({
  businessName: z.string().trim().min(1, 'Business name is required').max(140),
  logoDataUrl: z
    .string()
    .max(24_000, 'Logo image must be under 24KB after compression')
    .regex(
      /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/,
      'Logo must be a valid PNG, JPEG, or WebP image'
    )
    .optional(),
  taxId: optionalCleanString(20).refine(
    (val) => !val || /^[A-Za-z0-9-]{8,20}$/.test(val),
    { message: 'NRS Tax ID (TIN) must be 8 to 20 alphanumeric characters' }
  ),
  businessPhone: optionalCleanString(25),
  bankName: optionalCleanString(80),
  accountNumber: optionalCleanString(15).refine(
    (val) => !val || /^\d{10}$/.test(val),
    { message: 'Nigerian bank account number (NUBAN) must be exactly 10 digits' }
  ),
  accountName: optionalCleanString(140),
  clientName: z.string().trim().min(1, 'Client name is required').max(140),
  invoiceNumber: z.string().trim().min(1, 'Invoice number is required').max(50),
  dueDate: optionalCleanString(20).refine(
    (val) => !val || /^\d{4}-\d{2}-\d{2}$/.test(val),
    { message: 'Due date must be formatted as YYYY-MM-DD' }
  ),
  taxMode: taxModeSchema.default('EXEMPT_SMALL_BIZ'),
  items: z
    .array(lineItemSchema)
    .min(1, 'At least one line item is required')
    .max(50, 'Maximum 50 line items per invoice')
    .refine(
      (items) => items.reduce((sum, item) => sum + item.qty * item.unitPrice, 0) > 0,
      { message: 'Total invoice amount must be greater than ₦0' }
    ),
});

export type LineItemInput = z.infer<typeof lineItemSchema>;
export type CreateInvoiceInput = z.infer<typeof createInvoiceSchema>;