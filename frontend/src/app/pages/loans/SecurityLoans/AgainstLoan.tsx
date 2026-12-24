import { motion } from 'motion/react';
import { Check } from 'lucide-react';
import { LoanPage } from '../../../components/common/LoanSections';
import { SectionHeading, serif } from '../../../components/common/PageHero';

export function AgainstLoan() {
  const benefits = [
    {
      title: 'Attractive Interest Rate',
      description: 'Interest on the loan is charged at only 2% above the applicable deposit interest rate.',
    },
    {
      title: 'Up to 85% Loan',
      description: 'Loans can be availed up to 85% of the face value of the Fixed Deposit or Cash Certificate.',
    },
    {
      title: 'Automatic Adjustment',
      description: 'Loan principal and interest are automatically adjusted against the maturity proceeds of the deposit.',
    },
  ];

  const details = [
    {
      title: 'Loan Eligibility',
      text: 'The Bank offers loans against Fixed Deposits and Cash Certificates. Customers can avail loans up to 85% of the face value of the deposit. While sanctioning loans against Cash Certificates, the accrued interest from the date of deposit is also considered.',
    },
    {
      title: 'Rate of Interest',
      text: 'Interest on the loan shall be charged at 2% above the applicable deposit interest rate.',
    },
    {
      title: 'Repayment & Settlement',
      text: "Upon maturity of the deposit, the outstanding loan amount together with accrued interest will be adjusted against the maturity proceeds. Any remaining surplus amount will be credited to the depositor's Savings Account.",
    },
    {
      title: 'If No Savings Account Exists',
      text: "In case the depositor does not maintain a Savings Account with the Bank, the surplus amount will be kept under suspense and paid through a Banker's Cheque.",
    },
  ];

  return (
    <LoanPage
      path="/loans/against-deposits-loan"
      terms={{ annualRate: 'Deposit rate + 2 percentage points', maximumAmount: 'Up to 85% of deposit face value', tenure: 'Until deposit maturity' }}
      eligibility={['Holders of eligible Fixed Deposits or Cash Certificates with the bank.']}
      documents={['Photo identification and proof of address', 'Fixed Deposit receipt or Cash Certificate details']}
      alternativeRepayment="The outstanding amount is adjusted at deposit maturity, so there is no standard monthly EMI for this product."
    >
      {/* Benefits */}
      <section className="py-14 md:py-24">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-8">
            {benefits.map((benefit, index) => (
              <motion.div
                key={benefit.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="group relative bg-white rounded-sm border border-brand-navy/10 p-7 md:p-9 overflow-hidden transition-all duration-300 hover:border-brand-gold/50 hover:shadow-[0_30px_60px_-34px_rgba(10,35,66,0.55)]"
              >
                <span className="absolute left-0 top-0 h-[2px] w-0 bg-brand-gold transition-all duration-500 group-hover:w-full" />
                <div className="w-12 h-12 rounded-full border border-brand-gold/60 flex items-center justify-center mb-6 transition-colors duration-300 group-hover:bg-brand-navy group-hover:border-brand-navy">
                  <Check strokeWidth={1.8} className="w-5 h-5 text-brand-gold-dark transition-colors duration-300 group-hover:text-brand-gold" />
                </div>
                <h3 className={`${serif} text-xl md:text-2xl font-medium text-brand-navy mb-3`}>{benefit.title}</h3>
                <p className="text-slate-600 leading-relaxed">{benefit.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Loan Details */}
      <section className="pb-14 md:pb-24">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <SectionHeading eyebrow="The Fine Print" title="Loan Details" className="lg:col-span-4 lg:sticky lg:top-28" />

            <div className="lg:col-span-8 bg-white rounded-sm border border-brand-navy/10 divide-y divide-brand-navy/10 px-5 md:px-9">
              {details.map((detail, index) => (
                <motion.div
                  key={detail.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="py-6 md:py-7"
                >
                  <h4 className={`${serif} flex items-baseline gap-4 md:gap-5 text-xl md:text-2xl font-medium text-brand-navy mb-2.5`}>
                    <span className="flex-shrink-0 w-7 md:w-9 text-lg md:text-xl text-brand-gold tabular-nums">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    {detail.title}
                  </h4>
                  <p className="text-slate-600 leading-relaxed pl-11 md:pl-14 max-w-prose">{detail.text}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </LoanPage>
  );
}
