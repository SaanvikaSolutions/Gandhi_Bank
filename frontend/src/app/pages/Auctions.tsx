import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { Gavel, Calendar, MapPin, ChevronRight } from "lucide-react";
import { getAuctions } from "../../services/auctionService";
import { motion, useScroll, useTransform } from 'framer-motion';


import bannerbg from "../../assets/hero-banner-bg.jpg";


export function Auctions() {
  const [auctions, setAuctions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAuctions();
  }, []);

  const { scrollY } = useScroll();
  const y = useTransform(scrollY, (value) => value * 0.3);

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

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[260px] md:h-[400px] overflow-hidden ">

        {/* Background */}
        <motion.img
          src={bannerbg}
          alt="Contact Banner"
          style={{ y }}
          className="absolute inset-0 w-full h-[200%] object-cover"
        />

        {/* Dark Overlay */}
        <div className="absolute inset-0" />

        {/* Content */}
        <div className="relative z-10 flex flex-col items-center justify-center h-full text-white">

          <Gavel className="w-16 h-16 mx-auto mb-6" />

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4"
          >
            Auctions
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl"
          >
            Upcoming Property Auctions
          </motion.p>

          <div className="mt-4 flex items-center justify-center gap-2 text-white/80">
            <NavLink
              to="/"
              className="hover:text-yellow-400 transition"
            >
              Home
            </NavLink>

            <ChevronRight size={16} />

            <span className="text-yellow-400">Auctions</span>
          </div>

        </div>
      </section>

      {/* Auction List */}
      <section className="py-12 md:py-20">
        <div className="max-w-7xl mx-auto px-4">
          {loading ? (
            <div className="text-center py-12 md:py-20">
              <h4>
                Loading Auctions...
              </h4>
            </div>
          ) : auctions.length === 0 ? (
            <div className="text-center py-12 md:py-20">
              <h4>
                No Auctions Available
              </h4>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {auctions.map(
                (
                  auction,
                  index
                ) => (
                  <motion.div
                    key={auction._id}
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
                        index * 0.1,
                    }}
                    className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl hover:-translate-y-1 transition-all duration-300"
                  >
                    <div className="bg-gradient-to-r from-[#0A2342] to-[#C9A24B] p-6 text-white">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="text-xl font-bold mb-2">
                            {auction.property}
                          </h3>

                          <p className="text-white/90">
                            Area: {auction.area}
                          </p>
                        </div>

                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${auction.status === "Live"
                            ? "bg-green-500 text-white"
                            : auction.status === "Completed"
                              ? "bg-gray-500 text-white"
                              : auction.status === "Cancelled"
                                ? "bg-red-500 text-white"
                                : "bg-yellow-400 text-[#0A2342]"
                            }`}
                        >
                          {auction.status}
                        </span>
                      </div>
                    </div>
                    <div className="p-6 space-y-3">
                      <div className="flex items-center gap-2 text-gray-700">
                        <Calendar className="w-5 h-5 text-[#C9A24B]" />

                        <span className="text-sm">
                          Auction Date:{" "}
                          {new Date(
                            auction.auctionDate
                          ).toLocaleDateString(
                            "en-IN"
                          )}
                        </span>
                      </div>

                      <div className="flex items-start gap-2 text-gray-700">
                        <MapPin className="w-5 h-5 text-[#C9A24B] flex-shrink-0 mt-0.5" />

                        <span className="text-sm">
                          {
                            auction.location
                          }
                          {auction.district &&
                            `, ${auction.district}`}
                          {auction.state &&
                            `, ${auction.state}`}
                        </span>
                      </div>

                      <div className="pt-3 border-t">
                        <p className="text-sm text-gray-600 mb-1">
                          Reserve Price
                        </p>

                        <p className="text-2xl font-bold text-[#C9A24B]">
                          ₹
                          {Number(
                            auction.reservePrice
                          ).toLocaleString(
                            "en-IN"
                          )}
                        </p>
                      </div>

                      {auction.description && (
                        <p className="text-sm text-gray-600">
                          {
                            auction.description
                          }
                        </p>
                      )}

                      <button className="w-full px-6 py-3 bg-[#C9A24B] text-white rounded-lg font-semibold hover:bg-[#0A2342] transition-colors">
                        View Details
                      </button>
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