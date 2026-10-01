import { motion } from "framer-motion";
import { ShieldCheck, ChevronRight } from "lucide-react";
import { NavLink } from "react-router-dom";
import bannerbg from "../../assets/hero-banner-bg.jpg";

export function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-slate-50/50">
      {/* Hero Section */}
      <section className="relative h-[260px] md:h-[350px] overflow-hidden bg-[#0A2342]">
        <img
          src={bannerbg}
          alt="Privacy Banner"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />

        <div className="relative z-10 text-center text-white px-4 flex flex-col items-center justify-center h-full">
          <ShieldCheck className="w-16 h-16 mx-auto mb-4 text-[#C9A24B]" />

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3"
          >
            Privacy Policy
          </motion.h1>

          <div className="mt-2 flex items-center justify-center gap-2 text-white/80">
            <NavLink to="/" className="hover:text-yellow-400 transition">
              Home
            </NavLink>
            <ChevronRight size={16} />
            <span className="text-yellow-400">Privacy Policy</span>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12 md:py-20 max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 md:p-10 space-y-8 text-gray-700 leading-relaxed">
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-[#0A2342] mb-3 border-b pb-2 border-gray-100">
              1. Information Collection and Use
            </h2>
            <p className="text-sm md:text-base">
              The Gandhi Co-operative Urban Bank Ltd. ("Bank") respects your privacy. We collect personal information (such as name, contact details, email address, financial status, and documents) only when voluntarily submitted through our contact, careers, auction, or loan application forms.
            </p>
          </div>

          <div>
            <h2 className="text-xl md:text-2xl font-bold text-[#0A2342] mb-3 border-b pb-2 border-gray-100">
              2. Data Security
            </h2>
            <p className="text-sm md:text-base">
              We employ standard technical security controls, including 256-bit Secure Socket Layer (SSL) encryption, to safeguard all online form transmissions. User details and attachments (e.g., career resumes, auction forms) are uploaded to a secured server infrastructure, accessed only by authorized officers.
            </p>
          </div>

          <div>
            <h2 className="text-xl md:text-2xl font-bold text-[#0A2342] mb-3 border-b pb-2 border-gray-100">
              3. Cookies & Analytics
            </h2>
            <p className="text-sm md:text-base">
              Our website uses minimal cookies to store basic settings, such as language selections (via Google Translate) and local session configurations. No tracking or marketing cookie structures are placed on your device.
            </p>
          </div>

          <div>
            <h2 className="text-xl md:text-2xl font-bold text-[#0A2342] mb-3 border-b pb-2 border-gray-100">
              4. Developer & Bank Accountability
            </h2>
            <p className="text-sm md:text-base">
              The website's logic and data interfaces are designed by the IT development end (Arungrandhi) to protect consumer information and comply with standard digital governance models. No third-party marketing entities have access to data gathered on these systems.
            </p>
          </div>

          <div>
            <h2 className="text-xl md:text-2xl font-bold text-[#0A2342] mb-3 border-b pb-2 border-gray-100">
              5. Updates to Policy
            </h2>
            <p className="text-sm md:text-base">
              This policy is updated periodically to align with emerging regulatory guidelines from the Reserve Bank of India and federal information laws. Changes will be updated instantly on this page.
            </p>
          </div>

          <div className="bg-gray-50 rounded-xl p-4 md:p-6 border border-gray-100 text-xs md:text-sm text-gray-500">
            <p className="font-semibold text-[#0A2342] mb-1">Grievance Redressal Officer:</p>
            <p>The Gandhi Co-operative Urban Bank Ltd., Museum Road, Governorpet, Vijayawada - 520002</p>
            <p className="mt-1">Email: privacy@gandhiurbanbank.com | Phone: 0866-2433379</p>
          </div>
        </div>
      </section>
    </div>
  );
}
