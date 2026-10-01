import { motion } from "framer-motion";
import { FileText, ChevronRight } from "lucide-react";
import { NavLink } from "react-router-dom";
import bannerbg from "../../assets/hero-banner-bg.jpg";

export function TermsConditions() {
  return (
    <div className="min-h-screen bg-slate-50/50">
      {/* Hero Section */}
      <section className="relative h-[260px] md:h-[350px] overflow-hidden bg-[#0A2342]">
        <img
          src={bannerbg}
          alt="Terms Banner"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />

        <div className="relative z-10 text-center text-white px-4 flex flex-col items-center justify-center h-full">
          <FileText className="w-16 h-16 mx-auto mb-4 text-[#C9A24B]" />

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3"
          >
            Terms & Conditions
          </motion.h1>

          <div className="mt-2 flex items-center justify-center gap-2 text-white/80">
            <NavLink to="/" className="hover:text-yellow-400 transition">
              Home
            </NavLink>
            <ChevronRight size={16} />
            <span className="text-yellow-400">Terms & Conditions</span>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12 md:py-20 max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 md:p-10 space-y-8 text-gray-700 leading-relaxed">
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-[#0A2342] mb-3 border-b pb-2 border-gray-100">
              1. Acceptance of Terms
            </h2>
            <p className="text-sm md:text-base">
              By accessing and using the website and online portal of The Gandhi Co-operative Urban Bank Ltd. ("Bank"), you agree to comply with and be bound by the following terms, conditions, and regulations governing digital and physical banking interactions.
            </p>
          </div>

          <div>
            <h2 className="text-xl md:text-2xl font-bold text-[#0A2342] mb-3 border-b pb-2 border-gray-100">
              2. Use of Services & Accounts
            </h2>
            <p className="text-sm md:text-base">
              Customers must use digital channels, forms, and tools solely for legitimate banking transactions. Unlawful login attempts, data scrapping, automated scripts, or fraudulent actions against the Bank's portals are strictly prohibited.
            </p>
          </div>

          <div>
            <h2 className="text-xl md:text-2xl font-bold text-[#0A2342] mb-3 border-b pb-2 border-gray-100">
              3. Loan & Application Submissions
            </h2>
            <p className="text-sm md:text-base">
              Any application submitted online for Loans (such as personal, mechanical shed, milch cattle, or gold loans) constitutes a request and not an automated approval. Final vetting is subject to physical verification, KYC compliances, credit ratings, and discretion of the Bank's Loan Management committee.
            </p>
          </div>

          <div>
            <h2 className="text-xl md:text-2xl font-bold text-[#0A2342] mb-3 border-b pb-2 border-gray-100">
              4. System Ownership & Development End
            </h2>
            <p className="text-sm md:text-base">
              This portal, including its design systems, interactive search functions, and components, has been developed and maintained by the designated IT Development Team (Arungrandhi) on behalf of The Gandhi Co-operative Urban Bank Ltd. The system uses secure token headers and 256-bit encryption for API requests between frontend and backend services.
            </p>
          </div>

          <div>
            <h2 className="text-xl md:text-2xl font-bold text-[#0A2342] mb-3 border-b pb-2 border-gray-100">
              5. Governing Law
            </h2>
            <p className="text-sm md:text-base">
              These terms are governed by the Cooperative Societies Act, Reserve Bank of India (RBI) guidelines, and standard federal information technology rules in India. All disputes are subject to courts located in Vijayawada, Andhra Pradesh.
            </p>
          </div>

          <div className="bg-gray-50 rounded-xl p-4 md:p-6 border border-gray-100 text-xs md:text-sm text-gray-500">
            <p className="font-semibold text-[#0A2342] mb-1">Bank Administration Contact:</p>
            <p>The Gandhi Co-operative Urban Bank Ltd., Museum Road, Governorpet, Vijayawada - 520002</p>
            <p className="mt-1">Email: contact@gandhiurbanbank.com | Phone: 0866-2433379</p>
          </div>
        </div>
      </section>
    </div>
  );
}
