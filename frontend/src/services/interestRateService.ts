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
export const getInterestRates = () => {
  return api.get("/interest-rates");
};

// PUT
export const updateInterestRates = (data: Partial<InterestRatesData>) => {
  return api.put("/interest-rates", data);
};
