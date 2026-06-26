import { motion } from 'motion/react';
import { Link } from 'react-router';
import { CheckCircle, ArrowRight } from 'lucide-react';
import currentAccountHero from '../../../assets/deposit/current_account.png';

export function CurrentAccount() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative h-[340px] md:h-[500px] flex items-center justify-center">
        <div className="absolute inset-0">
          <img src={currentAccountHero} alt="Current Account" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-[#0A2342]/10 bg-gradient-to-r from-[#0A2342]/20 via-[#0A2342]/20 to-transparent"></div>
        </div>
        <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto">
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4">
            Current Account
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-xl">
            Perfect for your business banking needs
          </motion.p>
        </div>
      </section>

      <section className="py-12 md:py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {['Unlimited transactions', 'Overdraft facility available', 'Free demand drafts', 'Internet banking', 'Mobile banking', 'Cheque book facility'].map((feature, index) => (
              <motion.div key={index} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="flex items-start gap-3 bg-white p-6 rounded-xl shadow-md">
                <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0" />
                <span className="text-gray-700">{feature}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 md:py-20 bg-gradient-to-r from-[#0A2342] to-[#C9A24B] text-center text-white">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-3xl font-bold mb-8">Open Your Current Account Today</h2>
          <Link to="/contact" className="px-8 py-4 bg-white text-[#C9A24B] rounded-lg font-semibold hover:bg-gray-100 transition-colors inline-flex items-center gap-2">
            Contact Us <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
