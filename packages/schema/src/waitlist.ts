import { z } from 'zod';

const optionalCleanString = (maxLen: number) =>
  z
    .string()
    .trim()
    .max(maxLen)
    .optional()
    .transform((val) => (val && val.length > 0 ? val : undefined));

/**
 * Normalizes Nigerian and international WhatsApp numbers into clean digits
 * ready for https://wa.me/<digits> (e.g. "0803 123 4567" -> "2348031234567").
 */
function normalizeWhatsAppDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('0')) {
    return `234${digits.slice(1)}`;
  }
  if (digits.length === 10 && /^[789][01]\d{8}$/.test(digits)) {
    return `234${digits}`;
  }
  return digits;
}

export const waitlistFeatureSchema = z.enum([
  'CAC_TIN_SETUP',
  'NRS_EINVOICE_STAMP',
  'TAX_CONSULTANT_MATCH',
  'INVOICE_FACTORING',
  'PAYSTACK_LINK',
  'SABITAX_PRO_AUTOMATION',
  'NRS_EINVOICE_STAMP_WAITLIST',
]);

export const createWaitlistSchema = z.object({
  featureRequested: waitlistFeatureSchema,
  contactPhone: z
    .string()
    .trim()
    .min(10, 'Enter a valid WhatsApp phone number')
    .max(25, 'Phone number is too long')
    .transform(normalizeWhatsAppDigits)
    .refine((digits) => /^\d{10,15}$/.test(digits) && !/^(\d)\1+$/.test(digits), {
      message: 'Enter a valid Nigerian or international WhatsApp number',
    }),
  businessName: optionalCleanString(140),
  merchantId: optionalCleanString(64),
  invoiceSlug: optionalCleanString(20),
  notes: optionalCleanString(300),
});

export type WaitlistFeature = z.infer<typeof waitlistFeatureSchema>;
export type CreateWaitlistInput = z.infer<typeof createWaitlistSchema>;