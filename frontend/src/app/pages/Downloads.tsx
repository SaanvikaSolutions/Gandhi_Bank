import { DocumentVerification } from "../components/common/DocumentVerification";
import { motion } from "motion/react";
import {
  Download,
  FileText,
  Search,
  X,
} from "lucide-react";
import {
  useEffect,
  useState,
} from "react";
import { useSearchParams } from "react-router-dom";
import { getDownloads } from "../../services/downloadService";
import bannerbg from "../../assets/hero-banner-bg.jpg";
import { PageHero, serif } from "../components/common/PageHero";

// Files stored on the bank's own server come back as relative paths
const fileServer = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/api\/?$/, "");

export function Downloads() {
  const [params, setParams] = useSearchParams();
  const searchTerm = params.get("search") ?? "";
  const setSearchTerm = (search: string) => setParams(search ? { search } : {}, { replace: true });

  const [files, setFiles] =
    useState<any[]>([]);

  const [loading, setLoading] =
    useState(true);
  const [failed, setFailed] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const request = new AbortController();
    setLoading(true);
    setFailed(false);
    getDownloads(request.signal).then(({ data }) => {
      if (!request.signal.aborted) setFiles(data.data || []);
    }).catch(() => {
      if (!request.signal.aborted) setFailed(true);
    }).finally(() => {
      if (!request.signal.aborted) setLoading(false);
    });
    return () => request.abort();
  }, [reload]);

  const filteredFiles =
    files.filter((file) =>
      file.title
        ?.toLowerCase()
        .includes(
          searchTerm.toLowerCase()
        )
    );

  return (
    <div className="min-h-screen selection:bg-brand-gold/30 selection:text-brand-navy">
      {/* Hero Section */}
      <PageHero
        image={bannerbg}
        title="Downloads"
        tagline="Forms, reports and important documents"
        parent={{ label: 'Investor Info' }}
      />

      {/* Downloads Section */}
      <section className="py-14 md:py-24">
        <div className="max-w-7xl mx-auto px-4 md:px-8">

          {/* Search */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-10 md:mb-14">
            <div>
              <span className="inline-flex items-center gap-3 text-brand-gold-dark font-semibold uppercase tracking-[0.12em] text-sm mb-5">
                <span className="w-10 h-px bg-brand-gold" />
                Document Library
              </span>
              <h2 className={`${serif} text-3xl md:text-[2.6rem] font-medium text-brand-navy leading-[1.2]`}>
                Find a Document
              </h2>
            </div>

            <div className="relative w-full md:max-w-md">
              <Search strokeWidth={1.6} className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-gold-dark" />

              <input
                type="text"
                placeholder="Search documents..."
                aria-label="Search documents"
                value={searchTerm}
                onChange={(e) =>
                  setSearchTerm(
                    e.target.value
                  )
                }
                className="w-full pl-12 pr-11 py-3.5 bg-white border border-brand-navy/15 rounded-sm text-brand-navy placeholder:text-slate-400 outline-none transition-colors focus:border-brand-gold"
              />

              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-brand-navy hover:bg-brand-navy/5 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {loading ? (
            <div role="status" className="text-center py-16 md:py-20">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-gold mx-auto mb-4"></div>
              <h4 className="text-slate-500">
                Loading Documents...
              </h4>
            </div>
          ) : failed ? (
            <div role="alert" className="rounded-sm border border-brand-navy/10 bg-white p-8 text-center text-slate-700">
              <p>Downloads could not be loaded.</p>
              <button type="button" onClick={() => setReload(value => value + 1)} className="mt-2 min-h-11 font-semibold text-brand-navy underline underline-offset-4">Try again</button>
            </div>
          ) : filteredFiles.length > 0 ? (
            <>
              <p className="text-sm text-slate-500 mb-5" aria-live="polite">
                {filteredFiles.length} {filteredFiles.length === 1 ? "document" : "documents"}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
                {filteredFiles.map(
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
                          Math.min(index *
                          0.05, 0.4),
                      }}
                      className="group relative flex flex-col bg-white rounded-sm border border-brand-navy/10 p-6 overflow-hidden transition-all duration-300 hover:border-brand-gold/50 hover:shadow-[0_30px_60px_-34px_rgba(10,35,66,0.55)]"
                    >
                      <span className="absolute left-0 top-0 h-[2px] w-0 bg-brand-gold transition-all duration-500 group-hover:w-full" />
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 rounded-full border border-brand-gold/60 flex items-center justify-center flex-shrink-0 transition-colors duration-300 group-hover:bg-brand-navy group-hover:border-brand-navy">
                          <FileText strokeWidth={1.4} className="w-5 h-5 text-brand-gold-dark transition-colors duration-300 group-hover:text-brand-gold" />
                        </div>

                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold uppercase tracking-[0.12em] text-brand-gold-dark mb-1.5">
                            {
                              file.category
                            }
                          </p>

                          <h3 className={`${serif} text-lg md:text-xl font-medium text-brand-navy leading-snug`}>
                            {
                              file.title
                            }
                          </h3>

                          <p className="text-sm text-slate-500 mt-1.5 tabular-nums">
                            {file.fileSize}
                          </p>
                        </div>
                      </div>

                      <a
                        href={file.fileUrl && file.fileUrl.startsWith("http") ? file.fileUrl : `${fileServer}${file.fileUrl}`}
                        target="_blank"
                        rel="noreferrer"
                        download
                        className="mt-6 w-full px-4 py-3 bg-brand-navy text-white rounded-sm text-sm font-semibold uppercase tracking-[0.12em] hover:bg-brand-gold hover:text-brand-navy transition-colors flex items-center justify-center gap-2.5"
                      >
                        <Download className="w-4 h-4" />
                        Download
                      </a>
                    </motion.div>
                  )
                )}
              </div>
            </>
          ) : (
            <div className="text-center py-16 md:py-20 bg-white rounded-sm border border-brand-navy/10">
              <FileText strokeWidth={1.2} className="w-10 h-10 text-brand-gold mx-auto mb-4" />
              <h4 className="text-slate-500">
                No Documents
                Found
              </h4>
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="mt-5 text-sm font-semibold uppercase tracking-[0.12em] text-brand-navy underline underline-offset-4 decoration-brand-gold hover:text-brand-gold-dark cursor-pointer"
                >
                  Clear search
                </button>
              )}
            </div>
          )}
        </div>
      </section>
      <DocumentVerification category="download-forms" />
    </div>
  );
}
