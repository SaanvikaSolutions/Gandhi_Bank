import { LoanChecklist } from '../../components/common/LoanSections';
import { ServicePage } from '../../components/common/ServiceSections';

export function CurrentAccount() {
  const features = ['Unlimited transactions', 'Overdraft facility available', 'Free demand drafts', 'Internet banking', 'Mobile banking', 'Cheque book facility'];

  return (
    <ServicePage
      path="/services/current-account"
      cta={{
        heading: 'Open Your Current Account Today',
        primary: { label: 'Contact Us', to: '/contact' },
        secondary: { label: 'Find a Branch', to: '/branches' },
      }}
    >
      <LoanChecklist eyebrow="Why Choose It" title="Key Features" items={features} />
    </ServicePage>
  );
}
