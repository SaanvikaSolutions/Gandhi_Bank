import { motion } from 'motion/react';
import { CheckCircle } from 'lucide-react';
import recurringDepositHero from '../../../assets/deposit/recurring.png';

export function RecurringDeposit() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative h-[340px] md:h-[500px] flex items-center justify-center">
        <div className="absolute inset-0">
          <img src={recurringDepositHero} alt="Recurring Deposit" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-[#0A2342]/10 bg-gradient-to-r from-[#0A2342]/20 via-[#0A2342]/20 to-transparent"></div>
        </div>
        <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto">
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4">
            Recurring Deposit
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-xl">
            Build wealth systematically with monthly deposits
          </motion.p>
        </div>
      </section>

      <section className="py-12 md:py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {['Minimum ₹500 per month', 'Flexible tenure (6 months to 10 years)', 'Attractive interest rates', 'Loan facility available', 'Auto-debit option', 'Maturity amount calculation'].map((feature, index) => (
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
