import { LoanChecklist, LoanPage } from '../../../components/common/LoanSections';

export function HomeLoan() {
  const features = ['Up to 90% property financing', 'Flexible repayment tenure', 'Tax benefits under Section 80C', 'Balance transfer facility', 'Top-up loan available', 'No prepayment charges'];

  return (
    <LoanPage
      path="/loans/home-loan"
      eligibility={['For eligible applicants seeking financing for a home. Ask the branch about property and income requirements.']}
      documents={['Photo identification and proof of address', 'Proof of income', 'Property title or purchase documents, if available']}
    >
      <LoanChecklist eyebrow="Why Choose It" title="Key Features" items={features} />
    </LoanPage>
  );
}
