import { DocumentVerification } from "../components/common/DocumentVerification";
import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { FileText, Download, ShieldCheck, Loader2 } from "lucide-react";
import { getAnnualReports } from "../../services/annualReportService";
import annualReportBanner from "../../assets/headerbanner.jpg"; // Update your image path
import { PageHero, SectionHeading, serif } from "../components/common/PageHero";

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
    <div className="min-h-screen selection:bg-brand-gold/30 selection:text-brand-navy">
      {/* Hero Section */}
      <PageHero
        image={annualReportBanner}
        eyebrow="Financial Reports"
        title="Annual Reports"
        description="Explore the Bank's annual financial statements, performance reports, and regulatory disclosures."
        parent={{ label: 'Investor Info' }}
      />

      {/* About Section */}
      <section className="pt-16 md:pt-28 pb-12 md:pb-16">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <SectionHeading
            align="center"
            eyebrow="Disclosures"
            title="Annual Financial Statements"
            description="Annual Reports provide a comprehensive overview of the Bank's financial performance, balance sheet position, operational achievements, and regulatory compliance for the financial year."
          />
        </div>
      </section>

      {/* Report Cards */}
      <section className="pb-12 md:pb-16">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-500 gap-3">
              <Loader2 className="animate-spin text-brand-gold" size={36} />
              <p>Loading annual reports...</p>
            </div>
          ) : reports.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
              {reports.map((report, index) => (
                <motion.div
                  key={report._id || index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: Math.min(index * 0.06, 0.4) }}
                  whileHover={{ y: -4 }}
                  className="group relative flex flex-col bg-white rounded-sm border border-brand-navy/10 p-6 md:p-8 overflow-hidden transition-all duration-300 hover:border-brand-gold/50 hover:shadow-[0_30px_60px_-34px_rgba(10,35,66,0.55)]"
                >
                  <span className="absolute left-0 top-0 h-[2px] w-0 bg-brand-gold transition-all duration-500 group-hover:w-full" />
                  <div className="flex items-start justify-between gap-4 mb-7">
                    <div className="w-12 h-12 flex-shrink-0 rounded-full border border-brand-gold/60 flex items-center justify-center transition-colors duration-300 group-hover:bg-brand-navy group-hover:border-brand-navy">
                      <FileText strokeWidth={1.4} className="w-5 h-5 text-brand-gold-dark transition-colors duration-300 group-hover:text-brand-gold" />
                    </div>
                    {(report.fileSize || report.size) && (
                      <span className="mt-1.5 text-sm font-semibold uppercase tracking-[0.12em] text-slate-500 tabular-nums">
                        {report.fileSize || report.size}
                      </span>
                    )}
                  </div>

                  <h3 className={`${serif} text-2xl md:text-3xl font-medium text-brand-navy mb-2`}>{report.year}</h3>
                  <h4 className="text-sm font-semibold uppercase tracking-[0.12em] text-brand-gold-dark mb-3">
                    {report.title}
                  </h4>
                  <p className="text-slate-600 text-sm leading-relaxed mb-7">
                    {report.description}
                  </p>

                  <a
                    href={report.fileUrl || report.pdf}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-auto inline-flex items-center justify-center gap-2.5 bg-brand-navy text-white px-6 py-3 rounded-sm text-sm font-semibold uppercase tracking-[0.12em] hover:bg-brand-gold hover:text-brand-navy transition-colors"
                  >
                    <Download size={16} />
                    View Report
                  </a>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 md:py-20 bg-white rounded-sm border border-brand-navy/10">
              <FileText strokeWidth={1.2} className="w-10 h-10 text-brand-gold mx-auto mb-4" />
              <p className="text-slate-500">No annual reports available at this time.</p>
            </div>
          )}
        </div>
      </section>

      {/* Transparency Notice */}
      <section className="pb-16 md:pb-24">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="flex gap-4 md:gap-5 border-l-2 border-brand-gold bg-brand-gold/10 px-6 py-6 md:px-8 md:py-7 rounded-r-sm">
            <ShieldCheck strokeWidth={1.4} className="w-6 h-6 text-brand-gold-dark flex-shrink-0 mt-0.5" />

            <div>
              <h3 className={`${serif} text-xl font-medium text-brand-navy mb-2`}>
                Financial Transparency
              </h3>

              <p className="text-slate-700 leading-relaxed">
                The Bank publishes annual reports to ensure transparency,
                accountability, and compliance with applicable banking
                regulations. These reports provide stakeholders with a clear
                understanding of the Bank's financial position and
                performance.
              </p>
            </div>
          </div>
        </div>
      </section>
      <DocumentVerification category="annual-reports" />
    </div>
  );
}
