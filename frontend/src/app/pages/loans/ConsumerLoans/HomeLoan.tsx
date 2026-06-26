import { motion } from 'motion/react';
import { CheckCircle, Home as HomeIcon } from 'lucide-react';
import { ImageWithFallback } from '../../../components/figma/ImageWithFallback';
import homeloan from "../../../../assets/loans/home.jpg"


export function HomeLoan() {
  return (
    <div className="min-h-screen">
      <section className="relative h-[260px] md:h-[500px] flex items-center justify-center">
        <div className="absolute inset-0">
          <ImageWithFallback
            src={homeloan}
            alt="Home Loan"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A2342]/40 to-[#C9A24B]/40"></div>
        </div>
        <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto">
          <HomeIcon className="w-16 h-16 mx-auto mb-6" />
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4">
            Home Loan
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-xl">
            Make your dream home a reality
          </motion.p>
        </div>
      </section>

     <section className="bg-[#0A2342] py-12">
  <div className="max-w-7xl mx-auto px-4">
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

      <div className="text-center md:border-r border-white/20">
        <h3 className="text-[#C9A24B] text-lg font-semibold mb-3 uppercase tracking-wide">
          Loan Amount
        </h3>
        <p className="text-white text-4xl font-bold">
          ₹50 Lakhs
        </p>
      </div>

      <div className="text-center md:border-r border-white/20">
        <h3 className="text-[#C9A24B] text-lg font-semibold mb-3 uppercase tracking-wide">
          Interest Rate
        </h3>
        <p className="text-white text-4xl font-bold">
          8.50% p.a.
        </p>
      </div>

      <div className="text-center">
        <h3 className="text-[#C9A24B] text-lg font-semibold mb-3 uppercase tracking-wide">
          Tenure
        </h3>
        <p className="text-white text-4xl font-bold">
          20 Years
        </p>
      </div>

    </div>
  </div>
</section>

      <section className="py-12 md:py-20">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center">Key Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {['Up to 90% property financing', 'Flexible repayment tenure', 'Tax benefits under Section 80C', 'Balance transfer facility', 'Top-up loan available', 'No prepayment charges'].map((feature, index) => (
              <motion.div key={index} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="flex items-start gap-3 bg-white p-6 rounded-xl shadow-md">
                <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0" />
                <span className="text-gray-700">{feature}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
