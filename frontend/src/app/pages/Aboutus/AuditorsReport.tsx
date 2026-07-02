import { useState, useEffect } from "react";
import { motion } from "motion/react";
import {
  FileText,
  Download,
  CalendarDays,
  Building2,
  ShieldCheck,
  Info,
  Loader2,
} from "lucide-react";
import { getAuditorsReports } from "../../../services/auditorsReportService";

import headerbanner from "../../../assets/headerbanner.jpg";

export default function AuditorsReport() {
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadReports() {
      try {
        const res = await getAuditorsReports();
        setReports(res.data.data || []);
      } catch (error) {
        console.error("Failed to load auditor reports:", error);
      } finally {
        setLoading(false);
      }
    }
    loadReports();
  }, []);

  const latestReport = reports[0];

  return (
    <div className="min-h-screen bg-slate-50">

      {/* Hero */}
      <section className="relative h-[320px] md:h-[450px] flex items-center justify-center">

        <img
          src={headerbanner}
          className="absolute inset-0 w-full h-full object-cover"
          alt=""
        />

        <div className="absolute inset-0 bg-[#07162B]/70" />

        <div className="relative z-10 text-center text-white max-w-4xl px-4">

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="uppercase tracking-[5px] text-[#D8B25C] mb-4"
          >
            Financial Transparency
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-bold"
          >
            Independent Auditor's Reports
          </motion.h1>

          <p className="mt-6 text-lg text-gray-200">
            Access statutory audit reports and financial disclosures
            published by The Gandhi Cooperative Urban Bank Ltd.
            in accordance with regulatory requirements.
          </p>

        </div>

      </section>

      {/* Overview */}

      <section className="py-16">

        <div className="max-w-7xl mx-auto px-4">

          <div className="bg-white rounded-3xl shadow-lg p-8">

            <div className="flex items-center gap-3 mb-5">

              <ShieldCheck className="text-[#0A2342]" size={32} />

              <h2 className="text-2xl font-bold text-[#0A2342]">
                About the Audit Reports
              </h2>

            </div>

            <p className="text-gray-700 leading-8">
              The Independent Auditor's Report provides an independent opinion
              on the Bank's financial statements for each financial year.
              These reports are prepared by statutory auditors in accordance
              with the Banking Regulation Act, RBI guidelines and applicable
              accounting standards. The reports are published to ensure
              transparency, accountability and regulatory compliance.
            </p>

          </div>

        </div>

      </section>

      {/* Reports */}

      <section className="pb-16">

        <div className="max-w-7xl mx-auto px-4">

          <div className="bg-white rounded-3xl shadow-lg overflow-hidden">

            <div className="bg-[#0A2342] text-white px-8 py-5">

              <h2 className="text-2xl font-semibold">
                Audit Reports
              </h2>

            </div>

            <div className="overflow-x-auto">

              <table className="w-full">

                <thead className="bg-gray-100">

                  <tr className="text-left">

                    <th className="p-5">Financial Year</th>
                    <th className="p-5">Report</th>
                    <th className="p-5">Published</th>
                    <th className="p-5">Size</th>
                    <th className="p-5 text-center">Download</th>

                  </tr>

                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="p-10 text-center">
                        <div className="flex items-center justify-center gap-2 text-gray-500">
                          <Loader2 className="animate-spin text-[#0A2342]" size={24} />
                          <span>Loading audit reports...</span>
                        </div>
                      </td>
                    </tr>
                  ) : reports.length > 0 ? (
                    reports.map((report, index) => (
                      <tr
                        key={report._id || index}
                        className="border-t hover:bg-gray-50"
                      >
                        <td className="p-5 font-medium">
                          {report.year}
                        </td>
                        <td className="p-5">
                          {report.title}
                        </td>
                        <td className="p-5">
                          <div className="flex items-center gap-2">
                            <CalendarDays size={18} />
                            {report.published}
                          </div>
                        </td>
                        <td className="p-5">
                          {report.fileSize || report.size || "N/A"}
                        </td>
                        <td className="p-5 text-center">
                          <a
                            href={report.fileUrl || report.file}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 bg-[#0A2342] text-white px-4 py-2 rounded-lg hover:bg-[#143B6D]"
                          >
                            <Download size={18} />
                            PDF
                          </a>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="p-10 text-center text-gray-400">
                        No auditor reports available at this time.
                      </td>
                    </tr>
                  )}
                </tbody>

              </table>

            </div>

          </div>

        </div>

      </section>

      {/* Information */}

      <section className="pb-16">

        <div className="max-w-7xl mx-auto px-4">

          <div className="grid md:grid-cols-2 gap-8">

            <div className="bg-white rounded-3xl shadow-lg p-8">

              <div className="flex items-center gap-3 mb-6">

                <Building2 className="text-[#0A2342]" />

                <h3 className="text-xl font-bold text-[#0A2342]">
                  Audit Information
                </h3>

              </div>

              <div className="space-y-5">

                <div className="flex justify-between border-b pb-3">
                  <span className="text-gray-500">Audit Firm</span>
                  <strong>Garre & Co.</strong>
                </div>

                <div className="flex justify-between border-b pb-3">
                  <span className="text-gray-500">Firm Registration</span>
                  <strong>002460S</strong>
                </div>

                <div className="flex justify-between border-b pb-3">
                  <span className="text-gray-500">Partner</span>
                  <strong>Raghava Gupta Garre</strong>
                </div>

                <div className="flex justify-between border-b pb-3">
                  <span className="text-gray-500">Membership No.</span>
                  <strong>021797</strong>
                </div>

                <div className="flex justify-between border-b pb-3">
                  <span className="text-gray-500">Audit Period</span>
                  <strong>FY 2024-25</strong>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-500">Audit Date</span>
                  <strong>31 May 2025</strong>
                </div>

              </div>

            </div>

            <div className="bg-[#0A2342] rounded-3xl text-white p-8">

              <div className="flex items-center gap-3 mb-6">

                <Info />

                <h3 className="text-xl font-bold">
                  Important Notice
                </h3>

              </div>

              <p className="leading-8 text-gray-200">
                The audit reports available on this page are official
                statutory documents published by The Gandhi Cooperative
                Urban Bank Ltd. These reports are provided for information,
                transparency and regulatory compliance. Users are advised
                to refer to the latest financial year report for the most
                current audited financial information.
              </p>

            </div>

          </div>

        </div>

      </section>

      {/* Download */}
      {latestReport && (
        <section className="pb-24">
          <div className="max-w-7xl mx-auto px-4">
            <div className="bg-white rounded-3xl shadow-lg text-center py-14">
              <FileText
                className="mx-auto text-[#0A2342] mb-5"
                size={50}
              />
              <h2 className="text-3xl font-bold text-[#0A2342]">
                Latest Audit Report
              </h2>
              <p className="text-gray-600 mt-3 mb-8">
                Download the latest Independent Auditor's Report
                for the financial year {latestReport.year}.
              </p>
              <a
                href={latestReport.fileUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-3 bg-[#0A2342] hover:bg-[#143B6D] text-white px-8 py-4 rounded-xl text-lg font-medium"
              >
                <Download size={22} />
                Download Report (PDF)
              </a>
            </div>
          </div>
        </section>
      )}

    </div>
  );
}