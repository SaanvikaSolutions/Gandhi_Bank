// Fallback rates shown when the interest-rates API is unavailable.
// The Home page and the Interest Rates page both read from here so they never disagree.
export const defaultInterestRates = {
  lastUpdated: 'May 15, 2026',
  savingsRate: '3.00%',
  savingsDescription: 'Daily balance basis, credited quarterly',
  depositRates: [
    { period: '7 days to 45 days', general: '3.50%', senior: '4.00%', highlight: false },
    { period: '46 days to 179 days', general: '4.50%', senior: '5.00%', highlight: false },
    { period: '180 days to 210 days', general: '5.25%', senior: '5.75%', highlight: false },
    { period: '211 days to less than 1 year', general: '6.00%', senior: '6.50%', highlight: false },
    { period: '1 year to 2 years', general: '7.10%', senior: '7.60%', highlight: true },
    { period: 'Above 2 years to 3 years', general: '7.00%', senior: '7.50%', highlight: false },
    { period: 'Above 3 years to 5 years', general: '6.75%', senior: '7.25%', highlight: false },
    { period: '5 years to 10 years', general: '6.50%', senior: '7.00%', highlight: false },
  ],
  loanRates: [
    { type: 'Home Loan', rate: '8.40% onwards', fee: '0.50% of loan amt' },
    { type: 'Personal Loan', rate: '10.50% - 15.00%', fee: 'Up to 2%' },
    { type: 'Vehicle Loan', rate: '8.75% onwards', fee: 'Flat ₹1,500' },
    { type: 'Education Loan', rate: '9.20% onwards', fee: 'Nil' },
    { type: 'Gold Loan', rate: '9.00% onwards', fee: 'Flat ₹500' },
    { type: 'Business Loan', rate: '12.00% onwards', fee: '2% of loan amt' },
  ],
  terms: [
    'Interest rates are subject to change without prior notice.',
    'Premature withdrawal of Fixed Deposits will attract a penalty as per bank policy.',
    'TDS will be applicable as per Income Tax rules.',
    'Senior citizen rates are applicable only to domestic residents above the age of 60.',
  ],
};

/** Shows an ISO date from the API as "15 May 2026"; any other text is returned unchanged. */
export function formatRateDate(value?: string | null) {
  if (!value) return '';
  if (!/^\d{4}-\d{2}-\d{2}/.test(value)) return value;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
}
