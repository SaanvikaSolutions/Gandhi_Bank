import { motion } from 'motion/react';
import { CheckCircle } from 'lucide-react';
import { ImageWithFallback } from '../../../components/figma/ImageWithFallback';
import Milch  from '../../../../assets/loans/Milch.jpg';
export function MilchCattleLoan()
{
   const futures=[
    "Title deeds of the applicant's residential property and cultivable land.",
    "Latest house tax or land revenue receipt.",
    "Information on feed and fodder supply sources.",
    "EC for the last 13 years.",
    "Valid government-issued identity card.",
    "6 recent passport-size photographs.",
    "Details of milk sale arrangements and marketing locations",
    "Proposed purchase locations and breed information (Murrah/Country cattle)."
  ]

    return(
    <div className="min-h-screen">
      <section className="relative h-[340px] md:h-[500px] flex items-center justify-center">
        <div className="absolute inset-0">
          <ImageWithFallback
            src={Milch }
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A2342]/10 to-[#C9A24B]/20"></div>
        </div>
        <div className="relative z-10 text-center text-white px-4">
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 uppercase">
            Milch Cattle Loans
          </motion.h1>
            <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-xl capitalize">
            Empowering dairy farmers with reliable financing for milch cattle purchase.
          </motion.p>
        </div>
      </section>
        <section className="bg-[#0A2342] py-12">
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
    </div>
    )
}