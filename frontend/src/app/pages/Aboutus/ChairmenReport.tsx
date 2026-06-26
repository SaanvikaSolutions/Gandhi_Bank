import { motion } from "motion/react";
import galleryBanner from "../../../assets/headerbanner.jpg";
import { Download, UserCircle } from "lucide-react";
import chaimenimg from "../../../assets/Management/mouli.png"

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
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="relative h-[350px] md:h-[450px] flex items-center justify-center">
        <div className="absolute inset-0">
          <img
            src={galleryBanner}
            alt="Chairman Report"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-[#0A2342]/80"></div>
        </div>

        <div className="relative z-10 text-center text-white px-4">
          <motion.h1
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-6xl font-bold uppercase mb-4"
          >
            {chairmanData.title}
          </motion.h1>

          <p className="max-w-3xl mx-auto text-lg text-gray-200">
            {chairmanData.description}
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        {/* Heading */}
        <div className="text-center mb-14">
          

          <h2 className="text-4xl font-bold text-[#0A2342] mb-4">
            {chairmanData.title}
          </h2>
            <div className="w-20 h-1 bg-[#EAB308] mx-auto mb-4"></div>
          <p className="max-w-3xl mx-auto text-gray-600">
            View and download Chairman Reports for different financial years.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Chairman Profile */}
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-200 h-fit">
            <div className="bg-[#0A2342] p-8 text-center">
            {
                chairmanData.chairman.image ?
                (
                    <img src={chaimenimg} alt="chairmen-img"  className="w-100 h-100 object-cover  mx-auto"/>
                ):
                (
                <UserCircle
                size={90}
                className="mx-auto text-[#EAB308]"
              />

                )
            }
             
              <h3 className="text-white text-2xl font-semibold mt-4 uppercase">
                {chairmanData.chairman.name}
              </h3>

              <p className="text-[#EAB308] italic uppercase ">
                {chairmanData.chairman.designation}
              </p>
            </div>

            <div className="p-6 text-gray-600 space-y-2">
              <p>{chairmanData.chairman.organization}</p>
              <p>{chairmanData.chairman.city}</p>
              <p>{chairmanData.chairman.state}</p>
              <p>{chairmanData.chairman.country}</p>
            </div>
          </div>

          {/* Reports */}
          <div className="lg:col-span-2 space-y-6">
            {chairmanData.reports.map((report, index) => (
              <motion.div
                key={index}
                whileHover={{ y: -5 }}
                className="group bg-white rounded-2xl shadow-lg border border-gray-200 p-8 hover:shadow-2xl transition-all duration-300"
              >
                <div className="flex items-center gap-4 mb-6">
                  <div className="bg-[#0A2342] group-hover:bg-[#EAB308] p-4 rounded-xl transition-all duration-300">
                    <Download
                      size={32}
                      className="text-white group-hover:text-[#0A2342] transition-all duration-300"
                    />
                  </div>

                  <div>
                    <h3 className="text-2xl font-bold text-[#0A2342]">
                      {report.year}
                    </h3>

                    <p className="text-gray-500">
                      {report.subtitle}
                    </p>
                  </div>
                </div>

                <p className="text-gray-600 leading-8 mb-6">
                  {report.summary}
                </p>

                <a
                  href={report.pdf}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#0A2342] text-white px-6 py-3 rounded-lg hover:bg-[#EAB308] hover:text-[#0A2342] transition-all duration-300 font-semibold"
                >
                  <Download size={18} />
                  Download Report
                </a>
              </motion.div>
            ))}

            {/* Chairman Message */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8">
              <h3 className="text-2xl font-bold text-[#0A2342] mb-3">
                Chairman's Message
              </h3>

              <div className="w-16 h-1 bg-[#EAB308] mb-6"></div>

              {chairmanData.message.map((paragraph, index) => (
                <p
                  key={index}
                  className="text-gray-600 leading-8 mb-4"
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}