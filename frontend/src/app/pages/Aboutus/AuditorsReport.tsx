import { motion } from "motion/react";
import {
  FileText,
  ShieldCheck,
  Award,
  Building2,
  ChevronDown,
} from "lucide-react";
import { useState } from "react";
import headerbanner from "../../../assets/headerbanner.jpg"
const reportSections = [
  {
    title: "Report on Financial Statements",
    content:
      "We have audited the financial statements of The Gandhi Cooperative Urban Bank Limited for the year ended 31 March 2025 including the Balance Sheet, Profit & Loss Account, Cash Flow Statement and Receipts & Payments Account.",
  },
  {
    title: "Basis for Opinion",
    content:
      "The audit was conducted in accordance with the Standards on Auditing issued by ICAI. We believe that the audit evidence obtained is sufficient and appropriate to provide a basis for our opinion.",
  },
  {
    title: "Management Responsibility",
    content:
      "Management is responsible for the preparation and fair presentation of financial statements, maintenance of internal controls and assessment of the Bank's ability to continue as a going concern.",
  },
  {
    title: "Auditor Responsibility",
    content:
      "Our responsibility is to express an opinion on the financial statements based on our audit procedures, risk assessments and evaluation of accounting policies and disclosures.",
  },
  {
    title: "Legal & Regulatory Compliance",
    content:
      "The financial statements have been prepared in accordance with the Banking Regulation Act, RBI guidelines and applicable Accounting Standards issued by ICAI.",
  },
];

export default function AuditorsReport() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
     <section className="relative h-[350px] md:h-[500px] flex items-center justify-center">
    {/* Background Image */}
    <div className="absolute inset-0">
        <img
        src={headerbanner}
        alt="Auditor Report"
        className="w-full h-full object-cover"
        />

        {/* Overlay */}
        <div className="absolute inset-0 bg-black/20"></div>
    </div>

  {/* Content */}
  <div className="relative z-10 max-w-7xl mx-auto px-4 text-center text-white">

    <motion.p
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="uppercase tracking-[4px] text-[#C9A24B] mb-4"
    >
      Financial Disclosure
    </motion.p>

    <motion.h1
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-4xl md:text-5xl font-bold mb-4"
    >
      Independent Auditor's Report
    </motion.h1>

    <p className="max-w-3xl mx-auto text-gray-200">
      Audit report for the financial year ended 31 March 2025 of
      The Gandhi Cooperative Urban Bank Limited.
    </p>

  </div>
</section>

      {/* Summary Cards */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">

            <div className="bg-white rounded-2xl shadow p-6">
              <ShieldCheck className="w-10 h-10 text-green-600 mb-4" />
              <h3 className="font-semibold mb-2">Audit Opinion</h3>
              <p className="text-gray-600 text-sm">
                True & Fair View
              </p>
            </div>

            <div className="bg-white rounded-2xl shadow p-6">
              <FileText className="w-10 h-10 text-blue-600 mb-4" />
              <h3 className="font-semibold mb-2">Financial Year</h3>
              <p className="text-gray-600 text-sm">
                FY 2024-25
              </p>
            </div>

            <div className="bg-white rounded-2xl shadow p-6">
              <Building2 className="w-10 h-10 text-purple-600 mb-4" />
              <h3 className="font-semibold mb-2">Audit Firm</h3>
              <p className="text-gray-600 text-sm">
                Garre & Co.
              </p>
            </div>

            <div className="bg-white rounded-2xl shadow p-6">
              <Award className="w-10 h-10 text-yellow-600 mb-4" />
              <h3 className="font-semibold mb-2">Bank Rating</h3>
              <p className="text-gray-600 text-sm">
                A Class
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* Opinion */}
      <section className="pb-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="bg-white rounded-3xl shadow-lg p-8">
            <h2 className="text-2xl font-bold text-[#0A2342] mb-4">
              Auditor's Opinion
            </h2>

            <p className="text-gray-700 leading-relaxed">
              In the opinion of the auditors, the financial statements
              provide a true and fair view of the financial position,
              profitability and cash flows of the Bank as at
              31 March 2025 in accordance with the Banking Regulation Act,
              RBI guidelines and applicable Accounting Standards.
            </p>
          </div>
        </div>
      </section>

      {/* Accordion */}
      <section className="pb-12">
        <div className="max-w-7xl mx-auto px-4">

          <h2 className="text-3xl font-bold text-[#0A2342] mb-8">
            Detailed Report
          </h2>

          <div className="space-y-4">
            {reportSections.map((section, index) => (
              <div
                key={index}
                className="bg-white rounded-2xl shadow overflow-hidden"
              >
                <button
                  className="w-full flex justify-between items-center p-6 text-left"
                  onClick={() =>
                    setOpenIndex(
                      openIndex === index ? null : index
                    )
                  }
                >
                  <span className="font-semibold text-lg">
                    {section.title}
                  </span>

                  <ChevronDown
                    className={`transition-transform ${
                      openIndex === index
                        ? "rotate-180"
                        : ""
                    }`}
                  />
                </button>

                {openIndex === index && (
                  <div className="px-6 pb-6 text-gray-700">
                    {section.content}
                  </div>
                )}
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* Certification */}
      <section className="pb-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="bg-white rounded-3xl shadow-lg p-8">

            <h2 className="text-2xl font-bold text-[#0A2342] mb-6">
              Audit Certification
            </h2>

            <div className="grid md:grid-cols-2 gap-4 text-gray-700">
              <p><strong>Audit Firm:</strong> Garre & Co.</p>
              <p><strong>Firm Reg. No:</strong> 002460S</p>
              <p><strong>Partner:</strong> Raghava Gupta Garre</p>
              <p><strong>Membership No:</strong> 021797</p>
              <p><strong>UDIN:</strong> 25021797BMHYNP2970</p>
              <p><strong>Date:</strong> 31-May-2025</p>
              <p><strong>Place:</strong> Vijayawada</p>
              <p><strong>Classification:</strong> A Class</p>
            </div>

          </div>
        </div>
      </section>

      {/* Download */}
      <section className="pb-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <a
            href="/auditors-report-2025.pdf"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center px-6 py-3 bg-[#0A2342] text-white rounded-xl hover:bg-[#12345e] transition"
          >
            Download Full Report
          </a>

        </div>
      </section>
    </div>
  );
}