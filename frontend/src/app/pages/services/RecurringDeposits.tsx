import { motion } from "motion/react";
import galleryBanner from "../../../assets/headerbanner.jpg";
import Recurring from "../../../assets/Services/Recurring.jpg"; // add your image

export function RecurringDeposits() {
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
            Recurring Deposits
          </motion.h1>

          <p className="max-w-3xl mx-auto text-lg text-gray-200">
            Save regularly and grow your wealth with our Recurring Deposit scheme, 
            offering attractive interest rates and assured returns through convenient monthly investments.
          </p>
        </div>
      </section>

      {/* Content Section */}
      <section className="max-w-7xl mx-auto px-4 py-20">
        <div className="relative">
          {/* Image */}
          <div className="w-full lg:w-[65%]">
            <img
              src={Recurring}
              alt="Savings Account"
              className="w-full h-[500px] object-cover rounded-sm shadow-lg"
            />
          </div>

          {/* Overlapping Card */}
          <div className="relative lg:absolute lg:top-10 lg:right-0 bg-white shadow-xl p-8 md:p-12 w-full lg:w-[50%] mt-8 lg:mt-0">
            <h2 className="text-3xl font-bold text-brand-navy mb-6">
                Recurring Deposits
            </h2>

            <p className="text-gray-600 leading-8">
              We help people with regular incomes to deposit a fixed amount every month into their Recurring Deposit account and earn interest at the rate applicable to Fixed Deposits
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}