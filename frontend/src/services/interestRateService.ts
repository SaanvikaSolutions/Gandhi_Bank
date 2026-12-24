import api from "../api/api";

export interface DepositRate {
  _id?: string;
  period: string;
  general: string;
  senior: string;
  highlight?: boolean;
}

export interface LoanRate {
  _id?: string;
  type: string;
  rate: string;
  fee: string;
}

export interface InterestRatesData {
  _id?: string;
  savingsRate: string;
  savingsDescription: string;
  depositRates: DepositRate[];
  loanRates: LoanRate[];
  terms: string[];
  lastUpdated: string;
}

// GET
export const getInterestRates = (signal?: AbortSignal) => {
  return api.get<{ success: boolean; data: InterestRatesData | null; isSample?: boolean }>("/interest-rates", { signal });
};

export function getFeaturedDepositRate(rates: DepositRate[] = []) {
  const published = rates.filter(rate => rate.period.trim() && (rate.general.trim() || rate.senior.trim()));
  const oneYear = /^(?:exactly\s+)?(?:1\s*(?:years?|yrs?)|12\s*(?:months?|mos?)|365\s*days?)\b/i;
  return published.find(rate => oneYear.test(rate.period.trim()))
    ?? published.find(rate => rate.highlight)
    ?? published[0];
}

// PUT
export const updateInterestRates = (data: Partial<InterestRatesData>) => {
  return api.put("/interest-rates", data);
};

/** Shows an ISO date from the API as "15 May 2026"; any other text is returned unchanged. */
export function formatRateDate(value?: string | null) {
  if (!value) return '';
  if (!/^\d{4}-\d{2}-\d{2}/.test(value)) return value;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });
}
