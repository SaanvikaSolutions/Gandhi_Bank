import { motion } from "motion/react";
import { useEffect, useState } from "react";
import galleryBanner from "../../assets/headerbanner.jpg";

// Video thumbnails (replace with your actual thumbnails)
import gallery1 from "../../assets/gallery/gallery1.jpg";
import gallery2 from "../../assets/gallery/gallery2.jpg";
import gallery3 from "../../assets/gallery/gallery3.jpg";
import { getMedia } from "../../services/mediaService";

interface VideoItem {
  thumbnail: string;
  title: string;
  description: string;
  videoUrl?: string;
}

const fallbackVideos: VideoItem[] = [
  {
    thumbnail: gallery1,
    title: "Annual General Meeting",
    description:
      "Highlights from the Annual General Meeting conducted by the Bank.",
  },
  {
    thumbnail: gallery2,
    title: "Customer Awareness Program",
    description:
      "Financial literacy and customer awareness initiatives organized by the Bank.",
  },
  {
    thumbnail: gallery3,
    title: "Bank Milestone Celebration",
    description:
      "Celebrating significant achievements and milestones of the Bank.",
  },
];

export function Videos() {
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVideos = async () => {
      try {
        const res = await getMedia("video");
        const data = res.data.data || [];
        if (data.length > 0) {
          setVideos(
            data.map((item: any) => ({
              thumbnail: item.imageUrl,
              title: item.title || "",
              description: item.description || "",
              videoUrl: item.videoUrl || "",
            }))
          );
        }
      } catch (error) {
        console.error("Error fetching videos:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchVideos();
  }, []);

  const displayVideos = videos.length > 0 ? videos : fallbackVideos;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="relative h-[350px] md:h-[500px] flex items-center justify-center">
        <div className="absolute inset-0">
          <img
            src={galleryBanner}
            alt="Video Gallery Banner"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-[#0A2342]/75"></div>
        </div>

        <div className="relative z-10 text-center text-white px-4">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="uppercase tracking-[4px] text-[#EAB308] mb-4"
          >
            Video Gallery
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-bold mb-4 uppercase"
          >
            Videos
          </motion.h1>

          <p className="max-w-3xl mx-auto text-lg text-gray-200 capitalize">
            Watch videos showcasing bank events, customer programs, annual
            meetings, community initiatives, celebrations, and key milestones
            of The Gandhi Co-operative Urban Bank Ltd.
          </p>
        </div>
      </section>

      {/* Intro Section */}
      <section className="py-16">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <div className="w-20 h-1 bg-[#EAB308] mx-auto mb-4"></div>

          <h2 className="text-3xl font-bold text-[#0A2342] mb-4">
            Bank Videos & Highlights
          </h2>

          <p className="text-gray-600 leading-relaxed">
            Explore our collection of videos featuring annual general meetings,
            customer awareness programs, community service initiatives, special
            events, celebrations, and major achievements of the Bank.
          </p>
        </div>
      </section>

      {/* Video Cards */}
      <section className="pb-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {displayVideos.map((video, index) => (
              <motion.div
                key={index}
                whileHover={{ y: -8 }}
                className="group bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300"
              >
                {/* Thumbnail */}
                <div className="relative overflow-hidden">
                  <img
                    src={video.thumbnail}
                    alt={video.title}
                    className="w-full h-64 object-cover transition-transform duration-500 group-hover:scale-110"
                  />

                  {/* Play Button */}
                  <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                    <div className="w-16 h-16 rounded-full bg-white/90 flex items-center justify-center shadow-lg">
                      <span className="text-[#0A2342] text-2xl ml-1">
                        ▶
                      </span>
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                  <h3 className="text-xl font-bold text-[#0A2342] mb-3">
                    {video.title}
                  </h3>

                  <p className="text-gray-600 leading-relaxed">
                    {video.description}
                  </p>

                  {video.videoUrl ? (
                    <a
                      href={video.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block mt-5 bg-[#0A2342] text-white px-5 py-2 rounded-lg hover:bg-[#EAB308] hover:text-[#0A2342] transition-all duration-300 font-medium text-center"
                    >
                      Watch Video
                    </a>
                  ) : (
                    <button className="mt-5 bg-[#0A2342] text-white px-5 py-2 rounded-lg hover:bg-[#EAB308] hover:text-[#0A2342] transition-all duration-300 font-medium">
                      Watch Video
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
