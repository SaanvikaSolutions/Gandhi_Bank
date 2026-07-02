import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { FileText, Download, ShieldCheck, Loader2 } from "lucide-react";
import { getAnnualReports } from "../../services/annualReportService";
import annualReportBanner from "../../assets/headerbanner.jpg"; // Update your image path

export default function AnnualReports() {
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadReports() {
      try {
        const res = await getAnnualReports();
        setReports(res.data.data || []);
      } catch (error) {
        console.error("Failed to load annual reports:", error);
      } finally {
        setLoading(false);
      }
    }
    loadReports();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="relative h-[350px] md:h-[500px] flex items-center justify-center">
        <div className="absolute inset-0">
          <img
            src={annualReportBanner}
            alt="Annual Reports"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-[#0A2342]/70"></div>
        </div>

        <div className="relative z-10 text-center text-white px-4">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="uppercase tracking-[4px] text-[#C9A24B] mb-4"
          >
            Financial Reports
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-bold mb-4"
          >
            Annual Reports
          </motion.h1>

          <p className="max-w-3xl mx-auto text-lg text-gray-200">
            Explore the Bank's annual financial statements, performance reports,
            and regulatory disclosures.
          </p>
        </div>
      </section>

      {/* About Section */}
      <section className="py-16">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-[#0A2342] mb-4">
            Annual Financial Statements
          </h2>

          <p className="text-gray-600 leading-relaxed">
            Annual Reports provide a comprehensive overview of the Bank's
            financial performance, balance sheet position, operational
            achievements, and regulatory compliance for the financial year.
          </p>
        </div>
      </section>

      {/* Report Cards */}
      <section className="pb-16">
        <div className="max-w-7xl mx-auto px-4">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-gray-500 gap-2">
              <Loader2 className="animate-spin text-[#0A2342]" size={36} />
              <p className="text-lg">Loading annual reports...</p>
            </div>
          ) : reports.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {reports.map((report, index) => (
                <motion.div
                  key={report._id || index}
                  whileHover={{ y: -5 }}
                  className="bg-white rounded-2xl shadow-lg overflow-hidden flex flex-col justify-between animate-fadeIn"
                >
                  <div>
                    <div className="bg-[#0A2342] text-white p-6">
                      <div className="flex items-center gap-3">
                        <FileText className="w-8 h-8 text-[#C9A24B]" />
                        <h3 className="text-2xl font-bold">{report.year}</h3>
                      </div>
                    </div>

                    <div className="p-6">
                      <h4 className="text-xl font-semibold text-[#0A2342] mb-3">
                        {report.title}
                      </h4>
                      <p className="text-gray-600 mb-6 text-sm">
                        {report.description}
                      </p>
                    </div>
                  </div>

                  <div className="p-6 pt-0 flex justify-between items-center mt-auto">
                    <a
                      href={report.fileUrl || report.pdf}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 bg-[#C9A24B] text-white px-5 py-3 rounded-lg hover:bg-[#b38f3f] transition text-sm font-semibold"
                    >
                      <Download size={16} />
                      View Report
                    </a>
                    {(report.fileSize || report.size) && (
                      <span className="text-xs text-gray-400 font-mono">
                        {report.fileSize || report.size}
                      </span>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 text-gray-400">
              <p className="text-lg font-medium">No annual reports available at this time.</p>
            </div>
          )}
        </div>
      </section>

      {/* Transparency Notice */}
      <section className="pb-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="border-l-4 border-green-500 bg-green-50 p-6 rounded-r-xl">
            <div className="flex items-start gap-3">
              <ShieldCheck className="text-green-600 mt-1" />

              <div>
                <h3 className="font-bold text-lg mb-2">
                  Financial Transparency
                </h3>

                <p className="text-gray-700">
                  The Bank publishes annual reports to ensure transparency,
                  accountability, and compliance with applicable banking
                  regulations. These reports provide stakeholders with a clear
                  understanding of the Bank's financial position and
                  performance.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}