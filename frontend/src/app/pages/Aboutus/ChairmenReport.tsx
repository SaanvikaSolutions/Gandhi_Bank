import { motion } from "motion/react";
import galleryBanner from "../../../assets/headerbanner.jpg";
import { Download, UserCircle } from "lucide-react";
import chaimenimg from "../../../assets/Management/mouli.png"
import { PageHero, SectionHeading, serif } from '../../components/common/PageHero';

const chairmanData = {
  title: "Chairman's Report",
  description:
    "Access the Chairman's Report to learn about the bank's performance, achievements, strategic initiatives, and future vision for growth and customer service excellence.",

  chairman: {
    name: "MR. Chandra mouli ",
    designation: "Chairman",
    organization: "The Gandhi Co-operative Urban Bank Ltd.",
    city: "Vijayawada",
    state: "Andhra Pradesh - 520002",
    country: "India",
    image:chaimenimg,
  },

  reports: [
    {
      year: "Financial Year 2023-24",
      subtitle: "Chairman's Annual Report",
      pdf: "/pdfs/chairman-report-2023-24.pdf",
      summary:
        "This report provides an overview of the bank's operational performance, financial achievements, customer initiatives, governance practices, and future strategic direction during the financial year 2023-24.",
    },
    {
      year: "Financial Year 2022-23",
      subtitle: "Chairman's Annual Report",
      pdf: "/pdfs/chairman-report-2022-23.pdf",
      summary:
        "Review the achievements, growth initiatives, and strategic developments undertaken by the bank during the financial year 2022-23.",
    },
  ],

  message: [
    "We remain committed to delivering trusted banking services while maintaining financial strength and customer confidence. Our focus continues to be on sustainable growth, innovation, and creating long-term value for our customers and stakeholders.",

    "The bank continues to strengthen its position through prudent financial management, customer-centric services, technological advancements, and adherence to the highest standards of governance and compliance.",
  ],
};

export function ChairmenReport() {
  return (
    <div className="min-h-screen selection:bg-[#C9A24B]/30 selection:text-[#0A2342]">
      <PageHero
        image={galleryBanner}
        title={chairmanData.title}
        description={chairmanData.description}
        parent={{ label: 'About Us', path: '/about' }}
      />

      {/* Main Content */}
      <section className="max-w-7xl mx-auto px-4 md:px-8 py-16 md:py-28">
        <div className="grid lg:grid-cols-3 gap-10 lg:gap-14 items-start">
          {/* Chairman Profile */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative lg:sticky lg:top-32 max-w-sm mx-auto lg:max-w-none w-full md:ml-4 lg:ml-4 md:mt-4"
          >
            <div className="absolute -top-4 -left-4 w-full h-full border border-[#C9A24B]/70 rounded-sm hidden md:block" />
            <div className="relative bg-white rounded-sm border border-[#0A2342]/10 overflow-hidden shadow-[0_30px_60px_-30px_rgba(10,35,66,0.5)]">
              <div className="relative aspect-[4/5] bg-gradient-to-br from-[#0A2342] to-[#16396a]">
                {chairmanData.chairman.image ? (
                  <img src={chaimenimg} alt={chairmanData.chairman.name} className="absolute inset-0 w-full h-full object-cover object-top" />
                ) : (
                  <UserCircle strokeWidth={1} size={110} className="absolute inset-0 m-auto text-[#C9A24B]" />
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#06172d] via-[#06172d]/80 to-transparent pt-16 pb-5 px-6">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#E2C582]">
                    {chairmanData.chairman.designation}
                  </p>
                  <h3 className={`${serif} text-white text-2xl font-medium mt-1.5`}>
                    {chairmanData.chairman.name}
                  </h3>
                </div>
              </div>

              <div className="p-6 text-sm text-slate-600 space-y-1.5">
                <p className="font-semibold text-[#0A2342]">{chairmanData.chairman.organization}</p>
                <p>{chairmanData.chairman.city}</p>
                <p>{chairmanData.chairman.state}</p>
                <p>{chairmanData.chairman.country}</p>
              </div>
            </div>
          </motion.div>

          <div className="lg:col-span-2">
            {/* Chairman Message */}
            <div>
              <span className="inline-flex items-center gap-3 text-[#A07C2C] font-semibold uppercase tracking-[0.28em] text-[11px] mb-5">
                <span className="w-10 h-px bg-[#C9A24B]" />
                From the Chairman
              </span>
              <h3 className={`${serif} text-3xl md:text-[2.6rem] font-medium text-[#0A2342] leading-[1.2] mb-8`}>
                Chairman's Message
              </h3>

              {chairmanData.message.map((paragraph, index) => (
                <p
                  key={index}
                  className={
                    index === 0
                      ? `${serif} text-lg md:text-xl text-[#0A2342]/85 leading-relaxed mb-6 border-l-2 border-[#C9A24B] pl-5`
                      : "text-slate-600 leading-relaxed mb-5"
                  }
                >
                  {paragraph}
                </p>
              ))}
            </div>

            {/* Reports */}
            <div className="mt-14 md:mt-16">
              <div className="flex items-center gap-6 mb-3">
                <h2 className={`${serif} text-2xl md:text-3xl font-medium text-[#0A2342] whitespace-nowrap`}>
                  {chairmanData.title}
                </h2>
                <div className="h-px flex-grow bg-[#0A2342]/10" />
              </div>
              <p className="text-slate-600 mb-8">
                View and download Chairman Reports for different financial years.
              </p>

              <div className="space-y-5">
                {chairmanData.reports.map((report, index) => (
                  <motion.div
                    key={index}
                    whileHover={{ y: -3 }}
                    className="group relative bg-white rounded-sm border border-[#0A2342]/10 p-6 md:p-8 overflow-hidden transition-all duration-300 hover:border-[#C9A24B]/50 hover:shadow-[0_30px_60px_-34px_rgba(10,35,66,0.55)]"
                  >
                    <span className="absolute left-0 top-0 h-[2px] w-0 bg-[#C9A24B] transition-all duration-500 group-hover:w-full" />
                    <div className="flex flex-col md:flex-row md:items-start gap-5 md:gap-7">
                      <div className="w-14 h-14 flex-shrink-0 rounded-full border border-[#C9A24B]/60 flex items-center justify-center transition-colors duration-300 group-hover:bg-[#0A2342] group-hover:border-[#0A2342]">
                        <Download strokeWidth={1.4} size={22} className="text-[#A07C2C] transition-colors duration-300 group-hover:text-[#C9A24B]" />
                      </div>

                      <div className="flex-1">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A07C2C]">
                          {report.subtitle}
                        </p>
                        <h3 className={`${serif} text-xl md:text-2xl font-medium text-[#0A2342] mt-1.5 mb-3`}>
                          {report.year}
                        </h3>

                        <p className="text-slate-600 text-sm md:text-base leading-relaxed mb-6">
                          {report.summary}
                        </p>

                        <a
                          href={report.pdf}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2.5 bg-[#0A2342] text-white px-6 py-3 rounded-sm text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#C9A24B] hover:text-[#0A2342] transition-colors duration-300"
                        >
                          <Download size={16} />
                          Download Report
                        </a>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
