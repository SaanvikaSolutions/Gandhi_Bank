import { motion } from 'motion/react';
import { Link } from 'react-router';
import { CheckCircle, Calculator, ArrowRight } from 'lucide-react';
import { ImageWithFallback } from '../../../components/figma/ImageWithFallback';
import personalLoan from "../../../../assets/loans/personal.jpg"

export function PersonalLoan() {
  return (
    <div className="min-h-screen">
      <section className="relative h-[260px] md:h-[400px] flex items-center justify-center">
        <div className="absolute inset-0">
          <ImageWithFallback
            src={personalLoan}
            alt="Personal Loan"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A2342]/10 to-[#C9A24B]/10"></div>
        </div>
        <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto">
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4">
            Personal Loan
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-xl mb-8">
            Quick approval with competitive interest rates
          </motion.p>
          <motion.button initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="px-8 py-4 bg-white text-[#C9A24B] rounded-lg font-semibold hover:bg-gray-100 transition-colors inline-flex items-center gap-2">
            Apply Now <ArrowRight className="w-5 h-5" />
          </motion.button>
        </div>
      </section>

     <section className="bg-[#0A2342] py-12">
  <div className="max-w-7xl mx-auto px-4">
    <div className="grid md:grid-cols-3 gap-8">

      <div className="text-center border-r border-white/20">
        <h3 className="text-[#C9A24B] text-lg font-semibold mb-2">
          Loan Amount
        </h3>
        <p className="text-white text-4xl font-bold">
          ₹10 Lakhs
        </p>
      </div>

      <div className="text-center border-r border-white/20">
        <h3 className="text-[#C9A24B] text-lg font-semibold mb-2">
          Interest Rate
        </h3>
        <p className="text-white text-4xl font-bold">
          10.50% p.a.
        </p>
      </div>

      <div className="text-center">
        <h3 className="text-[#C9A24B] text-lg font-semibold mb-2">
          Tenure
        </h3>
        <p className="text-white text-4xl font-bold">
          5 Years
        </p>
      </div>

    </div>
  </div>
</section>

      <section className="py-12 md:py-20">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center">Key Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {['Quick approval within 48 hours', 'Minimal documentation', 'Flexible repayment options', 'No hidden charges', 'Prepayment facility available', 'Doorstep service'].map((feature, index) => (
              <motion.div key={index} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.1 }} className="flex items-start gap-3 bg-white p-6 rounded-xl shadow-md">
                <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0" />
                <span className="text-gray-700">{feature}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 md:py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="bg-white p-8 rounded-xl shadow-lg">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Eligibility Criteria</h3>
              <ul className="space-y-3 text-gray-700">
                {['Age: 21 to 60 years', 'Salaried or Self-employed', 'Minimum monthly income: ₹15,000', 'Resident of India'].map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="w-2 h-2 bg-[#C9A24B] rounded-full mt-2"></span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="bg-white p-8 rounded-xl shadow-lg">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Documents Required</h3>
              <ul className="space-y-3 text-gray-700">
                {['Identity Proof (Aadhaar/PAN/Passport)', 'Address Proof', 'Income Proof (Last 3 months salary slips)', 'Bank statements (Last 6 months)'].map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="w-2 h-2 bg-[#C9A24B] rounded-full mt-2"></span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="py-12 md:py-20 bg-gradient-to-r from-[#0A2342] to-[#C9A24B]">
        <div className="max-w-4xl mx-auto px-4 text-center text-white">
          <Calculator className="w-16 h-16 mx-auto mb-6" />
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4">Calculate Your EMI</h2>
          <p className="text-xl mb-8">Use our EMI calculator to plan your loan repayment</p>
          <div className="flex flex-wrap gap-4 justify-center">
            <button className="px-8 py-4 bg-white text-[#C9A24B] rounded-lg font-semibold hover:bg-gray-100 transition-colors">
              Calculate EMI
            </button>
            <Link to="/contact" className="px-8 py-4 bg-transparent border-2 border-white text-white rounded-lg font-semibold hover:bg-white hover:text-[#C9A24B] transition-colors">
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
