import { Info } from 'lucide-react';
import { LoanBulletList, LoanChecklist, LoanPage } from '../../../components/common/LoanSections';
import { SectionHeading, serif } from '../../../components/common/PageHero';

export function CashcreditLoan() {
  const futures = [
    "Available to business people engaged in trading activities.",
    "Suitable for working capital and day-to-day business requirements.",
    "Applicants must satisfy House Mortgage Loan conditions.",
    "Valid Commercial Taxes Department Licence is required.",
    "Interest is charged only on the utilized amount.",
    "Cash Credit accounts are reviewed annually.",
    "Fresh limits are sanctioned based on previous year's performance.",
    "Subject to approval by the Board of Management."
  ];

  const eligibility = [
    'Must be engaged in business or trading activities.',
    'Must fulfill House Mortgage Loan conditions.',
    'Must possess a valid Commercial Taxes Licence.',
  ];

  const renewal = [
    'Accounts are closed at the end of March every year.',
    'Fresh limits are sanctioned from April onwards.',
    "Renewal depends on previous year's performance.",
  ];

  return (
    <LoanPage
      path="/loans/cash-credit-loan"
      eligibility={eligibility}
      documents={['Photo identification and proof of address', 'Commercial Taxes Department licence', 'Business and security documents requested by the branch']}
      alternativeRepayment="Cash Credit is a revolving facility. Interest is charged on the amount used and the limit is reviewed annually."
    >
      <LoanChecklist eyebrow="At a Glance" title="Key Features" items={futures} />

      {/* About */}
      <section className="pb-12 md:pb-16">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <SectionHeading
            eyebrow="The Facility"
            title="About Cash Credit Accommodation"
            description="The Bank provides Cash Credit facilities to business people engaged in trading activities to meet their working capital requirements. This facility helps businesses manage day-to-day operations smoothly."
          />
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pb-12 md:px-8">
        <LoanBulletList title="Renewal Process" items={renewal} />
      </div>

      {/* Board approval note */}
      <section className="pb-14 md:pb-24">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="flex gap-4 md:gap-5 border-l-2 border-brand-gold bg-brand-gold/10 px-6 py-6 md:px-8 md:py-7 rounded-r-sm">
            <Info strokeWidth={1.4} className="w-6 h-6 text-brand-gold-dark flex-shrink-0 mt-0.5" />
            <p className="text-slate-700 leading-relaxed">
              <strong className={`${serif} font-medium text-lg text-brand-navy mr-1`}>Important:</strong> The sanction and renewal of Cash Credit
              limits are subject to approval by the Board of Management. The
              decision of the Board shall be final.
            </p>
          </div>
        </div>
      </section>
    </LoanPage>
  );
}
