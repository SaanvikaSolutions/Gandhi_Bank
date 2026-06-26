import { motion } from "motion/react";
import galleryBanner from "../../../assets/headerbanner.jpg";
import { FileText, Download, Calendar, BarChart3 } from "lucide-react";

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
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="relative h-[350px] md:h-[450px] flex items-center justify-center">
        <div className="absolute inset-0">
          <img
            src={galleryBanner}
            alt="Financial Statements"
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
            Financial Statements
          </motion.h1>

          <p className="max-w-3xl mx-auto text-lg text-gray-200">
            Access our annual financial statements and reports to gain
            insights into the bank's financial performance, transparency,
            growth, and regulatory compliance.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        {/* Section Heading */}
        <div className="mb-12">
          {/* <div className="w-16 h-6 border-l-4 border-t-4 border-yellow-500 mb-4"></div> */}

          <h2 className="text-4xl font-bold text-[#0A2342]">
            Annual Financial Reports
          </h2>

          <div className="w-20 h-1 bg-yellow-500 mt-3 mb-5"></div>

          <p className="text-gray-600 max-w-3xl">
            Explore and download our audited financial statements for
            different financial years. These reports provide detailed
            information on the bank's assets, liabilities, income,
            expenditures, and overall financial position.
          </p>
        </div>

        {/* Statistics Cards */}
        {/* <div className="grid md:grid-cols-3 gap-6 mb-14">
          <div className="bg-white rounded-xl shadow-md p-6 border-t-4 border-[#0A2342]">
            <FileText size={40} className="text-[#0A2342] mb-4" />
            <h3 className="text-3xl font-bold text-[#0A2342]">10+</h3>
            <p className="text-gray-600 mt-2">
              Financial Reports Available
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border-t-4 border-[#0A2342]">
            <BarChart3 size={40} className="text-[#0A2342] mb-4" />
            <h3 className="text-3xl font-bold text-[#0A2342]">100%</h3>
            <p className="text-gray-600 mt-2">
              Audited Statements
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border-t-4 border-[#0A2342]">
            <Calendar size={40} className="text-[#0A2342] mb-4" />
            <h3 className="text-3xl font-bold text-[#0A2342]">
              FY 2023-24
            </h3>
            <p className="text-gray-600 mt-2">
              Latest Available Report
            </p>
          </div>
        </div> */}

        {/* Financial Statements Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {statements.map((report, index) => (
            <motion.div
                key={index}
                whileHover={{ y: -5 }}
                className="group bg-white hover:bg-[#0A2342] rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden"
                >
              <div className="bg-[#0A2342] group-hover:bg-[#EAB308] p-6 text-white transition-all duration-300">
                <FileText size={40}  className="text-white transition-all duration-300 group-hover:text-[#0A2342]"  />
              </div>

              <div className="p-6">
                <h3 className="text-2xl font-bold text-[#0A2342] group-hover:text-white mb-2 transition-all duration-300">
                  {report.year}
                </h3>

                <p className="text-gray-600 group-hover:text-gray-200 mb-6 transition-all duration-300">
                  {report.title}
                </p>

                <div className="flex gap-3">
                  <a
                    href={report.pdf}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 text-center bg-[#0A2342] group-hover:bg-yellow-500 text-white py-2.5 rounded-lg transition-all duration-300"
                  >
                    View
                  </a>

                  <a
                    href={report.pdf}
                    download
                    className="p-2.5 border border-gray-300 text-gray-700 group-hover:border-white group-hover:text-white rounded-lg transition-all duration-300 hover:bg-gray-100 group-hover:hover:bg-white/10"
                  >
                    <Download size={20} />
                  </a>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}