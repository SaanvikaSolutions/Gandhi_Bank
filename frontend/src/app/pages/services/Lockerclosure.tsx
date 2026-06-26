import { motion } from "motion/react";
import galleryBanner from "../../../assets/headerbanner.jpg";
import locker from "../../../assets/Services/locker.jpg"; // add your image

export function Lockerclosure() {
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
            Locker Closure Process
          </motion.h1>

          <p className="max-w-3xl mx-auto text-lg text-gray-200">
            Our Locker Closure Process ensures a smooth and secure closure of your locker account upon completion of the required formalities and dues clearance.
          </p>
        </div>
      </section>

      {/* Content Section */}
      <section className="max-w-7xl mx-auto px-4 py-20">
        <div className="relative">
          {/* Image */}
          <div className="w-full lg:w-[65%]">
            <img
              src={locker}
              alt="Savings Account"
              className="w-full h-[500px] object-cover rounded-sm shadow-lg"
            />
          </div>

          {/* Overlapping Card */}
          <div className="relative lg:absolute lg:top-10 lg:right-0 bg-white shadow-xl p-8 md:p-12 w-full lg:w-[50%] mt-8 lg:mt-0">
            <h2 className="text-3xl font-bold text-[#0A2342] mb-6">
              Locker Closure Process
            </h2>
            <p className="text-gray-600 leading-8">
               If the locker belonging to the deceased customer has nominee, then the Nominee has to submit the death certificate of the locker customer and the nominees KYC to surrender the locker. 
            </p>
            <p className="text-gray-600 leading-8">
              If the locker belonging to the deceased customer has no nominee, the Family members has to submit the death certificate, 
              family member certificate and indemnity bond if required, to the Bank panel lawyer. After the lawyer opinion,
                the family will declare one person as nominee for the deceased locker account and after obtaining KYC of the nominee,
               then the bank will hand over the locker for the nominee to surrender.   
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}