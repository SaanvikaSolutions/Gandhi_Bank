import { motion } from 'motion/react';
import { CheckCircle, GraduationCap } from 'lucide-react';

import educationloan from "../../../../assets/loans/education.png"
import { ImageWithFallback } from '../../../components/figma/ImageWithFallback';

export function EducationLoan() {
  return (
    <div className="min-h-screen">
      <section className="relative h-[260px] md:h-[400px] flex items-center justify-center bg-gradient-to-r from-[#0A2342] to-[#C9A24B]">
        <div className="absolute inset-0">
                  <ImageWithFallback
                    src={educationloan}
                    alt="Personal Loan"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#0A2342]/10 to-[#C9A24B]/10"></div>
                </div>
        <div className="relative z-10 text-center text-white px-4">
          <GraduationCap className="w-16 h-16 mx-auto mb-6" />
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4">
            Education Loan
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-xl">
            Invest in your future with education financing
          </motion.p>
        </div>
      </section>

      <section className="py-12 md:py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {['Covers tuition & living expenses', 'Study in India or abroad', 'Moratorium period available', 'Competitive interest rates', 'Tax benefits available', 'Simple documentation'].map((feature, index) => (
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
