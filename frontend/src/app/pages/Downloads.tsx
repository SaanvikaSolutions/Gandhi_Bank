import { motion } from "motion/react";
import {
  Download,
  FileText,
  Search,
  ChevronRight,
} from "lucide-react";
import {
  useEffect,
  useState,
} from "react";
import { NavLink } from "react-router-dom";
import { useScroll, useTransform } from "framer-motion";
import API from "../../api/api";
import bannerbg from "../../assets/hero-banner-bg.jpg";

export function Downloads() {
  const [searchTerm, setSearchTerm] =
    useState("");

  const [files, setFiles] =
    useState<any[]>([]);

  const [loading, setLoading] =
    useState(true);

  const { scrollY } = useScroll();
  const y = useTransform(scrollY, (value) => value * 0.3);

  useEffect(() => {
    fetchDownloads();
  }, []);

  const fetchDownloads =
    async () => {
      try {
        const res =
          await API.get(
            "/downloads"
          );

        setFiles(
          res.data.data || []
        );
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

  const filteredFiles =
    files.filter((file) =>
      file.title
        ?.toLowerCase()
        .includes(
          searchTerm.toLowerCase()
        )
    );

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[260px] md:h-[400px] overflow-hidden">
        {/* Background */}
        <motion.img
          src={bannerbg}
          alt="Downloads Banner"
          style={{ y }}
          className="absolute inset-0 w-full h-[200%] object-cover"
        />

        {/* Dark Overlay */}
        {/* <div className="absolute inset-0 bg-[#0A2342]/40 bg-gradient-to-r from-[#0A2342]/70 via-[#0A2342]/40 to-transparent" /> */}

        {/* Content */}
        <div className="relative z-10 flex flex-col items-center justify-center h-full text-white">
          <Download className="w-16 h-16 mx-auto mb-6 text-[#C9A24B]" />

          <motion.h1
            initial={{
              opacity: 0,
              y: 20,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4"
          >
            Downloads
          </motion.h1>

          <motion.p
            initial={{
              opacity: 0,
              y: 20,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              delay: 0.2,
            }}
            className="text-xl"
          >
            Forms, reports and important documents
          </motion.p>

          <div className="mt-4 flex items-center justify-center gap-2 text-white/80">
            <NavLink
              to="/"
              className="hover:text-yellow-400 transition"
            >
              Home
            </NavLink>

            <ChevronRight size={16} />

            <span className="text-yellow-400">Downloads</span>
          </div>
        </div>
      </section>

      {/* Downloads Section */}
      <section className="py-12 md:py-20">
        <div className="max-w-7xl mx-auto px-4">

          {/* Search */}
          <div className="mb-12">
            <div className="relative max-w-2xl mx-auto">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />

              <input
                type="text"
                placeholder="Search documents..."
                value={searchTerm}
                onChange={(e) =>
                  setSearchTerm(
                    e.target.value
                  )
                }
                className="w-full pl-12 pr-4 py-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C9A24B] focus:border-transparent"
              />
            </div>
          </div>

          {loading ? (
            <div className="text-center py-12 md:py-20">
              <h4>
                Loading Documents...
              </h4>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

              {filteredFiles.length >
                0 ? (
                filteredFiles.map(
                  (
                    file,
                    index
                  ) => (
                    <motion.div
                      key={
                        file._id
                      }
                      initial={{
                        opacity: 0,
                        y: 20,
                      }}
                      whileInView={{
                        opacity: 1,
                        y: 0,
                      }}
                      viewport={{
                        once: true,
                      }}
                      transition={{
                        delay:
                          index *
                          0.05,
                      }}
                      className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow"
                    >
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                          <FileText className="w-6 h-6 text-blue-600" />
                        </div>

                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900 mb-1">
                            {
                              file.title
                            }
                          </h3>

                          <p className="text-sm text-gray-500 mb-1">
                            {
                              file.category
                            }
                          </p>

                          <p className="text-xs text-gray-400">
                            {file.fileSize}
                          </p>
                        </div>
                      </div>

                      <a
                        href={file.fileUrl && file.fileUrl.startsWith("http") ? file.fileUrl : `http://localhost:5000${file.fileUrl}`}
                        target="_blank"
                        rel="noreferrer"
                        download
                        className="mt-4 w-full px-4 py-2 bg-[#C9A24B] text-white rounded-lg font-semibold hover:bg-[#0A2342] transition-colors flex items-center justify-center gap-2"
                      >
                        <Download className="w-4 h-4" />
                        Download
                      </a>
                    </motion.div>
                  )
                )
              ) : (
                <div className="col-span-3 text-center py-10">
                  <h4 className="text-gray-500">
                    No Documents
                    Found
                  </h4>
                </div>
              )}

            </div>
          )}
        </div>
      </section>
    </div>
  );
}