import { LoanChecklist, LoanPage } from '../../../components/common/LoanSections';

export function EducationLoan() {
  const features = ['Covers tuition & living expenses', 'Study in India or abroad', 'Moratorium period available', 'Competitive interest rates', 'Tax benefits available', 'Simple documentation'];

  return (
    <LoanPage path="/loans/education-loan">
      <LoanChecklist eyebrow="Why Choose It" title="Key Features" items={features} />
    </LoanPage>
  );
}
