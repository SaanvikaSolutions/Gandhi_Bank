import { LoanChecklist } from '../../components/common/LoanSections';
import { ServicePage } from '../../components/common/ServiceSections';

export function DebitCards() {
  const features = ['RuPay/Visa/Mastercard options', 'Worldwide acceptance', 'EMV chip security', 'ATM withdrawals', 'Online shopping', 'POS transactions', 'Contactless payments', 'Insurance coverage'];

  return (
    <ServicePage path="/services/debit-cards">
      <LoanChecklist eyebrow="Why Choose It" title="Key Features" items={features} />
    </ServicePage>
  );
}
