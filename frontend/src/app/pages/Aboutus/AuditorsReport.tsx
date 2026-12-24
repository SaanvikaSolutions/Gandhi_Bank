import { DocumentVerification } from "../../components/common/DocumentVerification";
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
import { PageHero, SectionHeading, serif } from '../../components/common/PageHero';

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
    <div className="min-h-screen selection:bg-brand-gold/30 selection:text-brand-navy">

      <PageHero
        image={headerbanner}
        eyebrow="Financial Transparency"
        title="Independent Auditor's Reports"
        description="Access statutory audit reports and financial disclosures published by The Gandhi Cooperative Urban Bank Ltd. in accordance with regulatory requirements."
        parent={{ label: 'About Us', path: '/about' }}
      />

      {/* Overview */}
      <section className="pt-16 md:pt-28 pb-12 md:pb-16">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-14 items-start">
            <div className="lg:col-span-5">
              <span className="inline-flex items-center gap-3 text-brand-gold-dark font-semibold uppercase tracking-[0.12em] text-sm mb-5">
                <span className="w-10 h-px bg-brand-gold" />
                Overview
              </span>
              <h2 className={`${serif} flex items-start gap-4 text-3xl md:text-[2.6rem] font-medium text-brand-navy leading-[1.2]`}>
                About the Audit Reports
              </h2>
            </div>

            <div className="lg:col-span-7 flex gap-5">
              <ShieldCheck strokeWidth={1.3} className="hidden sm:block text-brand-gold-dark flex-shrink-0 mt-1" size={34} />
              <p className="text-slate-600 text-base md:text-lg leading-relaxed">
                The Independent Auditor's Report provides an independent opinion
                on the Bank's financial statements for each financial year.
                These reports are prepared by statutory auditors in accordance
                with the Banking Regulation Act, RBI guidelines and applicable
                accounting standards. The reports are published to ensure
                transparency, accountability and regulatory compliance.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Reports */}
      <section className="pb-12 md:pb-16">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="relative bg-white rounded-sm border border-brand-navy/10 overflow-hidden shadow-[0_30px_70px_-40px_rgba(10,35,66,0.45)]">
            <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-brand-gold via-brand-gold-pale to-brand-gold" />

            <div className="px-6 md:px-8 pt-8 pb-6">
              <h2 className={`${serif} text-2xl md:text-3xl font-medium text-brand-navy`}>
                Audit Reports
              </h2>
            </div>

            <div className="overflow-x-auto">
              <table className={`w-full text-sm md:text-base ${reports.length > 0 ? 'min-w-[640px]' : ''}`}>

                <thead className={reports.length > 0 ? '' : 'hidden md:table-header-group'}>
                  <tr className="text-left bg-brand-navy text-sm font-semibold uppercase tracking-[0.12em] text-brand-gold-light">
                    <th className="px-6 md:px-8 py-4 font-semibold">Financial Year</th>
                    <th className="px-6 md:px-8 py-4 font-semibold">Report</th>
                    <th className="px-6 md:px-8 py-4 font-semibold">Published</th>
                    <th className="px-6 md:px-8 py-4 font-semibold">Size</th>
                    <th className="px-6 md:px-8 py-4 font-semibold text-center">Download</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="p-12 text-center">
                        <div className="flex items-center justify-center gap-2 text-slate-500">
                          <Loader2 className="animate-spin text-brand-gold" size={24} />
                          <span>Loading audit reports...</span>
                        </div>
                      </td>
                    </tr>
                  ) : reports.length > 0 ? (
                    reports.map((report, index) => (
                      <tr
                        key={report._id || index}
                        className="border-t border-brand-navy/10 text-slate-700 transition-colors hover:bg-brand-gold/[0.08]"
                      >
                        <td className={`${serif} px-6 md:px-8 py-5 text-lg font-medium text-brand-navy whitespace-nowrap`}>
                          {report.year}
                        </td>
                        <td className="px-6 md:px-8 py-5">
                          {report.title}
                        </td>
                        <td className="px-6 md:px-8 py-5 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <CalendarDays strokeWidth={1.5} size={17} className="text-brand-gold-dark" />
                            {report.published}
                          </div>
                        </td>
                        <td className="px-6 md:px-8 py-5 whitespace-nowrap tabular-nums">
                          {report.fileSize || report.size || "N/A"}
                        </td>
                        <td className="px-6 md:px-8 py-5 text-center">
                          <a
                            href={report.fileUrl || report.file}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 bg-brand-navy text-white px-4 py-2.5 rounded-sm text-sm font-semibold uppercase tracking-[0.12em] hover:bg-brand-gold hover:text-brand-navy transition-colors"
                          >
                            <Download size={16} />
                            PDF
                          </a>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="px-6 py-14 text-center text-slate-500">
                        <FileText strokeWidth={1.2} className="mx-auto text-brand-gold mb-4" size={36} />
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
      <section className="pb-16 md:pb-24">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="grid md:grid-cols-2 gap-5 md:gap-8">

            <div className="bg-white rounded-sm border border-brand-navy/10 p-7 md:p-10">
              <div className="flex items-center gap-4 mb-7">
                <div className="w-12 h-12 flex-shrink-0 rounded-full border border-brand-gold/60 flex items-center justify-center">
                  <Building2 strokeWidth={1.4} size={20} className="text-brand-gold-dark" />
                </div>
                <h3 className={`${serif} text-2xl font-medium text-brand-navy`}>
                  Audit Information
                </h3>
              </div>

              <div className="divide-y divide-brand-navy/10 text-sm md:text-base">
                <div className="flex justify-between gap-4 py-3.5">
                  <span className="text-slate-500">Audit Firm</span>
                  <strong className="font-semibold text-brand-navy text-right">Garre & Co.</strong>
                </div>

                <div className="flex justify-between gap-4 py-3.5">
                  <span className="text-slate-500">Firm Registration</span>
                  <strong className="font-semibold text-brand-navy text-right">002460S</strong>
                </div>

                <div className="flex justify-between gap-4 py-3.5">
                  <span className="text-slate-500">Partner</span>
                  <strong className="font-semibold text-brand-navy text-right">Raghava Gupta Garre</strong>
                </div>

                <div className="flex justify-between gap-4 py-3.5">
                  <span className="text-slate-500">Membership No.</span>
                  <strong className="font-semibold text-brand-navy text-right">021797</strong>
                </div>

                <div className="flex justify-between gap-4 py-3.5">
                  <span className="text-slate-500">Audit Period</span>
                  <strong className="font-semibold text-brand-navy text-right">FY 2024-25</strong>
                </div>

                <div className="flex justify-between gap-4 pt-3.5">
                  <span className="text-slate-500">Audit Date</span>
                  <strong className="font-semibold text-brand-navy text-right">31 May 2025</strong>
                </div>
              </div>
            </div>

            <div className="relative bg-brand-navy rounded-sm text-white p-7 md:p-10 overflow-hidden">
              <div className="absolute -bottom-40 -right-32 w-[26rem] h-[26rem] rounded-full bg-brand-gold/10 blur-3xl pointer-events-none" />
              <div className="absolute inset-3 border border-brand-gold/30 rounded-sm pointer-events-none" />
              <div className="relative">
                <div className="flex items-center gap-4 mb-7">
                  <div className="w-12 h-12 flex-shrink-0 rounded-full border border-brand-gold/60 flex items-center justify-center">
                    <Info strokeWidth={1.4} size={20} className="text-brand-gold" />
                  </div>
                  <h3 className={`${serif} text-2xl font-medium`}>
                    Important Notice
                  </h3>
                </div>

                <p className="leading-relaxed text-slate-200 text-sm md:text-base">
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
        </div>
      </section>

      {/* Download */}
      {latestReport && (
        <section className="pb-16 md:pb-24">
          <div className="max-w-7xl mx-auto px-4 md:px-8">
            <div className="relative bg-white rounded-sm border border-brand-navy/10 text-center px-6 py-14 md:py-16 overflow-hidden">
              <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-brand-gold via-brand-gold-pale to-brand-gold" />
              <div className="w-16 h-16 rounded-full border border-brand-gold/60 flex items-center justify-center mx-auto mb-6">
                <FileText strokeWidth={1.3} className="text-brand-gold-dark" size={28} />
              </div>
              <h2 className={`${serif} text-3xl md:text-4xl font-medium text-brand-navy`}>
                Latest Audit Report
              </h2>
              <p className="text-slate-600 mt-4 mb-9 max-w-xl mx-auto">
                Download the latest Independent Auditor's Report
                for the financial year {latestReport.year}.
              </p>
              <a
                href={latestReport.fileUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-3 bg-brand-navy hover:bg-brand-gold hover:text-brand-navy text-white px-8 py-4 rounded-sm text-sm font-semibold uppercase tracking-[0.12em] transition-colors"
              >
                <Download size={18} />
                Download Report (PDF)
              </a>
            </div>
          </div>
        </section>
      )}

      <DocumentVerification category="auditors-reports" />
    </div>
  );
}
