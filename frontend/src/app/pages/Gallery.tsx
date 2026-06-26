import { motion } from "motion/react";
import { useEffect, useState } from "react";
import galleryBanner from "../../assets/headerbanner.jpg";

import gallery1 from "../../assets/gallery/gallery1.jpg";
import gallery2 from "../../assets/gallery/gallery2.jpg";
import gallery3 from "../../assets/gallery/gallery3.jpg";
import { getMedia } from "../../services/mediaService";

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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="relative h-[350px] md:h-[500px] flex items-center justify-center">
        <div className="absolute inset-0">
          <img
            src={galleryBanner}
            alt="Gallery Banner"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-[#0A2342]/70"></div>
        </div>

        <div className="relative z-10 text-center text-white px-4">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="uppercase tracking-[4px] text-[#C9A24B] mb-4 "
          >
            Photo Gallery
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-bold mb-4 uppercase"
          >
            Gallery
          </motion.h1>

          <p className="max-w-3xl mx-auto text-lg text-gray-200 capitalize">
            Explore memorable moments, events, meetings, celebrations, and
            activities of The Gandhi Co-operative Urban Bank Ltd.
          </p>
        </div>
      </section>

        

      {/* Intro Section */}
      <section className="py-16">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-[#0A2342] mb-4">
            Bank Activities & Events
          </h2>

          <p className="text-gray-600 leading-relaxed">
            Our gallery showcases important events, annual meetings, customer
            engagement programs, community initiatives, award ceremonies, and
            various milestones achieved by the Bank over the years.
          </p>
        </div>
      </section>
    
        {/* Featured Section */}
      {/* <section className="pb-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="bg-[#0A2342] rounded-3xl text-white p-8 md:p-12">
            <h2 className="text-3xl font-bold mb-6 text-center">
              Featured Highlights
            </h2>

            <div className="grid md:grid-cols-3 gap-8 text-center">
              <div>
                <h3 className="text-[#C9A24B] text-xl font-semibold mb-2">
                  Annual Meetings
                </h3>
                <p className="text-gray-300">
                  Key moments from annual general meetings and shareholder
                  interactions.
                </p>
              </div>

              <div>
                <h3 className="text-[#C9A24B] text-xl font-semibold mb-2">
                  Community Programs
                </h3>
                <p className="text-gray-300">
                  Activities supporting financial awareness and community
                  development.
                </p>
              </div>

              <div>
                <h3 className="text-[#C9A24B] text-xl font-semibold mb-2">
                  Milestones & Awards
                </h3>
                <p className="text-gray-300">
                  Celebrating achievements, recognition, and important
                  milestones of the Bank.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section> */}

      {/* Gallery Grid */}
      <section className="pb-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {displayImages.map((image, index) => (
              <motion.div
                key={index}
                whileHover={{ scale: 1.03 }}
                transition={{ duration: 0.3 }}
                className="group overflow-hidden rounded-2xl shadow-lg bg-white"
              >
                <img
                  src={image}
                  alt={`Gallery ${index + 1}`}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      
    </div>
  );
}