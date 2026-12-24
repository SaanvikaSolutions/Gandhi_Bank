import { motion } from "motion/react";
import galleryBanner from "../../../assets/headerbanner.jpg";
import fixedimg from "../../../assets/Services/fixed.jpg"; // add your image

export function FixedDeposits() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="relative h-[350px] md:h-[500px] flex items-center justify-center">
        <div className="absolute inset-0">
          <img
            src={galleryBanner}
            alt="Gallery Banner"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-brand-navy/70"></div>
        </div>

        <div className="relative z-10 text-center text-white px-4">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-bold mb-4 uppercase"
          >
           Fixed Deposits
          </motion.h1>

          <p className="max-w-3xl mx-auto text-lg text-gray-200">
            Grow your savings with our Fixed Deposit schemes that offer attractive interest rates, assured returns, and flexible tenure options, 
            helping you achieve your financial goals with safety and stability.
          </p>
        </div>
      </section>

      {/* Content Section */}
      <section className="max-w-7xl mx-auto px-4 py-20">
        <div className="relative">
          {/* Image */}
          <div className="w-full lg:w-[65%]">
            <img
              src={fixedimg}
              alt="Savings Account"
              className="w-full h-[500px] object-cover rounded-sm shadow-lg"
            />
          </div>

          {/* Overlapping Card */}
          <div className="relative lg:absolute lg:top-10 lg:right-0 bg-white shadow-xl p-8 md:p-12 w-full lg:w-[50%] mt-8 lg:mt-0">
            <h2 className="text-3xl font-bold text-brand-navy mb-6">
             Fixed Deposits
            </h2>
            <p className="text-gray-600 leading-8">
              When you deposit funds in a Fixed Deposit, you can grow your savings for a financially secure future. At Gandhi Bank, you can enjoy attractive FD interest rates that will fetch you guaranteed returns.
            </p>
            <p className="text-gray-600 leading-8">
              Each depositor in the bank is insured upto a maximum amount of  5,00,000 (Rupees Five Lakhs) for both principal and interest amount held by him in the same right and same capacity through DICGC. The Gandhi Co-operative Urban Bank Ltd., is registered with DICGC.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}