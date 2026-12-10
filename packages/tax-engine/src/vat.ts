export type VatMode = 'EXEMPT_SMALL_BIZ' | 'VAT_7_5' | 'ZERO_RATED';

export function calculateVat(subtotal: number, mode: VatMode): number {
  if (mode === 'VAT_7_5') {
    return Number((subtotal * 0.075).toFixed(2));
  }
  return 0;
}
