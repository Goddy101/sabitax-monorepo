import { Hono } from 'hono';
import { count, desc, eq, sum } from 'drizzle-orm';
import { invoices, merchants, waitlistLeads } from '@sabitax/database';
import { createDb, type WorkerEnv } from '../lib/db';

export const statsRoutes = new Hono<{ Bindings: WorkerEnv }>();

/**
 * Constant-time string comparison to prevent timing side-channels on admin keys.
 */
function timingSafeEqualString(a: string, b: string): boolean {
  const encoder = new TextEncoder();
  const aBytes = encoder.encode(a);
  const bBytes = encoder.encode(b);
  const maxLen = Math.max(aBytes.length, bBytes.length);

  let diff = aBytes.length ^ bBytes.length;
  for (let i = 0; i < maxLen; i++) {
    diff |= (aBytes[i] ?? 0) ^ (bBytes[i] ?? 0);
  }
  return diff === 0;
}

function roundNaira(value: unknown): number {
  return Number((Number(value ?? 0)).toFixed(2));
}

/**
 * GET /stats
 * Protected founder dashboard returning active SME counts, billed NGN volume,
 * human buyer link views, and actionable waitlist leads.
 */
statsRoutes.get('/', async (c) => {
  c.header('Cache-Control', 'no-store');

  // Fail closed if STATS_SECRET is not configured so PII is never exposed publicly
  const expectedSecret = c.env.STATS_SECRET?.trim();
  if (!expectedSecret) {
    return c.json(
      { error: 'Stats endpoint is locked: configure STATS_SECRET in environment secrets.' },
      503
    );
  }

  const authHeader = c.req.header('authorization') || '';
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const providedSecret = (c.req.header('x-admin-key') || bearerToken).trim();

  if (!providedSecret || !timingSafeEqualString(providedSecret, expectedSecret)) {
    return c.json({ error: 'Unauthorized' }, 401);
  }

  const db = createDb(c.env.DB);

  try {
    const [merchantAgg, invoiceAgg, leadsByFeature, recentLeads] = await Promise.all([
      db.select({ totalMerchants: count() }).from(merchants).get(),
      db
        .select({
          totalInvoices: count(),
          totalBilledNgn: sum(invoices.total),
          totalVatNgn: sum(invoices.vatAmount),
          totalBuyerViews: sum(invoices.viewCount),
        })
        .from(invoices)
        .get(),
      db
        .select({
          featureRequested: waitlistLeads.featureRequested,
          leadCount: count(),
        })
        .from(waitlistLeads)
        .groupBy(waitlistLeads.featureRequested),
      db
        .select({
          id: waitlistLeads.id,
          featureRequested: waitlistLeads.featureRequested,
          contactPhone: waitlistLeads.contactPhone,
          createdAt: waitlistLeads.createdAt,
          businessName: merchants.businessName,
        })
        .from(waitlistLeads)
        .leftJoin(merchants, eq(waitlistLeads.merchantId, merchants.id))
        .orderBy(desc(waitlistLeads.createdAt))
        .limit(15),
    ]);

    return c.json({
      timestamp: new Date().toISOString(),
      metrics: {
        activeMerchants: Number(merchantAgg?.totalMerchants ?? 0),
        totalInvoices: Number(invoiceAgg?.totalInvoices ?? 0),
        totalBilledNgn: roundNaira(invoiceAgg?.totalBilledNgn),
        totalVatNgn: roundNaira(invoiceAgg?.totalVatNgn),
        totalBuyerViews: Number(invoiceAgg?.totalBuyerViews ?? 0),
      },
      waitlistDemand: leadsByFeature.map((row) => ({
        feature: row.featureRequested,
        count: Number(row.leadCount),
      })),
      recentLeads: recentLeads.map((lead) => ({
        id: lead.id,
        featureRequested: lead.featureRequested,
        businessName: lead.businessName || 'Unregistered SME',
        contactPhone: lead.contactPhone,
        whatsappUrl: `https://wa.me/${lead.contactPhone}`,
        createdAt: lead.createdAt,
      })),
    });
  } catch (err) {
    console.error('Failed to query /stats from D1:', err);
    return c.json({ error: 'Unable to load dashboard metrics right now.' }, 500);
  }
});