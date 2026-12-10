import { Hono } from 'hono';
import { and, eq } from 'drizzle-orm';
import { createWaitlistSchema } from '@sabitax/schema';
import { merchants, waitlistLeads } from '@sabitax/database';
import { createDb, findOrCreateMerchant, type WorkerEnv } from '../lib/db';
import { escapeHtml, pingTelegram } from '../lib/telegram';

export const waitlistRoutes = new Hono<{ Bindings: WorkerEnv }>();

/**
 * POST /api/waitlist
 * Captures and deduplicates high-intent compliance leads (CAC/TIN setup, NRS stamps,
 * accountant matching, invoice factoring, and Pro features) in Cloudflare D1 and pings Telegram.
 */
waitlistRoutes.post('/', async (c) => {
  let rawBody: unknown;
  try {
    rawBody = await c.req.json();
  } catch {
    return c.json({ error: 'Invalid JSON request body' }, 400);
  }

  const parsed = createWaitlistSchema.safeParse(rawBody);
  if (!parsed.success) {
    return c.json({ error: 'Validation failed', details: parsed.error.flatten() }, 400);
  }

  const data = parsed.data;
  const db = createDb(c.env.DB);

  try {
    // 1. Resolve a verified merchantId (prevents D1 foreign-key constraint failures)
    let resolvedMerchantId: string | null = null;

    if (data.merchantId) {
      const existingMerchant = await db
        .select({ id: merchants.id })
        .from(merchants)
        .where(eq(merchants.id, data.merchantId))
        .get();

      if (existingMerchant) {
        resolvedMerchantId = existingMerchant.id;
      }
    }

    if (!resolvedMerchantId && data.businessName) {
      resolvedMerchantId = await findOrCreateMerchant(db, {
        businessName: data.businessName,
      });
    }

    // 2. Deduplicate repeat submissions for the same normalized WhatsApp number & feature
    const existingLead = await db
      .select({
        id: waitlistLeads.id,
        merchantId: waitlistLeads.merchantId,
      })
      .from(waitlistLeads)
      .where(
        and(
          eq(waitlistLeads.contactPhone, data.contactPhone),
          eq(waitlistLeads.featureRequested, data.featureRequested)
        )
      )
      .get();

    if (existingLead) {
      if (resolvedMerchantId && !existingLead.merchantId) {
        await db
          .update(waitlistLeads)
          .set({ merchantId: resolvedMerchantId })
          .where(eq(waitlistLeads.id, existingLead.id));
      }

      return c.json(
        {
          id: existingLead.id,
          featureRequested: data.featureRequested,
          status: 'already_recorded',
        },
        200
      );
    }

    // 3. Insert fresh compliance lead
    const leadId = `lead_${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`;

    await db.insert(waitlistLeads).values({
      id: leadId,
      merchantId: resolvedMerchantId,
      featureRequested: data.featureRequested,
      contactPhone: data.contactPhone,
    });

    // 4. Dispatch Telegram Notification
    const labels: Record<string, string> = {
      CAC_TIN_SETUP: '🚨 <b>NEW CAC/TIN LEAD</b>',
      TAX_CONSULTANT_MATCH: '📊 <b>NEW TAX CONSULTING LEAD</b>',
      SABITAX_PRO_AUTOMATION: '🤖 <b>SABITAX PRO WAITLIST</b>',
      NRS_EINVOICE_STAMP: '🧾 <b>NRS E-INVOICE LEAD</b>',
      NRS_EINVOICE_STAMP_WAITLIST: '🧾 <b>NRS E-INVOICE WAITLIST</b>',
      INVOICE_FACTORING: '💸 <b>INVOICE FACTORING LEAD</b>',
      PAYSTACK_LINK: '💳 <b>PAYSTACK LINK LEAD</b>',
    };

    const header = labels[data.featureRequested] || '🔔 <b>NEW PLATFORM LEAD</b>';
    const bizLine = data.businessName ? `\n<b>Business:</b> ${escapeHtml(data.businessName)}` : '';
    const message = `${header}\n<b>Phone:</b> ${escapeHtml(data.contactPhone)}${bizLine}`;

    c.executionCtx.waitUntil(pingTelegram(c.env, message));

    return c.json(
      {
        id: leadId,
        featureRequested: data.featureRequested,
        status: 'recorded',
      },
      201
    );
  } catch (err) {
    console.error('Failed to persist waitlist lead in D1:', err);
    return c.json({ error: 'Unable to record your request right now. Please try again.' }, 500);
  }
});