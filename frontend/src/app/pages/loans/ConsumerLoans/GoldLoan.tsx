import { LoanBulletList, LoanDetailLayout, LoanDetailList, LoanPage } from '../../../components/common/LoanSections';
import { goldLoanTerms } from '../../../data/goldLoanTerms';

const path = '/loans/gold-loan';

// Terms as published by the bank
const features = [
  { label: 'Eligibility', text: 'Borrowers who can offer gold ornaments wholly belonging to them as security.' },
  { label: 'Security', text: 'Gold ornaments.' },
  { label: 'Quantum of the loan', text: `Up to ${goldLoanTerms.maxAmount}, depending on the quantity and purity of the gold.` },
  { label: 'Rate of Interest', text: `${goldLoanTerms.annualRate} effective ${goldLoanTerms.effectiveDate}, as decided by the Board of Directors.` },
  { label: 'Quantum of Advance', text: 'Rs.8,000/- per gram w.e.f. 24-03-2026.' },
  { label: 'Loan to Value', text: `${goldLoanTerms.loanToValue} of the appraiser’s value, subject to the loan limit.` },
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
    <LoanPage
      path={path}
      terms={{ tenure: '1 year' }}
      eligibility={['Borrowers who own the gold ornaments offered as security.']}
      documents={['Photo identification and proof of address', 'Bring the gold ornaments for appraisal as directed by the branch']}
    >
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
