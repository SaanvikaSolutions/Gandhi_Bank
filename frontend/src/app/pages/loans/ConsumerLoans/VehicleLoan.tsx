import { LoanChecklist, LoanPage } from '../../../components/common/LoanSections';

export function VehicleLoan() {
  const features = ['New & used vehicles', 'Up to 90% financing', 'Competitive rates', 'Quick approval', 'Flexible tenure', 'Low processing fees'];

  return (
    <LoanPage
      path="/loans/vehicle-loan"
      eligibility={['For eligible applicants seeking financing for a new or used vehicle. Confirm borrower and vehicle requirements with the branch.']}
      documents={['Photo identification and proof of address', 'Proof of income', 'Dealer quotation or vehicle particulars']}
    >
      <LoanChecklist eyebrow="Why Choose It" title="Key Features" items={features} />
    </LoanPage>
  );
}
