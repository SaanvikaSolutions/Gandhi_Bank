import { motion } from 'motion/react';
import { CheckCircle } from 'lucide-react';
import { ImageWithFallback } from '../../components/figma/ImageWithFallback';

export function GoldLoan() {
  return (
    <div className="min-h-screen">
      <section className="relative h-[500px] flex items-center justify-center">
        <div className="absolute inset-0">
          <ImageWithFallback
            src="https://images.unsplash.com/photo-1610375461369-d613b564f4c4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnb2xkJTIwamV3ZWxyeSUyMHNhdmluZ3N8ZW58MXx8fHwxNzgwMjQzNDA1fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
            alt="Gold Loan"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#003366]/90 to-[#0066cc]/80"></div>
        </div>
        <div className="relative z-10 text-center text-white px-4">
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-5xl font-bold mb-4">
            Gold Loan
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-xl">
            Quick loans against your gold ornaments
          </motion.p>
        </div>
      </section>

      <section className="py-12 bg-[#0066cc]">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center text-white">
            <div>
              <h3 className="text-xl font-semibold mb-2">Loan Amount</h3>
              <p className="text-3xl font-bold">Up to ₹25 Lakhs</p>
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-2">Interest Rate</h3>
              <p className="text-3xl font-bold">From 9.00% p.a.</p>
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-2">Loan-to-Value</h3>
              <p className="text-3xl font-bold">Up to 75%</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {['Instant approval', 'Minimal documentation', 'Secure storage', 'Flexible repayment', 'Part payment allowed', 'Insurance coverage'].map((feature, index) => (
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
