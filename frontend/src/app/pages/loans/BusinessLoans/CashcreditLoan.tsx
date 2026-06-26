import { motion } from 'motion/react';
import { CheckCircle } from 'lucide-react';
import { ImageWithFallback } from '../../../components/figma/ImageWithFallback';
import Cash from '../../../../assets/loans/Cash.jpg';
export function CashcreditLoan()
{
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

    return(
    <div className="min-h-screen">
      <section className="relative h-[340px] md:h-[500px] flex items-center justify-center">
        <div className="absolute inset-0">
          <ImageWithFallback
            src={Cash}
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A2342]/10 to-[#C9A24B]/20"></div>
        </div>
        <div className="relative z-10 text-center text-white px-4">
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 uppercase">
            Cash Credit Accommodation Loans
          </motion.h1>
           <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-xl capitalize">
            Flexible working capital finance to help business owners manage day-to-day operations and meet their trading requirements.
          </motion.p>
        </div>
      </section>
        <section className="bg-[#0A2342] py-12">
            <div className="max-w-7xl mx-auto px-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

                <div className="text-center md:border-r border-white/20">
                    <h3 className="text-[#C9A24B] text-lg font-semibold mb-3 uppercase tracking-wide">
                    FACILITY TYPE
                    </h3>
                    <p className="text-white text-4xl font-bold">
                    Working Capital
                    </p>
                </div>
                <div className="text-center md:border-r border-white/20">
                    <h3 className="text-[#C9A24B] text-lg font-semibold mb-3 uppercase tracking-wide">
                    Interest Rate
                    </h3>
                    <p className="text-white text-4xl font-bold">
                    13.00%
                    </p>
                </div>
                <div className="text-center">
                    <h3 className="text-[#C9A24B] text-lg font-semibold mb-3 uppercase tracking-wide">
                      RENEWAL
                    </h3>
                    <p className="text-white text-4xl font-bold">
                    Annual Review
                    </p>
                </div>

                </div>
            </div>
        </section>
     <section className="py-12 md:py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {futures.map((feature, index) => (
              <motion.div key={index} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="flex items-center gap-3 bg-white p-6 rounded-xl shadow-md">
                <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0" />
                <span className="text-gray-700">{feature}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      <section className="pb-20">
        <div className="max-w-7xl mx-auto px-4">
            <div className="bg-white rounded-2xl shadow-lg p-8 md:p-10">

            <h2 className="text-3xl font-bold text-[#0A2342] mb-6">
                About Cash Credit Accommodation
            </h2>

            <p className="text-gray-700 leading-relaxed mb-6">
                The Bank provides Cash Credit facilities to business people engaged
                in trading activities to meet their working capital requirements.
                This facility helps businesses manage day-to-day operations smoothly.
            </p>

            <div className="grid md:grid-cols-2 gap-8">

                <div>
                <h3 className="text-xl font-semibold text-[#0A2342] mb-3">
                    Eligibility
                </h3>
                <ul className="space-y-2 text-gray-700">
                    <li>• Must be engaged in business or trading activities.</li>
                    <li>• Must fulfill House Mortgage Loan conditions.</li>
                    <li>• Must possess a valid Commercial Taxes Licence.</li>
                </ul>
                </div>

                <div>
                <h3 className="text-xl font-semibold text-[#0A2342] mb-3">
                    Renewal Process
                </h3>
                <ul className="space-y-2 text-gray-700">
                    <li>• Accounts are closed at the end of March every year.</li>
                    <li>• Fresh limits are sanctioned from April onwards.</li>
                    <li>• Renewal depends on previous year's performance.</li>
                </ul>
                </div>

            </div>

            <div className="mt-8 border-l-4 border-yellow-500 bg-yellow-50 p-4 rounded-r-lg">
                <p className="text-gray-700">
                <strong>Important:</strong> The sanction and renewal of Cash Credit
                limits are subject to approval by the Board of Management. The
                decision of the Board shall be final.
                </p>
            </div>

            </div>
        </div>
        </section>
    </div>
    )
}