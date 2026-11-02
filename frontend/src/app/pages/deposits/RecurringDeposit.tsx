import { LoanChecklist } from '../../components/common/LoanSections';
import { ServicePage } from '../../components/common/ServiceSections';

export function RecurringDeposit() {
  const features = ['Minimum ₹500 per month', 'Flexible tenure (6 months to 10 years)', 'Attractive interest rates', 'Loan facility available', 'Auto-debit option', 'Maturity amount calculation'];

  return (
    <ServicePage path="/services/recurring-deposits">
      <LoanChecklist eyebrow="Why Choose It" title="Key Features" items={features} />
    </ServicePage>
  );
}
