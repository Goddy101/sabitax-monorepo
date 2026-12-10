import { Hono } from 'hono';
import { invoices } from '@sabitax/database';
import { eq } from 'drizzle-orm';
import { createDb, type WorkerEnv } from '../lib/db';
import { escapeHtml, pingTelegram } from '../lib/telegram';

export const leadsRoutes = new Hono<{ Bindings: WorkerEnv }>();

// 1. MarinaStreet Invoice Factoring Ping-Tree
leadsRoutes.post('/finance/:slug', async (c) => {
  try {
    const slug = c.req.param('slug').trim().toLowerCase();
    const body = await c.req.json();
    const contactPhone = String(body.contactPhone || '').trim();

    if (contactPhone.replace(/\D/g, '').length < 10) {
      return c.json({ error: 'Valid phone number required' }, 400);
    }

    const db = createDb(c.env.DB);
    const invoiceRecord = await db.select().from(invoices).where(eq(invoices.id, slug)).get();

    if (!invoiceRecord) {
      return c.json({ error: 'Invoice not found' }, 404);
    }

    const payload = JSON.parse(invoiceRecord.payload as string);
    const total = Number(invoiceRecord.total || 0).toLocaleString('en-NG');
    const url = `https://sabitax.link/i/${slug}`;

    const message = [
      `💸 <b>NEW FACTORING REQUEST (MarinaStreet)</b>`,
      `<b>Amount:</b> ₦${total}`,
      `<b>Merchant:</b> ${escapeHtml(String(payload.businessName || 'Unknown'))}`,
      `<b>Corporate Buyer:</b> ${escapeHtml(String(invoiceRecord.clientName || 'Unknown'))}`,
      `<b>Contact Phone:</b> ${escapeHtml(contactPhone)}`,
      `<b>Invoice:</b> ${url}`,
    ].join('\n');

    c.executionCtx.waitUntil(pingTelegram(c.env, message));
    return c.json({ success: true, message: 'Underwriting ping dispatched' });
  } catch {
    return c.json({ error: 'Factoring request failed' }, 500);
  }
});