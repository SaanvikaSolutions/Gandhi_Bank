import { motion } from "framer-motion";
import { Info, ChevronRight } from "lucide-react";
import { NavLink } from "react-router-dom";
import bannerbg from "../../assets/hero-banner-bg.jpg";

export function Disclaimer() {
  return (
    <div className="min-h-screen bg-slate-50/50">
      {/* Hero Section */}
      <section className="relative h-[260px] md:h-[350px] overflow-hidden bg-[#0A2342]">
        <img
          src={bannerbg}
          alt="Disclaimer Banner"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />

        <div className="relative z-10 text-center text-white px-4 flex flex-col items-center justify-center h-full">
          <Info className="w-16 h-16 mx-auto mb-4 text-[#C9A24B]" />

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3"
          >
            Disclaimer
          </motion.h1>

          <div className="mt-2 flex items-center justify-center gap-2 text-white/80">
            <NavLink to="/" className="hover:text-yellow-400 transition">
              Home
            </NavLink>
            <ChevronRight size={16} />
            <span className="text-yellow-400">Disclaimer</span>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12 md:py-20 max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 md:p-10 space-y-8 text-gray-700 leading-relaxed">
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-[#0A2342] mb-3 border-b pb-2 border-gray-100">
              1. General Banking Information Only
            </h2>
            <p className="text-sm md:text-base">
              The contents of this website (including calculator metrics, dynamic service/loan data, schedules, and forms) are provided for general informational and convenience purposes only. While we make every attempt to ensure information accuracy, users are advised to verify actual rates, conditions, and procedures directly with the branches of The Gandhi Co-operative Urban Bank Ltd. before acting upon website content.
            </p>
          </div>

          <div>
            <h2 className="text-xl md:text-2xl font-bold text-[#0A2342] mb-3 border-b pb-2 border-gray-100">
              2. Development & Testing Notice
            </h2>
            <p className="text-sm md:text-base">
              This system is developed, coded, and maintained by the IT Development End (Arungrandhi) under Bank guidelines. For sandbox, local host (e.g., localhost:5173), or development review scenarios, certain information line structures, rates, or banners may serve as placeholder data to evaluate layout consistency and client-side interactions.
            </p>
          </div>

          <div>
            <h2 className="text-xl md:text-2xl font-bold text-[#0A2342] mb-3 border-b pb-2 border-gray-100">
              3. Transaction Disclaimer
            </h2>
            <p className="text-sm md:text-base">
              The Bank will not be liable for any losses, damages, or claims resulting from network outages, submission failures, interrupted SSL protocols, third-party link redirections, or errors in interest calculators.
            </p>
          </div>

          <div>
            <h2 className="text-xl md:text-2xl font-bold text-[#0A2342] mb-3 border-b pb-2 border-gray-100">
              4. External Links
            </h2>
            <p className="text-sm md:text-base">
              Certain links on the portal may navigate to external cooperative bank portals, Ombudsman panels, or Reserve Bank files. The Bank does not endorse or take responsibility for the privacy protocols, terms, or contents hosted on these external destinations.
            </p>
          </div>

          <div className="bg-gray-50 rounded-xl p-4 md:p-6 border border-gray-100 text-xs md:text-sm text-gray-500">
            <p className="font-semibold text-[#0A2342] mb-1">Corporate Office:</p>
            <p>The Gandhi Co-operative Urban Bank Ltd., Museum Road, Governorpet, Vijayawada - 520002</p>
            <p className="mt-1">Email: info@gandhiurbanbank.com | Phone: 0866-2433379</p>
          </div>
        </div>
      </section>
    </div>
  );
}
