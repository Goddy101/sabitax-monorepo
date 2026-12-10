const PROFILE_KEY = 'sabitax_merchant_profile_v1';

export interface CachedMerchantProfile {
  businessName: string;
  taxId?: string;
  bankName?: string;
  accountNumber?: string;
  lastInvoiceSeq: number;
}

export function loadMerchantProfile(): CachedMerchantProfile | null {
  if (typeof window === 'undefined') return null;
  const raw = window.localStorage.getItem(PROFILE_KEY);
  return raw ? (JSON.parse(raw) as CachedMerchantProfile) : null;
}

export function saveMerchantProfile(profile: CachedMerchantProfile): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}
