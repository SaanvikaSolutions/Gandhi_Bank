import { LoanChecklist, LoanPage } from '../../../components/common/LoanSections';

export function HomeLoan() {
  const features = ['Up to 90% property financing', 'Flexible repayment tenure', 'Tax benefits under Section 80C', 'Balance transfer facility', 'Top-up loan available', 'No prepayment charges'];

  return (
    <LoanPage path="/loans/home-loan">
      <LoanChecklist eyebrow="Why Choose It" title="Key Features" items={features} />
    </LoanPage>
  );
}
