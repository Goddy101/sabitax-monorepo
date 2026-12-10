import { drizzle } from 'drizzle-orm/d1';
import { eq, sql } from 'drizzle-orm';
import * as schema from '@sabitax/database';

export interface WorkerEnv {
  DB: D1Database;
  STATS_SECRET?: string;
  ALLOWED_ORIGINS?: string;
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_CHAT_ID?: string;
}

export type AppDatabase = ReturnType<typeof createDb>;

export function createDb(d1: D1Database) {
  return drizzle(d1, { schema });
}

/**
 * Generates an unambiguous lowercase alphanumeric slug (excludes 0/o and 1/l/i).
 */
export function generateShortSlug(length = 7): string {
  const alphabet = '23456789abcdefghjkmnpqrstuvwxyz';
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
}

function normalizeBusinessName(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ');
}

/**
 * Finds an existing merchant by TIN or case-insensitive business name so repeat
 * invoices group cleanly under one merchant record and backfill newly added TINs.
 */
export async function findOrCreateMerchant(
  db: AppDatabase,
  input: { businessName: string; taxId?: string }
): Promise<string> {
  const normalizedName = normalizeBusinessName(input.businessName);
  const lowerName = normalizedName.toLowerCase();
  const normalizedTin = input.taxId?.trim().toUpperCase() || null;

  if (normalizedTin) {
    const byTin = await db
      .select({ id: schema.merchants.id })
      .from(schema.merchants)
      .where(eq(schema.merchants.taxId, normalizedTin))
      .get();

    if (byTin) return byTin.id;
  }

  const byName = await db
    .select({
      id: schema.merchants.id,
      taxId: schema.merchants.taxId,
    })
    .from(schema.merchants)
    .where(sql`lower(trim(${schema.merchants.businessName})) = ${lowerName}`)
    .get();

  if (byName) {
    if (normalizedTin && !byName.taxId) {
      await db
        .update(schema.merchants)
        .set({ taxId: normalizedTin })
        .where(eq(schema.merchants.id, byName.id));
    }
    return byName.id;
  }

  const merchantId = `merch_${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`;

  await db
    .insert(schema.merchants)
    .values({
      id: merchantId,
      businessName: normalizedName,
      taxId: normalizedTin,
    })
    .onConflictDoNothing();

  const created = await db
    .select({ id: schema.merchants.id })
    .from(schema.merchants)
    .where(sql`lower(trim(${schema.merchants.businessName})) = ${lowerName}`)
    .get();

  return created?.id ?? merchantId;
}