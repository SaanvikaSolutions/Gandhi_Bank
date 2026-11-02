
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  Shield,
  Lock,
  Database,
  RefreshCw,
  Mail,
  Phone,
  MapPin,
} from "lucide-react";

import headerbanner from "../../../assets/headerbanner.jpg"
import { PageHero, SectionHeading, serif } from '../../components/common/PageHero';

export default function MobileApplication() {
  // Which policy section is currently being read, for the contents list
  const [activeSection, setActiveSection] = useState(0);

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-policy-index]'));

    // The active section is the last one whose top has passed just below the sticky header
    const updateActiveSection = () => {
      let current = 0;
      sections.forEach((section, index) => {
        if (section.getBoundingClientRect().top <= 170) current = index;
      });
      setActiveSection(current);
    };

    updateActiveSection();
    window.addEventListener('scroll', updateActiveSection, { passive: true });
    return () => window.removeEventListener('scroll', updateActiveSection);
  }, []);

  const highlights = [
    {
      icon: Shield,
      title: "Privacy Protection",
      description:
        "We are committed to protecting the privacy and confidentiality of customer information.",
    },
    {
      icon: Lock,
      title: "Secure Access",
      description:
        "Customer information is stored on secure servers with appropriate security measures.",
    },
    {
      icon: Database,
      title: "Data Usage",
      description:
        "Information may be used for verification, banking services, analytics, and service improvements.",
    },
    {
      icon: RefreshCw,
      title: "Policy Updates",
      description:
        "Any changes to the Privacy Policy will be published on this page.",
    },
  ];

  const policySections = [
    {
      title: "Privacy Commitment",
      content:
        "The Bank is committed to protecting the privacy of personal information of its customers using the Mobile Banking Application available on Android and iOS platforms.",
    },
    {
      title: "Information Collection",
      content:
        "The Bank does not collect personal information merely because a customer visits, browses, or uses the mobile application. Customers may voluntarily provide information whenever required for banking services.",
    },
    {
      title: "Use of Customer Information",
      content:
        "Customer information may be used for customer verification, providing banking products and services, personalization of services, statistical analysis, marketing activities, credit assessment, and improving customer experience.",
    },
    {
      title: "Statistical Information",
      content:
        "The Bank may create statistical information and reports that do not contain personally identifiable customer information. Such information may be used for analysis and service enhancement purposes.",
    },
    {
      title: "Disclosure & Confidentiality",
      content:
        "The Bank maintains strict confidentiality of customer information and processes data only for authorized banking purposes in accordance with applicable laws and regulations.",
    },
    {
      title: "Security Measures",
      content:
        "Customer information is stored on secure servers protected by appropriate security controls. The Bank implements reasonable measures to safeguard information and prevent unauthorized access.",
    },
    {
      title: "Customer Responsibilities",
      content:
        "Customers are responsible for maintaining the confidentiality of their username, password, passcode, OTPs, and other login credentials. These details should never be shared with anyone.",
    },
    {
      title: "Policy Updates",
      content:
        "Any future changes to this Privacy Policy will be published on this page. Customers are encouraged to review the policy periodically to stay informed of updates.",
    },
  ];

  return (
    <div className="min-h-screen selection:bg-[#C9A24B]/30 selection:text-[#0A2342]">
      <PageHero
        image={headerbanner}
        eyebrow="Privacy & Security"
        title="Mobile Application Privacy Policy"
        description="Learn how we collect, use, protect, and safeguard your information while using our Mobile Banking Application."
        parent={{ label: 'About Us', path: '/about' }}
      />

      {/* Highlights */}
      <section className="pt-16 md:pt-24 pb-12 md:pb-16">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {highlights.map((item, index) => {
              const Icon = item.icon;

              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.08 }}
                  whileHover={{ y: -4 }}
                  className="group relative bg-white rounded-sm border border-[#0A2342]/10 p-6 md:p-7 overflow-hidden transition-all duration-300 hover:border-[#C9A24B]/50 hover:shadow-[0_30px_60px_-34px_rgba(10,35,66,0.55)]"
                >
                  <span className="absolute left-0 top-0 h-[2px] w-0 bg-[#C9A24B] transition-all duration-500 group-hover:w-full" />
                  <div className="w-12 h-12 rounded-full border border-[#C9A24B]/60 flex items-center justify-center mb-6 transition-colors duration-300 group-hover:bg-[#0A2342] group-hover:border-[#0A2342]">
                    <Icon strokeWidth={1.4} className="w-5 h-5 text-[#A07C2C] transition-colors duration-300 group-hover:text-[#C9A24B]" />
                  </div>

                  <h3 className={`${serif} text-xl font-medium text-[#0A2342] mb-2.5`}>
                    {item.title}
                  </h3>

                  <p className="text-slate-600 text-sm leading-relaxed">
                    {item.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Policy Content: contents list on the left jumps to each numbered section */}
      <section className="pb-12 md:pb-16">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-4 lg:sticky lg:top-28">
              <SectionHeading eyebrow="The Policy" title="How We Handle Your Information" />

              <nav aria-label="Policy sections" className="hidden lg:block mt-8 border-l border-[#0A2342]/10">
                {policySections.map((section, index) => (
                  <a
                    key={index}
                    href={`#policy-${index + 1}`}
                    aria-current={activeSection === index ? 'true' : undefined}
                    className={`flex items-baseline gap-3 -ml-px border-l-2 pl-4 py-2 text-sm transition-colors ${
                      activeSection === index
                        ? 'border-[#C9A24B] text-[#0A2342] font-semibold'
                        : 'border-transparent text-slate-500 hover:text-[#0A2342] hover:border-[#C9A24B]/50'
                    }`}
                  >
                    <span className={`${serif} text-xs tabular-nums ${activeSection === index ? 'text-[#A07C2C]' : 'text-slate-400'}`}>
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    {section.title}
                  </a>
                ))}
              </nav>
            </div>

            <div className="lg:col-span-8 bg-white rounded-sm border border-[#0A2342]/10 divide-y divide-[#0A2342]/10 px-5 md:px-9">
              {policySections.map((section, index) => (
                <motion.div
                  key={index}
                  id={`policy-${index + 1}`}
                  data-policy-index={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="scroll-mt-28 lg:scroll-mt-32 py-6 md:py-7"
                >
                  <h2 className={`${serif} flex items-baseline gap-4 md:gap-5 text-xl md:text-2xl font-medium text-[#0A2342] mb-2.5`}>
                    <span className="flex-shrink-0 w-7 md:w-9 text-lg md:text-xl text-[#C9A24B] tabular-nums">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    {section.title}
                  </h2>

                  <p className="text-slate-600 leading-relaxed pl-11 md:pl-14 max-w-prose">
                    {section.content}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Security Notice */}
      <section className="pb-12 md:pb-16">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="flex gap-4 md:gap-5 border-l-2 border-[#C9A24B] bg-[#C9A24B]/10 px-6 py-6 md:px-8 md:py-7 rounded-r-sm">
            <Lock strokeWidth={1.4} className="w-6 h-6 text-[#A07C2C] flex-shrink-0 mt-0.5" />
            <div>
              <h3 className={`${serif} text-xl font-medium text-[#0A2342] mb-2`}>
                Important Security Notice
              </h3>

              <p className="text-slate-700 leading-relaxed">
                Never share your username, password, OTP, passcode, or other
                banking credentials with anyone. The Bank will never ask for such
                information through phone calls, SMS, email, or social media.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Support Section */}
      <section className="pb-16 md:pb-24">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="relative bg-[#0A2342] text-white rounded-sm px-7 py-12 md:px-16 md:py-16 overflow-hidden">
            <div className="absolute -bottom-56 left-1/2 -translate-x-1/2 w-[44rem] h-[28rem] rounded-full bg-[#C9A24B]/10 blur-3xl pointer-events-none" />
            <div className="absolute inset-3 md:inset-4 border border-[#C9A24B]/30 rounded-sm pointer-events-none" />
            <div className="relative">
              <span className="block w-12 h-px bg-[#C9A24B] mx-auto mb-7" />
              <h2 className={`${serif} text-3xl md:text-4xl font-medium text-center mb-10 md:mb-12`}>
                Need Assistance?
              </h2>

              <div className="grid md:grid-cols-3 gap-8 md:gap-0 md:divide-x divide-white/15">
                <div className="flex gap-4 md:px-8 md:first:pl-0">
                  <Mail strokeWidth={1.4} className="w-6 h-6 text-[#C9A24B] flex-shrink-0" />

                  <div>
                    <h4 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E2C582] mb-2">Email</h4>
                    <a href="mailto:support@gandhicub.com" className="text-slate-100 hover:text-[#E2C582] transition-colors break-all">support@gandhicub.com</a>
                  </div>
                </div>

                <div className="flex gap-4 md:px-8">
                  <Phone strokeWidth={1.4} className="w-6 h-6 text-[#C9A24B] flex-shrink-0" />

                  <div>
                    <h4 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E2C582] mb-2">Phone</h4>
                    <a href="tel:9440936688" className="text-slate-100 hover:text-[#E2C582] transition-colors">9440936688</a>
                  </div>
                </div>

                <div className="flex gap-4 md:px-8 md:last:pr-0">
                  <MapPin strokeWidth={1.4} className="w-6 h-6 text-[#C9A24B] flex-shrink-0" />

                  <div>
                    <h4 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E2C582] mb-2">Address</h4>
                    <p className="text-slate-100 leading-relaxed">
                      Door No. 29-36-21,
                      <br />
                      Museum Road, Governorpet,
                      <br />
                      Vijayawada, Andhra Pradesh - 520002,
                      <br />
                      India
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
