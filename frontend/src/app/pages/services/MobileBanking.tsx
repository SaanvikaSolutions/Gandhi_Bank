import { motion } from 'motion/react';
import { CheckCircle, Smartphone } from 'lucide-react';
import mobileBankingHero from '../../../assets/top/mobile_banking.png';

export function MobileBanking() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative h-[340px] md:h-[500px] flex items-center justify-center">
        <div className="absolute inset-0">
          <img src={mobileBankingHero} alt="Mobile Banking" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-[#0A2342]/10 bg-gradient-to-r from-[#0A2342]/20 via-[#0A2342]/20 to-transparent"></div>
        </div>
        <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto">
          <Smartphone className="w-16 h-16 mx-auto mb-6 text-[#C9A24B]" />
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4">
            Mobile Banking
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-xl">
            Banking at your fingertips
          </motion.p>
        </div>
      </section>

      <section className="py-12 md:py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {['Check account balance', 'Fund transfers', 'Pay bills', 'UPI payments', 'Mobile recharge', 'Transaction history', 'Locate branches & ATMs', 'Customer support'].map((feature, index) => (
              <motion.div key={index} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="flex items-start gap-3 bg-white p-6 rounded-xl shadow-md">
                <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0" />
                <span className="text-gray-700">{feature}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 md:py-20 bg-gray-50 text-center">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">Download Our Mobile App</h2>
          <div className="flex flex-wrap gap-4 justify-center">
            <button className="px-8 py-4 bg-[#0A2342] text-white rounded-lg font-semibold hover:bg-gray-800 transition-colors">
              Download on App Store
            </button>
            <button className="px-8 py-4 bg-[#0A2342] text-white rounded-lg font-semibold hover:bg-gray-800 transition-colors">
              Get it on Google Play
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
