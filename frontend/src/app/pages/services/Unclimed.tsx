import { motion } from "motion/react";
import galleryBanner from "../../../assets/headerbanner.jpg";
import unclimed from "../../../assets/Services/unclimed.jpg"; // add your image

export function Unclimed() {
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
          <div className="absolute inset-0 bg-[#0A2342]/70"></div>
        </div>

        <div className="relative z-10 text-center text-white px-4">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-bold mb-4 uppercase"
          >
           Unclaimed Depositors List
          </motion.h1>

          <p className="max-w-3xl mx-auto text-lg text-gray-200">
            Access the Unclaimed Depositors List to view details of dormant or unclaimed deposits
             and take the necessary steps to claim funds that remain inactive or unpaid with the bank.
          </p>
        </div>
      </section>

      {/* Content Section */}
      <section className="max-w-7xl mx-auto px-4 py-20">
        <div className="relative">
          {/* Image */}
          <div className="w-full lg:w-[65%]">
            <img
              src={unclimed}
              alt="Savings Account"
              className="w-full h-[500px] object-cover rounded-sm shadow-lg"
            />
          </div>

          {/* Overlapping Card */}
          <div className="relative lg:absolute lg:top-10 lg:right-0 bg-white shadow-xl p-8 md:p-12 w-full lg:w-[50%] mt-8 lg:mt-0">
            <h2 className="text-3xl font-bold text-[#0A2342] mb-6">
             Unclaimed Depositors List
            </h2>
            <p className="text-gray-600 leading-8">
              List of deposits unclaimed for more than 10 years are transferred to DEA Fund, RBI. For further information, please contact your nearest branch for claiming process.
            </p>
            <p className="text-gray-800 leading-8">
              Please click on the link below for list of Unclaimed Deposits
            </p>
            <a  href="/#" >" Link - Unclaimed Deposits "</a>
          </div>
        </div>
      </section>
    </div>
  );
}