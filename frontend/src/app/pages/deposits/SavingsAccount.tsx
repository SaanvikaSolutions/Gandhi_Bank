import { LoanChecklist, LoanListCards, LoanStats } from '../../components/common/LoanSections';
import { ServicePage } from '../../components/common/ServiceSections';
import { usePublicInterestRates } from '../../hooks/usePublicInterestRates';
import { DepositApplication } from '../../components/common/DepositApplication';

export function SavingsAccount() {
  const rates = usePublicInterestRates();
  const savingsRate = rates?.savingsRate?.trim();
  const features = [
    'Attractive interest rates on your deposits',
    'Ask your branch about the minimum balance for your account type',
    'Free debit card with ATM access',
    'Internet and mobile banking facilities',
    'Quarterly interest credits',
    'Passbook and statement facilities',
  ];

  const benefits = [
    'Safe and secure savings',
    'Easy access to funds',
    'Competitive interest rates',
    'Nomination facility available',
  ];

  const eligibility = [
    'Individuals (18 years and above)',
    'Minors (through guardian)',
    'Joint accounts (up to 2 holders)',
    'Resident Indians',
  ];

  return (
    <ServicePage
      path="/services/savings-account"
      cta={{
        heading: 'Ready to Open Your Savings Account?',
        description: 'Visit your nearest branch or contact us for assistance',
        primary: { label: 'Send an Enquiry', to: '#product-enquiry' },
        secondary: { label: 'Find a Branch', to: '/branches' },
      }}
    >
      {/* Interest Rate */}
      <LoanStats stats={[{ label: 'Interest Rate', value: savingsRate ? `${savingsRate} p.a.` : rates === undefined ? 'Loading…' : 'Unavailable' }]} note="*Terms and conditions apply" />

      {/* Features */}
      <LoanChecklist
        eyebrow="Why Choose It"
        title="Key Features"
        description="Everything you need in a savings account"
        items={features}
      />

      {/* Benefits, Eligibility & Documents Required */}
      <LoanListCards
        cards={[
          { title: 'Benefits', items: benefits },
          { title: 'Eligibility', items: eligibility },
        ]}
      />
      <DepositApplication product="Savings Account" amountLabel="Opening deposit amount (₹)" />
    </ServicePage>
  );
}
