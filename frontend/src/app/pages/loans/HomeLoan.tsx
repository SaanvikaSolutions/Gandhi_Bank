import { motion } from 'motion/react';
import { CheckCircle, Home as HomeIcon } from 'lucide-react';
import { ImageWithFallback } from '../../components/figma/ImageWithFallback';

export function HomeLoan() {
  return (
    <div className="min-h-screen">
      <section className="relative h-[500px] flex items-center justify-center">
        <div className="absolute inset-0">
          <ImageWithFallback
            src="https://images.unsplash.com/photo-1730130596425-197566414dc4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoYXBweSUyMGluZGlhbiUyMGZhbWlseSUyMGhvbWV8ZW58MXx8fHwxNzgwMjQzNDA0fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
            alt="Home Loan"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#003366]/90 to-[#0066cc]/80"></div>
        </div>
        <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto">
          <HomeIcon className="w-16 h-16 mx-auto mb-6" />
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-5xl font-bold mb-4">
            Home Loan
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-xl">
            Make your dream home a reality
          </motion.p>
        </div>
      </section>

      <section className="py-12 bg-[#0066cc]">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center text-white">
            <div>
              <h3 className="text-xl font-semibold mb-2">Loan Amount</h3>
              <p className="text-3xl font-bold">Up to ₹50 Lakhs</p>
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-2">Interest Rate</h3>
              <p className="text-3xl font-bold">From 8.50% p.a.</p>
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-2">Tenure</h3>
              <p className="text-3xl font-bold">Up to 20 Years</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20">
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
