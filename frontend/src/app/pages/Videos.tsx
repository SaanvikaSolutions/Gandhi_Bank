import { motion } from "motion/react";
import { useEffect, useState } from "react";
import galleryBanner from "../../assets/headerbanner.jpg";

// Video thumbnails (replace with your actual thumbnails)
import gallery1 from "../../assets/gallery/gallery1.jpg";
import gallery2 from "../../assets/gallery/gallery2.jpg";
import gallery3 from "../../assets/gallery/gallery3.jpg";
import { getMedia } from "../../services/mediaService";
import { ArrowRight, Play } from "lucide-react";
import { PageHero, SectionHeading, serif } from "../components/common/PageHero";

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
    <div className="min-h-screen selection:bg-brand-gold/30 selection:text-brand-navy">
      {/* Hero Section */}
      <PageHero
        image={galleryBanner}
        eyebrow="Video Gallery"
        title="Videos"
        description="Watch videos showcasing bank events, customer programs, annual meetings, community initiatives, celebrations, and key milestones of The Gandhi Co-operative Urban Bank Ltd."
        parent={{ label: 'Media' }}
      />

      {/* Intro Section */}
      <section className="pt-16 md:pt-28 pb-12 md:pb-16">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <SectionHeading
            align="center"
            eyebrow="On Film"
            title="Bank Videos & Highlights"
            description="Explore our collection of videos featuring annual general meetings, customer awareness programs, community service initiatives, special events, celebrations, and major achievements of the Bank."
          />
        </div>
      </section>

      {/* Video Cards */}
      <section className="pb-16 md:pb-24">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-8">
            {displayVideos.map((video, index) => {
              // The whole card links to the video when there is one to watch
              const Card = video.videoUrl ? motion.a : motion.div;
              const linkProps = video.videoUrl
                ? { href: video.videoUrl, target: "_blank", rel: "noopener noreferrer" }
                : {};

              return (
                <Card
                  key={index}
                  {...linkProps}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: Math.min(index * 0.08, 0.4) }}
                  className="group flex flex-col bg-white rounded-sm border border-brand-navy/10 overflow-hidden transition-all duration-300 hover:border-brand-gold/50 hover:shadow-[0_30px_60px_-34px_rgba(10,35,66,0.55)]"
                >
                  {/* Thumbnail */}
                  <div className="relative aspect-video overflow-hidden bg-brand-navy">
                    <img
                      src={video.thumbnail}
                      alt=""
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      loading="lazy"
                    />

                    {/* Play Button */}
                    <div className="absolute inset-0 flex items-center justify-center bg-brand-navy-deep/35 transition-colors duration-300 group-hover:bg-brand-navy-deep/55">
                      <div className="w-16 h-16 rounded-full border border-brand-gold bg-brand-navy/70 flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
                        <Play strokeWidth={1.5} className="w-6 h-6 text-brand-gold-light ml-0.5 fill-brand-gold-light" />
                      </div>
                    </div>
                    <span className="absolute left-0 bottom-0 h-[3px] w-0 bg-brand-gold transition-all duration-500 group-hover:w-full" />
                  </div>

                  {/* Content */}
                  <div className="flex flex-col flex-1 p-6 md:p-7">
                    <h3 className={`${serif} text-xl md:text-2xl font-medium text-brand-navy mb-3 leading-snug`}>
                      {video.title}
                    </h3>

                    <p className="text-slate-600 text-sm md:text-base leading-relaxed">
                      {video.description}
                    </p>

                    <div className="mt-auto pt-6">
                      {video.videoUrl ? (
                        <span className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.12em] text-brand-navy transition-colors group-hover:text-brand-gold-dark">
                          Watch Video
                          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1.5" />
                        </span>
                      ) : (
                        <span className="text-sm font-semibold uppercase tracking-[0.12em] text-slate-400">
                          Video coming soon
                        </span>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
