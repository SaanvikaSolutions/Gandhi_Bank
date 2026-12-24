import { motion } from 'motion/react';
import { LoanChecklist } from '../../components/common/LoanSections';
import { ServicePage } from '../../components/common/ServiceSections';
import { SectionHeading, serif } from '../../components/common/PageHero';

export function FixedDeposit() {
  const tenures = [
    { period: '6 Months', rate: '5.50%' },
    { period: '1 Year', rate: '6.00%' },
    { period: '2 Years', rate: '6.50%' },
    { period: '3 Years', rate: '6.75%' },
    { period: '5 Years', rate: '7.00%' },
  ];

  const features = ['Minimum deposit: ₹10,000', 'Loan facility against FD', 'Premature withdrawal allowed', 'Auto-renewal option', 'Nomination facility', 'Senior citizen benefits'];

  return (
    <ServicePage
      path="/services/fixed-deposits"
      cta={{
        heading: 'Start Investing in Fixed Deposits Today',
        primary: { label: 'Visit Our Branch', to: '/branches' },
        secondary: { label: 'Contact Us', to: '/contact' },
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

          <div className="relative bg-white rounded-sm border border-brand-navy/10 overflow-hidden shadow-[0_30px_70px_-45px_rgba(10,35,66,0.45)]">
            <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-brand-gold via-brand-gold-pale to-brand-gold" />
            <div className="grid grid-cols-2 md:grid-cols-5 md:divide-x divide-brand-navy/10">
              {tenures.map((tenure, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.08 }}
                  className="px-4 py-7 md:py-10 text-center border-b border-brand-navy/10 md:border-b-0 last:col-span-2 md:last:col-span-1 last:border-b-0"
                >
                  <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-gold-dark mb-3">{tenure.period}</h3>
                  <p className={`${serif} text-3xl md:text-4xl font-medium text-brand-navy tabular-nums`}>{tenure.rate}</p>
                  <p className="mt-2 text-sm text-slate-500">per annum</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <LoanChecklist eyebrow="Why Choose It" title="Key Features" items={features} />
    </ServicePage>
  );
}
