import { motion } from 'motion/react';
import { CheckCircle } from 'lucide-react';
import { ImageWithFallback } from '../../../components/figma/ImageWithFallback';
import goldloan from '../../../../assets/loans/SMA.jpg';
export function SMALoan()
{
     const futures=[
      {category:"SMA-0",period:"Payment overdue for 1–30 days"},
      {category:"SMA-1",period:"Payment overdue for 31–60 days"},
      {category:"SMA-2",period:"Payment overdue for 61–90 days"},
      {category:"NPA",period:"Payment overdue for 90+ days"}
     ]
    return(
    <div className="min-h-screen">
      <section className="relative h-[340px] md:h-[500px] flex items-center justify-center">
        <div className="absolute inset-0">
          <ImageWithFallback
            src={goldloan}
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A2342]/10 to-[#C9A24B]/20"></div>
        </div>
        <div className="relative z-10 text-center text-white px-4">
             <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 uppercase">
            SMA/NPA Classification
          </motion.h1>
            <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-xl capitalize">
            Understand how loan accounts are classified as Special Mention Accounts (SMA) or Non-Performing Assets (NPA) based on repayment delays and RBI guidelines.
          </motion.p>
       
        </div>
      </section>
      {/* <section className="bg-[#0A2342] py-12">
        <div className="max-w-7xl mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

            <div className="text-center md:border-r border-white/20">
                <h3 className="text-[#C9A24B] text-lg font-semibold mb-3 uppercase tracking-wide">
                LOAN AMOUNT
                </h3>
                <p className="text-white text-4xl font-bold">
                ₹20 Lakhs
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
                REPAYMENT PERIOD
                </h3>
                <p className="text-white text-4xl font-bold">
                24 Months
                </p>
            </div>

            </div>
        </div>
    </section> */}
     <section className="py-12 md:py-20">
        <div className="max-w-7xl mx-auto px-4 flex flex-wrap gap-8">
          <div className="border-l-4 border-green-500 bg-green-50 p-4 rounded-r-md">
            <p className="font-semibold text-gray-900 mb-1">
              Important Notice
            </p>
            <p className="text-gray-700">
              Failure to repay the principal, interest, or any other dues on time may result in the loan account being classified as Special Mention Account (SMA) or Non-Performing Asset (NPA) as per RBI regulations. Such classifications may affect the borrower's creditworthiness and future borrowing eligibility.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {futures.map((feature, index) => (
              <motion.div key={index} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="flex items-center gap-3 bg-white p-6 rounded-xl shadow-md">
                <span className="text-gray-900 font-bold border-r-2 border-green-400 pr-3">
                {feature.category}
              </span>
                <span className="text-gray-700">{feature.period}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
    )
}