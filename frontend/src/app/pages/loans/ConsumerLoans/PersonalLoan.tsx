import { LoanChecklist, LoanListCards, LoanPage } from '../../../components/common/LoanSections';

export function PersonalLoan() {
  const features = ['Quick approval within 48 hours', 'Minimal documentation', 'Flexible repayment options', 'No hidden charges', 'Prepayment facility available', 'Doorstep service'];
  const eligibility = ['Age: 21 to 60 years', 'Salaried or Self-employed', 'Minimum monthly income: ₹15,000', 'Resident of India'];
  const documents = ['Identity Proof (Aadhaar/PAN/Passport)', 'Address Proof', 'Income Proof (Last 3 months salary slips)', 'Bank statements (Last 6 months)'];

  return (
    <LoanPage path="/loans/personal-loan">
      <LoanChecklist eyebrow="Why Choose It" title="Key Features" items={features} />
      <LoanListCards
        cards={[
          { title: 'Eligibility Criteria', items: eligibility },
          { title: 'Documents Required', items: documents },
        ]}
      />
    </LoanPage>
  );
}
