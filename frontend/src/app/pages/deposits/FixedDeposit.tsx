import { motion } from 'motion/react';
import { Link } from 'react-router';
import { CheckCircle, TrendingUp } from 'lucide-react';
import fixedDepositHero from '../../../assets/deposit/fixed.png';

export function FixedDeposit() {
  const tenures = [
    { period: '6 Months', rate: '5.50%' },
    { period: '1 Year', rate: '6.00%' },
    { period: '2 Years', rate: '6.50%' },
    { period: '3 Years', rate: '6.75%' },
    { period: '5 Years', rate: '7.00%' },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative h-[340px] md:h-[500px] flex items-center justify-center">
        <div className="absolute inset-0">
          <img src={fixedDepositHero} alt="Fixed Deposit" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-[#0A2342]/10 bg-gradient-to-r from-[#0A2342]/20 via-[#0A2342]/20 to-transparent"></div>
        </div>
        <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto">
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4">
            Fixed Deposit
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-xl">
            Guaranteed returns with competitive interest rates
          </motion.p>
        </div>
      </section>

      <section className="py-12 md:py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Interest Rates</h2>
            <p className="text-gray-600">Choose the tenure that suits you best</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {tenures.map((tenure, index) => (
              <motion.div key={index} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.1 }} className="bg-white p-6 rounded-xl shadow-lg text-center">
                <TrendingUp className="w-12 h-12 text-[#C9A24B] mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-900 mb-2">{tenure.period}</h3>
                <p className="text-3xl font-bold text-[#C9A24B]">{tenure.rate}</p>
                <p className="text-sm text-gray-600 mt-1">per annum</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 md:py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <h3 className="text-2xl font-bold text-gray-900 mb-8 text-center">Key Features</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {['Minimum deposit: ₹10,000', 'Loan facility against FD', 'Premature withdrawal allowed', 'Auto-renewal option', 'Nomination facility', 'Senior citizen benefits'].map((feature, index) => (
              <motion.div key={index} initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="flex items-start gap-3 bg-white p-6 rounded-xl shadow-md">
                <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0" />
                <span className="text-gray-700">{feature}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 md:py-20 bg-gradient-to-r from-[#0A2342] to-[#C9A24B] text-center text-white">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-3xl font-bold mb-8">Start Investing in Fixed Deposits Today</h2>
          <Link to="/branches" className="px-8 py-4 bg-white text-[#C9A24B] rounded-lg font-semibold hover:bg-gray-100 transition-colors">
            Visit Our Branch
          </Link>
        </div>
      </section>
    </div>
  );
}
