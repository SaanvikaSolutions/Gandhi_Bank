import { LoanChecklist, LoanPage } from '../../../components/common/LoanSections';

export function VehicleLoan() {
  const features = ['New & used vehicles', 'Up to 90% financing', 'Competitive rates', 'Quick approval', 'Flexible tenure', 'Low processing fees'];

  return (
    <LoanPage path="/loans/vehicle-loan">
      <LoanChecklist eyebrow="Why Choose It" title="Key Features" items={features} />
    </LoanPage>
  );
}
