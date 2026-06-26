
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

export default function MobileApplication() {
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
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="relative h-[350px] md:h-[500px] flex items-center justify-center">
        <div className="absolute inset-0">
          <img
            src={headerbanner}
            alt="Privacy Policy"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-[#0A2342]/70" />
        </div>

        <div className="relative z-10 text-center text-white px-4">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="uppercase tracking-[4px] text-[#C9A24B] mb-4"
          >
            Privacy & Security
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-bold mb-4"
          >
            Mobile Application Privacy Policy
          </motion.h1>

          <p className="max-w-3xl mx-auto text-lg text-gray-200">
            Learn how we collect, use, protect, and safeguard your information
            while using our Mobile Banking Application.
          </p>
        </div>
      </section>

      {/* Highlights */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {highlights.map((item, index) => {
              const Icon = item.icon;

              return (
                <motion.div
                  key={index}
                  whileHover={{ y: -5 }}
                  className="bg-white rounded-2xl shadow-lg p-6"
                >
                  <Icon className="w-12 h-12 text-[#C9A24B] mb-4" />

                  <h3 className="font-bold text-lg mb-2">
                    {item.title}
                  </h3>

                  <p className="text-gray-600">
                    {item.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Policy Content */}
      <section className="pb-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid gap-6">
            {policySections.map((section, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="bg-white rounded-2xl shadow-lg p-8"
              >
                <h2 className="text-2xl font-bold text-[#0A2342] mb-4">
                  {section.title}
                </h2>

                <p className="text-gray-700 leading-relaxed">
                  {section.content}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Security Notice */}
      <section className="pb-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="border-l-4 border-yellow-500 bg-yellow-50 p-6 rounded-r-xl">
            <h3 className="font-bold text-lg mb-2">
              Important Security Notice
            </h3>

            <p className="text-gray-700">
              Never share your username, password, OTP, passcode, or other
              banking credentials with anyone. The Bank will never ask for such
              information through phone calls, SMS, email, or social media.
            </p>
          </div>
        </div>
      </section>

      {/* Support Section */}
      <section className="pb-20">
        <div className="max-w-5xl mx-auto px-4">
          <div className="bg-[#0A2342] text-white rounded-3xl p-8 md:p-12">
            <h2 className="text-3xl font-bold text-center mb-10">
              Need Assistance?
            </h2>

            <div className="grid md:grid-cols-3 gap-8">
              <div className="flex gap-3">
                <Mail className="text-[#C9A24B]" />

                <div>
                  <h4 className="font-semibold mb-1">Email</h4>
                  <p>support@gandhicub.com</p>
                </div>
              </div>

              <div className="flex gap-3">
                <Phone className="text-[#C9A24B]" />

                <div>
                  <h4 className="font-semibold mb-1">Phone</h4>
                  <p>9440936688</p>
                </div>
              </div>

              <div className="flex gap-3">
                <MapPin className="text-[#C9A24B]" />

                <div>
                  <h4 className="font-semibold mb-1">Address</h4>
                  <p>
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
      </section>
    </div>
  );
}

