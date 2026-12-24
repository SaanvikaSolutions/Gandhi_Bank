import { LoanChecklist, LoanPage } from '../../../components/common/LoanSections';

export function EducationLoan() {
  const features = ['Finance for higher studies such as professional and postgraduate courses', 'Provide the institution’s estimate for tuition, accommodation and study materials', 'Confirm the applicable interest and repayment schedule with the branch'];

  return (
    <LoanPage
      path="/loans/education-loan"
      terms={{ annualRate: '13.00% p.a.', tenure: 'Set by the bank for the course' }}
      eligibility={['For eligible borrowers seeking education financing. Ask about the course, security, and co-applicant requirements.']}
      documents={['Photo identification and proof of address', 'Admission letter and course fee schedule, if available', 'Property and income documents requested by the bank']}
    >
      <LoanChecklist eyebrow="Why Choose It" title="Key Features" items={features} />
    </LoanPage>
  );
}
