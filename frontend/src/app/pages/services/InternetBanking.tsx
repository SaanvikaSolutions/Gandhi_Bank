import { LoanChecklist } from '../../components/common/LoanSections';
import { ServicePage } from '../../components/common/ServiceSections';

export function InternetBanking() {
  const features = ['Account balance inquiry', 'Fund transfer (NEFT/RTGS/IMPS)', 'Bill payments', 'Statement download', 'Fixed deposit booking', 'Loan account management', 'Cheque book request', 'Profile management'];

  return (
    <ServicePage
      path="/services/internet-banking"
      cta={{
        heading: 'Bank with Confidence',
        description: 'Our internet banking platform uses 256-bit SSL encryption and two-factor authentication to keep your transactions secure.',
        primary: { label: 'Register Now', to: '/contact' },
      }}
    >
      <LoanChecklist eyebrow="What You Can Do" title="Features" items={features} />
    </ServicePage>
  );
}
