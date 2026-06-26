
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import {
  ShieldCheck,
  FileText,
  Phone,
  AlertCircle,
  CheckCircle,
} from "lucide-react";

import ombudsmanBanner from '../../../assets/headerbanner.jpg'

import img1 from '../../../assets/Ombudsman/all.jpg'
import img2 from '../../../assets/Ombudsman/ombudsman1.jpg'
import img3 from '../../../assets/Ombudsman/ombudsman2.jpg'
import img4 from '../../../assets/Ombudsman/ombudsman3.jpg'
import { getMedia } from "../../../services/mediaService";

const fallbackImages = [img1, img2, img3, img2];

export default function Ombudsman() {
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBanners = async () => {
      try {
        const res = await getMedia("security");
        const data = res.data.data || [];
        if (data.length > 0) {
          setGalleryImages(data.map((item: any) => item.imageUrl));
        }
      } catch (error) {
        console.error("Error fetching security banners:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchBanners();
  }, []);

  const displayImages = galleryImages.length > 0 ? galleryImages : fallbackImages;
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="relative h-[350px] md:h-[500px] flex items-center justify-center">
        <div className="absolute inset-0">
          <img
            src={ombudsmanBanner}
            alt="Ombudsman Banner"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-[#0A2342]/70" />
        </div>

        <div className="relative z-10 text-center text-white px-4">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="uppercase tracking-[4px] text-[#C9A24B] mb-4"
          >
            Customer Grievance Redressal
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-bold mb-4 uppercase"
          >
            Banking Ombudsman
          </motion.h1>

          <p className="max-w-3xl mx-auto text-lg text-gray-200">
            A mechanism for resolving customer complaints related to banking
            services in a fair, transparent, and timely manner.
          </p>
        </div>
      </section>
      {/* Privacy & Security Gallery */}
<section className="pb-20 mt-12">
  <div className="max-w-7xl mx-auto px-4">

    <div className="text-center mb-12">
      <h2 className="text-3xl md:text-4xl font-bold text-[#0A2342] mb-3">
        Privacy & Security Awareness
      </h2>

      <p className="text-gray-600 max-w-3xl mx-auto">
        Stay informed about safe banking practices, privacy protection,
        and security measures while using our Mobile Banking Application.
      </p>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {displayImages.map((image, index) => (
        <motion.div
          key={index}
          whileHover={{ scale: 1.03 }}
          transition={{ duration: 0.3 }}
          className="group overflow-hidden rounded-2xl shadow-lg bg-white"
        >
          <img
            src={image}
            alt={`Security Awareness ${index + 1}`}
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

