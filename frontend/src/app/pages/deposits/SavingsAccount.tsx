import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router';
import { CheckCircle, ArrowRight, FileText } from 'lucide-react';
import deposit from "../../../assets/deposit/savings.png"
import { ImageWithFallback } from '../../components/figma/ImageWithFallback';
import { getInterestRates } from '../../../services/interestRateService';

export function SavingsAccount() {
  const [savingsRate, setSavingsRate] = useState("3.00%");

  useEffect(() => {
    getInterestRates()
      .then((res) => {
        if (res.data.success && res.data.data) {
          setSavingsRate(res.data.data.savingsRate);
        }
      })
      .catch((err) => console.error("Error fetching savings rate:", err));
  }, []);
  const features = [
    'Attractive interest rates on your deposits',
    'No minimum balance requirement',
    'Free debit card with ATM access',
    'Internet and mobile banking facilities',
    'Quarterly interest credits',
    'Passbook and statement facilities',
  ];

  const benefits = [
    'Safe and secure savings',
    'Easy access to funds',
    'Competitive interest rates',
    'Nomination facility available',
  ];

  const documents = [
    'Identity Proof (Aadhaar, PAN Card, Passport, Voter ID)',
    'Address Proof (Utility Bill, Ration Card, Driving License)',
    'Recent passport-size photographs',
    'PAN Card (mandatory)',
  ];

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative h-[340px] md:h-[500px] flex items-center justify-center">
        <div className="absolute inset-0">
         <img src={deposit} alt="Savings Account" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A2342]/15 to-[#C9A24B]/15"></div>
        </div>
        <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4"
          >
            Savings Account
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl mb-8"
          >
            Secure your savings with attractive interest rates
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <button className="px-8 py-4 bg-white text-[#C9A24B] rounded-lg font-semibold hover:bg-gray-100 transition-colors inline-flex items-center gap-2">
              Open Account Now <ArrowRight className="w-5 h-5" />
            </button>
          </motion.div>
        </div>
      </section>

      {/* Interest Rate */}
<section className="bg-[#0A2342] py-14">
  <div className="max-w-4xl mx-auto px-4 text-center">
    
    <h3 className="text-[#C9A24B] text-lg uppercase tracking-[0.2em] font-semibold mb-4">
      Interest Rate
    </h3>

    <p className="text-5xl md:text-6xl font-bold text-white mb-3">
      {savingsRate} p.a.
    </p>

    <div className="w-24 h-1 bg-[#C9A24B] mx-auto rounded-full mb-4"></div>

    <p className="text-slate-300 text-sm">
      *Terms and conditions apply
    </p>

  </div>
</section>
      {/* Features */}
      <section className="py-12 md:py-20">
        <div className="max-w-7xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-4">Key Features</h2>
            <p className="text-lg text-gray-600">Everything you need in a savings account</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="flex items-start gap-3 bg-white p-6 rounded-xl shadow-md"
              >
                <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0 mt-1" />
                <span className="text-gray-700">{feature}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits & Eligibility */}
      <section className="py-12 md:py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Benefits */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="bg-white p-8 rounded-xl shadow-lg"
            >
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Benefits</h3>
              <ul className="space-y-3">
                {benefits.map((benefit, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-[#C9A24B] flex-shrink-0 mt-1" />
                    <span className="text-gray-700">{benefit}</span>
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* Eligibility */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="bg-white p-8 rounded-xl shadow-lg"
            >
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Eligibility</h3>
              <ul className="space-y-3 text-gray-700">
                <li className="flex items-start gap-3">
                  <span className="w-2 h-2 bg-[#C9A24B] rounded-full mt-2 flex-shrink-0"></span>
                  <span>Individuals (18 years and above)</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-2 h-2 bg-[#C9A24B] rounded-full mt-2 flex-shrink-0"></span>
                  <span>Minors (through guardian)</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-2 h-2 bg-[#C9A24B] rounded-full mt-2 flex-shrink-0"></span>
                  <span>Joint accounts (up to 2 holders)</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-2 h-2 bg-[#C9A24B] rounded-full mt-2 flex-shrink-0"></span>
                  <span>Resident Indians</span>
                </li>
              </ul>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Documents Required */}
      <section className="py-12 md:py-20">
        <div className="max-w-4xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-white p-8 rounded-xl shadow-lg"
          >
            <div className="flex items-center gap-3 mb-6">
              <FileText className="w-8 h-8 text-[#C9A24B]" />
              <h3 className="text-2xl font-bold text-gray-900">Documents Required</h3>
            </div>
            <ul className="space-y-3">
              {documents.map((doc, index) => (
                <li key={index} className="flex items-start gap-3 text-gray-700">
                  <span className="w-2 h-2 bg-[#C9A24B] rounded-full mt-2 flex-shrink-0"></span>
                  <span>{doc}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-12 md:py-20 bg-gradient-to-r from-[#0A2342] to-[#C9A24B]">
        <div className="max-w-4xl mx-auto px-4 text-center text-white">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4">Ready to Open Your Savings Account?</h2>
          <p className="text-xl mb-8">Visit your nearest branch or contact us for assistance</p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link
              to="/branches"
              className="px-8 py-4 bg-white text-[#C9A24B] rounded-lg font-semibold hover:bg-gray-100 transition-colors"
            >
              Find a Branch
            </Link>
            <Link
              to="/contact"
              className="px-8 py-4 bg-transparent border-2 border-white text-white rounded-lg font-semibold hover:bg-white hover:text-[#C9A24B] transition-colors"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
