import { Link } from 'react-router-dom';
import { formatRateDate } from '../../../services/interestRateService';
import { FixedDepositRateTable } from '../../components/common/FixedDepositRateTable';
import { DepositApplication } from '../../components/common/DepositApplication';
import { usePublicInterestRates } from '../../hooks/usePublicInterestRates';
import { LoanChecklist } from '../../components/common/LoanSections';
import { ServicePage } from '../../components/common/ServiceSections';
import { SectionHeading } from '../../components/common/PageHero';

export function FixedDeposit() {
  const rates = usePublicInterestRates();
  const features = ['Minimum deposit: ₹10,000', 'Loan facility against FD', 'Premature withdrawal allowed', 'Auto-renewal option', 'Nomination facility', 'Senior citizen benefits'];

  return (
    <ServicePage
      path="/services/fixed-deposits"
      cta={{
        heading: 'Start Investing in Fixed Deposits Today',
        primary: { label: 'Send an Enquiry', to: '#product-enquiry' },
        secondary: { label: 'Find a Branch', to: '/branches' },
      }}
    >
      {/* Interest Rates */}
      <section className="pt-16 md:pt-28">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <SectionHeading
            align="center"
            eyebrow="Returns"
            title="Interest Rates"
            description="Choose the tenure that suits you best"
            className="mb-10 md:mb-14"
          />

          {rates === undefined ? (
            <p role="status" className="text-slate-700">Loading fixed deposit rates…</p>
          ) : (
            <FixedDepositRateTable rates={rates?.depositRates ?? []} lastUpdated={formatRateDate(rates?.lastUpdated)} />
          )}
          <Link to="/deposits/interest-rates" className="mt-5 inline-block font-semibold text-brand-navy underline">View the full rate chart and published rate sheets</Link>
        </div>
      </section>

      <LoanChecklist eyebrow="Why Choose It" title="Key Features" items={features} />
      <DepositApplication product="Fixed Deposit" amountLabel="Deposit amount (₹)" />
    </ServicePage>
  );
}
