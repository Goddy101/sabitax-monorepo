export function calculateWht(
  amount: number,
  baseRate: number,
  hasValidTin: boolean
): { rateApplied: number; whtAmount: number; doubled: boolean } {
  const doubled = !hasValidTin;
  const rateApplied = doubled ? baseRate * 2 : baseRate;
  return {
    rateApplied,
    whtAmount: Number((amount * rateApplied).toFixed(2)),
    doubled,
  };
}
