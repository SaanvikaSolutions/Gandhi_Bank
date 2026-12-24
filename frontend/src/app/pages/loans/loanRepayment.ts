export function calculateMonthlyRepayment(principal: number, annualRate: number, months: number) {
  if (!Number.isFinite(principal) || principal <= 0 || !Number.isFinite(annualRate) || annualRate < 0 ||
      !Number.isSafeInteger(months) || months <= 0) return null;

  const monthlyRate = annualRate / 1200;
  const monthly = monthlyRate === 0 ? principal / months
    : principal * (monthlyRate / -Math.expm1(-months * Math.log1p(monthlyRate)));
  const total = monthly * months;
  if (!Number.isFinite(total)) return null;
  return { monthly, total, interest: Math.max(0, total - principal) };
}

export function singleAnnualRate(value?: string) {
  return value?.trim().match(/^(\d+(?:\.\d+)?)\s*%\s*(?:p\.?\s*a\.?|per annum)?$/i)?.[1] ?? '';
}
