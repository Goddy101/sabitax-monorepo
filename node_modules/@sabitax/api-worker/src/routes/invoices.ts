import { Hono } from 'hono';
import { eq, sql } from 'drizzle-orm';
import { createInvoiceSchema, type LineItemInput } from '@sabitax/schema';
import { calculateVat, type VatMode } from '@sabitax/tax-engine';
import { invoices, merchants } from '@sabitax/database';
import { createDb, findOrCreateMerchant, generateShortSlug, type WorkerEnv } from '../lib/db';

// export interface StoredInvoicePayload {
//   businessName: string;
//   taxId?: string;
//   businessPhone?: string;
//   bankName?: string;
//   accountNumber?: string;
//   accountName?: string;
//   dueDate?: string;
//   items: LineItemInput[];
// }


// 1. Add to StoredInvoicePayload interface
export interface StoredInvoicePayload {
  businessName: string;
  logoDataUrl?: string;
  taxId?: string;
  businessPhone?: string;
  bankName?: string;
  accountNumber?: string;
  accountName?: string;
  dueDate?: string;
  items: LineItemInput[];
}

const SLUG_REGEX = /^[a-z0-9]{5,20}$/;
const PREVIEW_BOT_REGEX =
  /bot|crawler|spider|whatsapp|facebookexternalhit|twitterbot|slackbot|telegrambot|discordbot|linkedinbot|preview/i;

export const invoiceRoutes = new Hono<{ Bindings: WorkerEnv }>();

/**
 * POST /api/invoices
 * Validates payload, computes kobo-exact NTA 2025 VAT totals, links merchant, and persists to D1.
 */
invoiceRoutes.post('/', async (c) => {
  let rawBody: unknown;
  try {
    rawBody = await c.req.json();
  } catch {
    return c.json({ error: 'Invalid JSON request body' }, 400);
  }

  const parsed = createInvoiceSchema.safeParse(rawBody);
  if (!parsed.success) {
    return c.json({ error: 'Validation failed', details: parsed.error.flatten() }, 400);
  }

  const data = parsed.data;
  const db = createDb(c.env.DB);

  const subtotal = Number(
    data.items
      .reduce((sum, item) => sum + Number((item.qty * item.unitPrice).toFixed(2)), 0)
      .toFixed(2)
  );
  const vatAmount = calculateVat(subtotal, data.taxMode);
  const total = Number((subtotal + vatAmount).toFixed(2));

  try {
    const merchantId = await findOrCreateMerchant(db, {
      businessName: data.businessName,
      taxId: data.taxId,
    });

    // const payloadSnapshot: StoredInvoicePayload = {
    //   businessName: data.businessName,
    //   taxId: data.taxId,
    //   businessPhone: data.businessPhone,
    //   bankName: data.bankName,
    //   accountNumber: data.accountNumber,
    //   accountName: data.accountName || data.businessName,
    //   dueDate: data.dueDate,
    //   items: data.items,
    // };



    // 2. Inside POST / payloadSnapshot:
const payloadSnapshot: StoredInvoicePayload = {
  businessName: data.businessName,
  logoDataUrl: data.logoDataUrl,
  taxId: data.taxId,
  businessPhone: data.businessPhone,
  bankName: data.bankName,
  accountNumber: data.accountNumber,
  accountName: data.accountName || data.businessName,
  dueDate: data.dueDate,
  items: data.items,
};

    const serializedPayload = JSON.stringify(payloadSnapshot);
    let insertedSlug = '';

    for (let attempt = 0; attempt < 4; attempt++) {
      const candidateSlug = generateShortSlug(7);
      try {
        await db.insert(invoices).values({
          id: candidateSlug,
          merchantId,
          invoiceNumber: data.invoiceNumber,
          clientName: data.clientName,
          subtotal,
          vatAmount,
          total,
          taxMode: data.taxMode,
          viewCount: 0,
          payload: serializedPayload,
        });
        insertedSlug = candidateSlug;
        break;
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        const isUniqueConstraint = /unique|primary key|constraint/i.test(message);
        if (!isUniqueConstraint || attempt === 3) {
          throw err;
        }
      }
    }

    return c.json(
      {
        slug: insertedSlug,
        merchantId,
        invoiceNumber: data.invoiceNumber,
        subtotal,
        vatAmount,
        total,
        taxMode: data.taxMode,
      },
      201
    );
  } catch (err) {
    console.error('Failed to persist invoice in D1:', err);
    return c.json({ error: 'Unable to save invoice right now. Please try again.' }, 500);
  }
});

/**
 * GET /api/invoices/:slug
 * Fetches a hosted invoice snapshot for buyers and increments viewCount asynchronously
 * for human visitors (ignoring link-preview scrapers).
 */
invoiceRoutes.get('/:slug', async (c) => {
  const slug = c.req.param('slug').trim().toLowerCase();
  if (!SLUG_REGEX.test(slug)) {
    return c.json({ error: 'Invalid invoice slug' }, 400);
  }

  const db = createDb(c.env.DB);

  try {
    const row = await db
      .select({
        id: invoices.id,
        merchantId: invoices.merchantId,
        invoiceNumber: invoices.invoiceNumber,
        clientName: invoices.clientName,
        subtotal: invoices.subtotal,
        vatAmount: invoices.vatAmount,
        total: invoices.total,
        taxMode: invoices.taxMode,
        viewCount: invoices.viewCount,
        payload: invoices.payload,
        createdAt: invoices.createdAt,
        merchantBusinessName: merchants.businessName,
        merchantTaxId: merchants.taxId,
      })
      .from(invoices)
      .leftJoin(merchants, eq(invoices.merchantId, merchants.id))
      .where(eq(invoices.id, slug))
      .get();

    if (!row) {
      return c.json({ error: 'Invoice not found' }, 404);
    }

    const userAgent = c.req.header('user-agent') || '';
    const isPreviewBot = PREVIEW_BOT_REGEX.test(userAgent);
    const currentViews = row.viewCount ?? 0;

    if (!isPreviewBot) {
      const updateViews = db
        .update(invoices)
        .set({ viewCount: sql`coalesce(${invoices.viewCount}, 0) + 1` })
        .where(eq(invoices.id, slug))
        .catch((err) => console.error('Failed to increment invoice viewCount:', err));

      try {
        c.executionCtx.waitUntil(updateViews);
      } catch {
        await updateViews;
      }
    }

    let parsedPayload: StoredInvoicePayload;
    try {
      parsedPayload = JSON.parse(row.payload) as StoredInvoicePayload;
    } catch {
      parsedPayload = {
        businessName: row.merchantBusinessName || 'Merchant',
        taxId: row.merchantTaxId || undefined,
        items: [],
      };
    }

    c.header('Cache-Control', 'no-store');

    return c.json({
      slug: row.id,
      invoiceNumber: row.invoiceNumber,
      clientName: row.clientName,
      subtotal: row.subtotal,
      vatAmount: row.vatAmount,
      total: row.total,
      taxMode: row.taxMode as VatMode,
      viewCount: isPreviewBot ? currentViews : currentViews + 1,
      createdAt: row.createdAt,
      businessName: parsedPayload.businessName || row.merchantBusinessName || 'Merchant',
      logoDataUrl: parsedPayload.logoDataUrl || null,
      taxId: parsedPayload.taxId || row.merchantTaxId || null,
      businessPhone: parsedPayload.businessPhone || null,
      bankName: parsedPayload.bankName || null,
      accountNumber: parsedPayload.accountNumber || null,
      accountName: parsedPayload.accountName || parsedPayload.businessName || null,
      dueDate: parsedPayload.dueDate || null,
      items: parsedPayload.items || [],
    });
  } catch (err) {
    console.error('Failed to fetch hosted invoice:', err);
    return c.json({ error: 'Unable to load invoice right now.' }, 500);
  }
});