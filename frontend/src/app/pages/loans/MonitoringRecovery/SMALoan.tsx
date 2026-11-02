import { motion } from 'motion/react';
import { AlertTriangle } from 'lucide-react';
import { LoanPage } from '../../../components/common/LoanSections';
import { SectionHeading, serif } from '../../../components/common/PageHero';

export function SMALoan() {
  const futures = [
    { category: "SMA-0", period: "Payment overdue for 1–30 days" },
    { category: "SMA-1", period: "Payment overdue for 31–60 days" },
    { category: "SMA-2", period: "Payment overdue for 61–90 days" },
    { category: "NPA", period: "Payment overdue for 90+ days" }
  ];

  return (
    <LoanPage path="/loans/sma-npa-loan" cta={false}>
      {/* Important Notice */}
      <section className="pt-14 md:pt-24 pb-12 md:pb-16">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="flex gap-4 md:gap-6 border-l-2 border-[#C9A24B] bg-[#C9A24B]/10 px-6 py-7 md:px-10 md:py-9 rounded-r-sm">
            <AlertTriangle strokeWidth={1.4} className="w-7 h-7 text-[#A07C2C] flex-shrink-0 mt-0.5" />
            <div>
              <p className={`${serif} text-2xl md:text-3xl font-medium text-[#0A2342] mb-3`}>
                Important Notice
              </p>
              <p className="text-slate-700 text-base md:text-lg leading-relaxed">
                Failure to repay the principal, interest, or any other dues on time may result in the loan account being classified as Special Mention Account (SMA) or Non-Performing Asset (NPA) as per RBI regulations. Such classifications may affect the borrower's creditworthiness and future borrowing eligibility.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Classification stages: each stage fills more of its bar than the last */}
      <section className="pb-16 md:pb-24">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <SectionHeading eyebrow="The Stages" title="How Accounts Are Classified" className="mb-10 md:mb-14" />

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {futures.map((feature, index) => {
              const isFinal = index === futures.length - 1;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className={`relative rounded-sm border p-6 md:p-8 ${
                    isFinal ? 'bg-[#0A2342] border-[#0A2342] text-white' : 'bg-white border-[#0A2342]/10'
                  }`}
                >
                  <p className={`text-[10px] md:text-[11px] font-semibold uppercase tracking-[0.2em] mb-4 ${isFinal ? 'text-[#E2C582]' : 'text-[#A07C2C]'}`}>
                    Stage {String(index + 1).padStart(2, '0')}
                  </p>
                  <div className={`${serif} text-3xl md:text-4xl font-medium mb-4 ${isFinal ? 'text-[#C9A24B]' : 'text-[#0A2342]'}`}>
                    {feature.category}
                  </div>
                  <div className={`h-1 w-full rounded-full mb-5 ${isFinal ? 'bg-white/15' : 'bg-[#0A2342]/10'}`}>
                    <div className="h-full rounded-full bg-[#C9A24B]" style={{ width: `${((index + 1) / futures.length) * 100}%` }} />
                  </div>
                  <span className={`block text-sm md:text-base leading-relaxed ${isFinal ? 'text-slate-200' : 'text-slate-600'}`}>
                    {feature.period}
                  </span>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>
    </LoanPage>
  );
}
