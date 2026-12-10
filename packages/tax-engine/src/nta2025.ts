export interface CompanyTaxProfile {
  annualTurnover: number;
  fixedAssets: number;
  isProfessionalService: boolean;
}

export function isSmallCompanyExempt(profile: CompanyTaxProfile): boolean {
  return (
    !profile.isProfessionalService &&
    profile.annualTurnover <= 100_000_000 &&
    profile.fixedAssets <= 250_000_000
  );
}
