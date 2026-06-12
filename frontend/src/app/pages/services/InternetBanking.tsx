import { motion } from 'motion/react';
import { CheckCircle, Globe, Shield, Smartphone } from 'lucide-react';

export function InternetBanking() {
  return (
    <div className="min-h-screen">
      <section className="relative h-[400px] flex items-center justify-center bg-gradient-to-r from-[#003366] to-[#0066cc]">
        <div className="relative z-10 text-center text-white px-4">
          <Globe className="w-16 h-16 mx-auto mb-6" />
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-5xl font-bold mb-4">
            Internet Banking
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-xl">
            Bank anytime, anywhere with our secure online banking
          </motion.p>
        </div>
      </section>

      <section className="py-20">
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

      <section className="py-20 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <Shield className="w-16 h-16 text-[#0066cc] mx-auto mb-6" />
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Bank with Confidence</h2>
          <p className="text-lg text-gray-600 mb-8">
            Our internet banking platform uses 256-bit SSL encryption and two-factor authentication to keep your transactions secure.
          </p>
          <button className="px-8 py-4 bg-[#0066cc] text-white rounded-lg font-semibold hover:bg-[#003366] transition-colors">
            Register Now
          </button>
        </div>
      </section>
    </div>
  );
}
