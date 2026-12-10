import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

export const merchants = sqliteTable('merchants', {
  id: text('id').primaryKey(),
  businessName: text('business_name').notNull(),
  taxId: text('tax_id'),
  cacNumber: text('cac_number'),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
});

export const invoices = sqliteTable('invoices', {
  id: text('id').primaryKey(),
  merchantId: text('merchant_id').references(() => merchants.id),
  invoiceNumber: text('invoice_number').notNull(),
  clientName: text('client_name').notNull(),
  subtotal: real('subtotal').notNull(),
  vatAmount: real('vat_amount').notNull(),
  total: real('total').notNull(),
  taxMode: text('tax_mode').notNull(),
  viewCount: integer('view_count').default(0),
  payload: text('payload').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
});

export const waitlistLeads = sqliteTable('waitlist_leads', {
  id: text('id').primaryKey(),
  merchantId: text('merchant_id').references(() => merchants.id),
  featureRequested: text('feature_requested').notNull(),
  contactPhone: text('contact_phone').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
});
