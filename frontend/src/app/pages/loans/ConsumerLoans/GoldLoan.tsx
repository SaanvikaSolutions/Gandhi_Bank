import { LoanBulletList, LoanDetailLayout, LoanDetailList, LoanPage } from '../../../components/common/LoanSections';

const path = '/loans/gold-loan';

// Terms as published by the bank
const features = [
  { label: 'Eligibility', text: 'Borrowers who can offer gold ornaments wholly belonging to them as security.' },
  { label: 'Security', text: 'Gold ornaments.' },
  { label: 'Quantum of the loan', text: 'Up to Rs.50,00,000/-, depending on the quantity and purity of the gold.' },
  { label: 'Rate of Interest', text: '10.00% per annum (0.83 paise) w.e.f. 01-01-2026, as decided by the Board of Directors.' },
  { label: 'Quantum of Advance', text: 'Rs.8,000/- per gram w.e.f. 24-03-2026.' },
  { label: 'Loan to Value', text: '75% of the appraiser’s value is sanctioned as loan, subject to the loan limit.' },
  { label: 'Period of Repayment', text: 'One year. The borrower can also repay on a monthly basis.' },
];

const facilities = [
  { label: 'Interest Frequency', text: 'Interest is calculated on a monthly basis.' },
  { label: 'Appraisal', text: 'Ornaments are valued by the appraiser appointed by the Bank, based on their purity.' },
  { label: 'Valuation', text: 'The value is arrived at after deducting stones and other precious metals lodged in the ornaments. The per gram value is fixed by the Board of Directors based on the market value of gold from time to time.' },
];

const terms = [
  'If the loan is not repaid within one year, the ornaments will be put to public auction as decided by the Board of Management.',
  'After deducting the dues on the loan, any surplus in the sale proceeds is kept in the borrower’s suspense account and refunded on application.',
  'In case of a deficit, the Bank is empowered to recover the amount by other means, including attaching the borrower’s immovable properties.',
];

export function GoldLoan() {
  return (
    <LoanPage path={path}>
      <LoanDetailLayout
        path={path}
        applyNote="Visit your nearest branch with your gold ornaments, or write to us and our team will guide you."
      >
        <LoanDetailList title="Features & Benefits" rows={features} />
        <LoanDetailList title="Our Facilities" rows={facilities} />
        <LoanBulletList title="Terms of Repayment" items={terms} />
      </LoanDetailLayout>
    </LoanPage>
  );
}
