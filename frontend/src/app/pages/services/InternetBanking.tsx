import { motion } from 'motion/react';
import { CheckCircle, Globe, Shield } from 'lucide-react';
import internetBankingHero from '../../../assets/top/internet.png';

export function InternetBanking() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative h-[340px] md:h-[500px] flex items-center justify-center">
        <div className="absolute inset-0">
          <img src={internetBankingHero} alt="Internet Banking" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-[#0A2342]/10 bg-gradient-to-r from-[#0A2342]/20 via-[#0A2342]/20 to-transparent"></div>
        </div>
        <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto">
          <Globe className="w-16 h-16 mx-auto mb-6 text-[#C9A24B]" />
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4">
            Internet Banking
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-xl">
            Bank anytime, anywhere with our secure online banking
          </motion.p>
        </div>
      </section>

      <section className="py-12 md:py-20">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center">Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {['Account balance inquiry', 'Fund transfer (NEFT/RTGS/IMPS)', 'Bill payments', 'Statement download', 'Fixed deposit booking', 'Loan account management', 'Cheque book request', 'Profile management'].map((feature, index) => (
              <motion.div key={index} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="flex items-start gap-3 bg-white p-6 rounded-xl shadow-md">
                <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0" />
                <span className="text-gray-700">{feature}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 md:py-20 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <Shield className="w-16 h-16 text-[#C9A24B] mx-auto mb-6" />
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Bank with Confidence</h2>
          <p className="text-lg text-gray-600 mb-8">
            Our internet banking platform uses 256-bit SSL encryption and two-factor authentication to keep your transactions secure.
          </p>
          <button className="px-8 py-4 bg-[#C9A24B] text-white rounded-lg font-semibold hover:bg-[#0A2342] transition-colors">
            Register Now
          </button>
        </div>
      </section>
    </div>
  );
}
