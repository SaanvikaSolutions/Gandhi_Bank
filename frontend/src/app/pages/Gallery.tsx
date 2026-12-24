import { motion } from "motion/react";
import { useEffect, useState } from "react";
import galleryBanner from "../../assets/headerbanner.jpg";

import gallery1 from "../../assets/gallery/gallery1.jpg";
import gallery2 from "../../assets/gallery/gallery2.jpg";
import gallery3 from "../../assets/gallery/gallery3.jpg";
import { getMedia } from "../../services/mediaService";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { PageHero, SectionHeading, serif } from "../components/common/PageHero";

const fallbackImages = [
  gallery1,
  gallery2,
  gallery3,
];

export  function Gallery() {
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGallery = async () => {
      try {
        const res = await getMedia("photo");
        const data = res.data.data || [];
        if (data.length > 0) {
          setGalleryImages(data.map((item: any) => item.imageUrl));
        }
      } catch (error) {
        console.error("Error fetching gallery:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchGallery();
  }, []);

  const displayImages = galleryImages.length > 0 ? galleryImages : fallbackImages;

  // Photo open in the full-screen viewer (null when the viewer is closed)
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const viewerOpen = openIndex !== null;

  const showPrevious = () =>
    setOpenIndex((current) => (current === null ? null : (current - 1 + displayImages.length) % displayImages.length));
  const showNext = () =>
    setOpenIndex((current) => (current === null ? null : (current + 1) % displayImages.length));

  // While the viewer is open: Escape closes it, arrow keys change photo, and the page behind stays put
  useEffect(() => {
    if (!viewerOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenIndex(null);
      if (event.key === "ArrowLeft") showPrevious();
      if (event.key === "ArrowRight") showNext();
    };

    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [viewerOpen, displayImages.length]);

  return (
    <div className="min-h-screen selection:bg-brand-gold/30 selection:text-brand-navy">
      {/* Hero Section */}
      <PageHero
        image={galleryBanner}
        eyebrow="Photo Gallery"
        title="Gallery"
        description="Explore memorable moments, events, meetings, celebrations, and activities of The Gandhi Co-operative Urban Bank Ltd."
        parent={{ label: 'Media' }}
      />

      {/* Intro Section */}
      <section className="pt-16 md:pt-28 pb-12 md:pb-16">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <SectionHeading
            align="center"
            eyebrow="Moments"
            title="Bank Activities & Events"
            description="Our gallery showcases important events, annual meetings, customer engagement programs, community initiatives, award ceremonies, and various milestones achieved by the Bank over the years."
          />
        </div>
      </section>

      {/* Gallery Grid */}
      <section className="pb-16 md:pb-24">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-5">
            {displayImages.map((image, index) => (
              <motion.button
                key={index}
                type="button"
                onClick={() => setOpenIndex(index)}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: Math.min(index * 0.05, 0.4) }}
                aria-label={`Open photo ${index + 1} of ${displayImages.length}`}
                className="group relative aspect-[4/3] overflow-hidden rounded-sm bg-brand-navy cursor-zoom-in outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2"
              >
                <img
                  src={image}
                  alt={`Gallery ${index + 1}`}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  loading="lazy"
                />
                <span className="absolute inset-0 bg-brand-navy/0 transition-colors duration-300 group-hover:bg-brand-navy/45" />
                <span className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <span className="w-12 h-12 rounded-full border border-brand-gold bg-brand-navy/60 flex items-center justify-center">
                    <Expand strokeWidth={1.5} className="w-5 h-5 text-brand-gold-light" />
                  </span>
                </span>
                <span className="absolute left-0 bottom-0 h-[3px] w-0 bg-brand-gold transition-all duration-500 group-hover:w-full" />
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* Full-screen photo viewer */}
      {openIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
          className="fixed inset-0 z-[100] bg-brand-navy-deep/95 backdrop-blur-sm flex items-center justify-center p-4 md:p-10 animate-in fade-in duration-200"
          onClick={() => setOpenIndex(null)}
        >
          <img
            src={displayImages[openIndex]}
            alt={`Gallery ${openIndex + 1}`}
            className="max-w-full max-h-full object-contain rounded-sm shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          />

          <button
            type="button"
            autoFocus
            onClick={() => setOpenIndex(null)}
            aria-label="Close photo viewer"
            className="absolute top-4 right-4 md:top-6 md:right-6 w-11 h-11 flex items-center justify-center rounded-full border border-white/40 text-white hover:bg-white hover:text-brand-navy transition-colors cursor-pointer"
          >
            <X strokeWidth={1.5} className="w-5 h-5" />
          </button>

          {displayImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={(event) => { event.stopPropagation(); showPrevious(); }}
                aria-label="Previous photo"
                className="absolute left-3 md:left-6 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center rounded-full border border-white/40 bg-brand-navy-deep/50 text-white hover:bg-white hover:text-brand-navy transition-colors cursor-pointer"
              >
                <ChevronLeft strokeWidth={1.5} className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={(event) => { event.stopPropagation(); showNext(); }}
                aria-label="Next photo"
                className="absolute right-3 md:right-6 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center rounded-full border border-white/40 bg-brand-navy-deep/50 text-white hover:bg-white hover:text-brand-navy transition-colors cursor-pointer"
              >
                <ChevronRight strokeWidth={1.5} className="w-5 h-5" />
              </button>
              <span className={`${serif} absolute bottom-4 md:bottom-6 left-1/2 -translate-x-1/2 text-white tabular-nums`}>
                {String(openIndex + 1).padStart(2, "0")}
                <span className="text-white/50 text-sm"> / {String(displayImages.length).padStart(2, "0")}</span>
              </span>
            </>
          )}
        </div>
      )}
    </div>
  );
}
