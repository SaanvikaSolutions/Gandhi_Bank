import { motion } from "motion/react";
import galleryBanner from "../../../assets/headerbanner.jpg";
import { FileText, Download, Calendar, BarChart3 } from "lucide-react";
import { PageHero, SectionHeading, serif } from '../../components/common/PageHero';

export function FinancialStatement() {
  const statements = [
    {
      year: "FY 2023-24",
      title: "Audited Financial Statement",
      pdf: "/pdfs/fy2023-24.pdf",
    },
    {
      year: "FY 2022-23",
      title: "Audited Financial Statement",
      pdf: "/pdfs/fy2022-23.pdf",
    },
    {
      year: "FY 2021-22",
      title: "Audited Financial Statement",
      pdf: "/pdfs/fy2021-22.pdf",
    },
    {
      year: "FY 2020-21",
      title: "Audited Financial Statement",
      pdf: "/pdfs/fy2020-21.pdf",
    },
    {
      year: "FY 2019-20",
      title: "Audited Financial Statement",
      pdf: "/pdfs/fy2019-20.pdf",
    },
    {
      year: "FY 2018-19",
      title: "Audited Financial Statement",
      pdf: "/pdfs/fy2018-19.pdf",
    },
  ];

  return (
    <div className="min-h-screen selection:bg-brand-gold/30 selection:text-brand-navy">
      <PageHero
        image={galleryBanner}
        title="Financial Statements"
        description="Access our annual financial statements and reports to gain insights into the bank's financial performance, transparency, growth, and regulatory compliance."
        parent={{ label: 'About Us', path: '/about' }}
      />

      {/* Main Content */}
      <section className="max-w-7xl mx-auto px-4 md:px-8 py-16 md:py-28">
        <SectionHeading
          eyebrow="Disclosures"
          title="Annual Financial Reports"
          description="Explore and download our audited financial statements for different financial years. These reports provide detailed information on the bank's assets, liabilities, income, expenditures, and overall financial position."
          className="mb-12 md:mb-16"
        />

        {/* Financial Statements Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
          {statements.map((report, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: Math.min(index * 0.06, 0.4) }}
              whileHover={{ y: -4 }}
              className="group relative bg-white rounded-sm border border-brand-navy/10 p-6 md:p-8 overflow-hidden transition-all duration-300 hover:border-brand-gold/50 hover:shadow-[0_30px_60px_-34px_rgba(10,35,66,0.55)]"
            >
              <span className="absolute left-0 top-0 h-[2px] w-0 bg-brand-gold transition-all duration-500 group-hover:w-full" />
              <div className="flex items-start justify-between gap-4 mb-7">
                <div className="w-12 h-12 flex-shrink-0 rounded-full border border-brand-gold/60 flex items-center justify-center transition-colors duration-300 group-hover:bg-brand-navy group-hover:border-brand-navy">
                  <FileText strokeWidth={1.4} size={20} className="text-brand-gold-dark transition-colors duration-300 group-hover:text-brand-gold" />
                </div>
                <span className="mt-1.5 text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">PDF</span>
              </div>

              <h3 className={`${serif} text-2xl md:text-3xl font-medium text-brand-navy mb-2`}>
                {report.year}
              </h3>

              <p className="text-slate-600 text-sm mb-7">
                {report.title}
              </p>

              <div className="flex gap-3">
                <a
                  href={report.pdf}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 text-center bg-brand-navy text-white py-3 rounded-sm text-sm font-semibold uppercase tracking-[0.12em] hover:bg-brand-gold hover:text-brand-navy transition-colors duration-300"
                >
                  View
                </a>

                <a
                  href={report.pdf}
                  download
                  aria-label={`Download ${report.year} ${report.title}`}
                  className="px-3.5 flex items-center border border-brand-navy/25 text-brand-navy rounded-sm hover:bg-brand-navy hover:text-white hover:border-brand-navy transition-colors duration-300"
                >
                  <Download size={18} />
                </a>
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
