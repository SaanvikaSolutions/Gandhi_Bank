import { motion } from "motion/react";
import galleryBanner from "../../../assets/headerbanner.jpg";
import Moneyimg from "../../../assets/Services/Money.jpg"; // add your image

export function MoneyTransfer() {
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
            Money Transfers
          </motion.h1>

          <p className="max-w-3xl mx-auto text-lg text-gray-200">
            Our Money Transfer services provide a fast, secure, and reliable way to send and receive funds through NEFT, RTGS, IMPS, and digital banking channels.
          </p>
        </div>
      </section>

      {/* Content Section */}
      <section className="max-w-7xl mx-auto px-4 py-20">
        <div className="relative">
          {/* Image */}
          <div className="w-full lg:w-[65%]">
            <img
              src={Moneyimg}
              alt="Savings Account"
              className="w-full h-[500px] object-cover rounded-sm shadow-lg"
            />
          </div>

          {/* Overlapping Card */}
          <div className="relative lg:absolute lg:top-10 lg:right-0 bg-white shadow-xl p-8 md:p-12 w-full lg:w-[50%] mt-8 lg:mt-0">
            <h2 className="text-3xl font-bold text-[#0A2342] mb-6">
              Money Transfers
            </h2>

            <p className="text-gray-600 leading-8">
              You can now send money safely and easily with guaranteed.
            </p>
            <p className="text-gray-600 leading-8">
                GandhiCUB brings you the convenience of transferring money from your account held in the branch of the Bank to any other bank account across the country through NEFT/RTGS and IMPS inward.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}