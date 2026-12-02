import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Gavel, Calendar, MapPin } from "lucide-react";
import { getAuctions } from "../../services/auctionService";
import { usePublishedDocuments, VerifiedDocumentList } from "../components/common/DocumentVerification";
import { motion } from 'framer-motion';
import { PageHero, SectionHeading, serif } from "../components/common/PageHero";
import bannerbg from "../../assets/hero-banner-bg.jpg";


export function Auctions() {
  const { hash } = useLocation();
  const notices = usePublishedDocuments("auction-notices");
  const [auctions, setAuctions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAuctions();
  }, []);

  useEffect(() => {
    if (loading || !hash.startsWith("#auction-")) return;
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(hash.slice(1))?.scrollIntoView({ block: "start" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [hash, loading]);

  const fetchAuctions = async () => {
    try {
      const res = await getAuctions();

      setAuctions(res.data.data || res.data);
    } catch (error) {
      console.error("Error fetching auctions:", error);
    } finally {
      setLoading(false);
    }
  };

  const statusClass = (status: string) =>
    status === "Live"
      ? "bg-emerald-600 text-white"
      : status === "Completed"
        ? "bg-slate-500 text-white"
        : status === "Cancelled"
          ? "bg-red-600 text-white"
          : "bg-[#C9A24B] text-[#0A2342]";

  return (
    <div className="min-h-screen selection:bg-[#C9A24B]/30 selection:text-[#0A2342]">
      {/* Hero Section */}
      <PageHero image={bannerbg} title="Auctions" tagline="Upcoming Property Auctions" />

      {/* Auction List */}
      <section className="py-14 md:py-24">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <SectionHeading eyebrow="Notices" title="Properties Under Auction" className="mb-10 md:mb-14" />

          {loading ? (
            <div className="text-center py-16 md:py-20">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#C9A24B] mx-auto mb-4"></div>
              <h4 className="text-slate-500">
                Loading Auctions...
              </h4>
            </div>
          ) : auctions.length === 0 ? (
            <div className="text-center py-16 md:py-20 bg-white rounded-sm border border-[#0A2342]/10">
              <Gavel strokeWidth={1.2} className="w-10 h-10 text-[#C9A24B] mx-auto mb-4" />
              <h4 className="text-slate-500">
                No Auctions Available
              </h4>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
              {auctions.map(
                (
                  auction,
                  index
                ) => (
                  <motion.div
                    key={auction._id}
                    id={"auction-" + auction._id}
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
                        Math.min(index * 0.1, 0.5),
                    }}
                    className="group scroll-mt-28 flex flex-col bg-white rounded-sm border border-[#0A2342]/10 overflow-hidden transition-all duration-300 hover:border-[#C9A24B]/50 hover:shadow-[0_30px_60px_-34px_rgba(10,35,66,0.55)]"
                  >
                    <div className="relative bg-gradient-to-br from-[#0A2342] to-[#16396a] p-6 md:p-7 text-white overflow-hidden">
                      <Gavel strokeWidth={1} className="absolute -right-5 -bottom-7 w-28 h-28 text-white/[0.07]" />
                      <div className="relative flex justify-between items-start gap-3">
                        <div>
                          <h3 className={`${serif} text-xl md:text-2xl font-medium mb-2 leading-snug`}>
                            {auction.property}
                          </h3>

                          <p className="text-sm text-slate-300">
                            Area: {auction.area}
                          </p>
                        </div>

                        <span
                          className={`flex-shrink-0 px-3 py-1 rounded-full text-[10px] font-semibold uppercase tracking-[0.14em] ${statusClass(auction.status)}`}
                        >
                          {auction.status}
                        </span>
                      </div>
                      <span className="absolute left-0 bottom-0 h-[3px] w-0 bg-[#C9A24B] transition-all duration-500 group-hover:w-full" />
                    </div>
                    <div className="flex flex-col flex-1 p-6 md:p-7">
                      <div className="space-y-3">
                        <div className="flex items-center gap-3 text-slate-700">
                          <Calendar strokeWidth={1.5} className="w-[18px] h-[18px] text-[#A07C2C] flex-shrink-0" />

                          <span className="text-sm">
                            Auction Date:{" "}
                            <span className="font-semibold text-[#0A2342] tabular-nums">
                              {new Date(
                                auction.auctionDate
                              ).toLocaleDateString(
                                "en-IN"
                              )}
                            </span>
                          </span>
                        </div>

                        <div className="flex items-start gap-3 text-slate-700">
                          <MapPin strokeWidth={1.5} className="w-[18px] h-[18px] text-[#A07C2C] flex-shrink-0 mt-0.5" />

                          <span className="text-sm leading-relaxed">
                            {
                              auction.location
                            }
                            {auction.district &&
                              `, ${auction.district}`}
                            {auction.state &&
                              `, ${auction.state}`}
                          </span>
                        </div>
                      </div>

                      <div className="mt-5 pt-5 border-t border-[#0A2342]/10">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A07C2C] mb-1.5">
                          Reserve Price
                        </p>

                        <p className={`${serif} text-3xl font-medium text-[#0A2342] tabular-nums`}>
                          ₹
                          {Number(
                            auction.reservePrice
                          ).toLocaleString(
                            "en-IN"
                          )}
                        </p>
                      </div>

                      {auction.description && (
                        <p className="mt-4 text-sm text-slate-600 leading-relaxed">
                          {
                            auction.description
                          }
                        </p>
                      )}

                      <div className="mt-auto pt-6">
                        {notices?.documents.some(document => document.subjectId === auction._id) && (
                          <div className="mb-4 border-t border-[#0A2342]/10 pt-3">
                            <h2 className="font-semibold text-[#0A2342]">Official notices</h2>
                            <VerifiedDocumentList documents={notices.documents.filter(document => document.subjectId === auction._id)} />
                          </div>
                        )}
                        <button className="w-full px-6 py-3.5 bg-[#0A2342] text-white rounded-sm text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#C9A24B] hover:text-[#0A2342] transition-colors cursor-pointer">
                          View Details
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
