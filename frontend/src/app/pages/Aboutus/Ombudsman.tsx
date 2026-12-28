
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
import { PageHero, SectionHeading, serif } from '../../components/common/PageHero';
import { Link } from 'react-router-dom';
import { usePublicTelugu } from '../../hooks/usePublicTelugu';

const fallbackImages = [img1, img2, img3, img2];

export default function Ombudsman() {
  const telugu = usePublicTelugu();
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
    <div className="min-h-screen selection:bg-brand-gold/30 selection:text-brand-navy">
      <PageHero
        image={ombudsmanBanner}
        eyebrow="Customer Grievance Redressal"
        title="Banking Ombudsman"
        description="A mechanism for resolving customer complaints related to banking services in a fair, transparent, and timely manner."
        parent={{ label: 'About Us', path: '/about' }}
      />

      <section id="complaint-steps" aria-labelledby="complaint-heading" lang={telugu ? 'te' : undefined} translate={telugu ? 'no' : undefined} className={`mx-auto mt-10 max-w-7xl scroll-mt-32 px-4 md:px-8 ${telugu ? 'notranslate' : ''}`}>
        <div className="rounded-sm border border-brand-navy/15 bg-white p-5 md:p-8">
          <h2 id="complaint-heading" className={`${serif} text-2xl text-brand-navy`}>{telugu ? 'బ్యాంకింగ్ సేవపై ఫిర్యాదు చేయడం ఎలా' : 'How to raise a banking complaint'}</h2>
          <ol className="mt-4 list-decimal space-y-3 pl-5 text-slate-700 marker:font-semibold marker:text-brand-navy">
            <li>{telugu ? 'ఏం జరిగింది, ఎప్పుడు జరిగింది, ఏ శాఖకు సంబంధించినది అనే వివరాలను రాసుకోండి.' : 'Write down what happened, when it happened, and the branch involved.'}</li>
            <li>
              <Link to="/contact" className="font-semibold text-brand-navy underline">{telugu ? 'బ్యాంకును సంప్రదించండి' : 'Contact the bank'}</Link>
              {telugu ? ' మరియు ఫిర్యాదు వివరాలను అందించండి.' : ' and share the details of your complaint.'}
            </li>
            <li>{telugu ? 'బ్యాంకు ఇచ్చిన ఫిర్యాదు నమోదు సంఖ్యను లేదా సమాధానాన్ని భద్రపరచండి.' : 'Keep any complaint reference number or response the bank gives you.'}</li>
          </ol>
        </div>
      </section>

      {/* Privacy & Security Gallery */}
      <section className="py-16 md:py-28">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <SectionHeading
            align="center"
            eyebrow="Stay Informed"
            title="Privacy & Security Awareness"
            description="Stay informed about safe banking practices, privacy protection, and security measures while using our Mobile Banking Application."
            className="mb-12 md:mb-16"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {displayImages.map((image, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: Math.min(index * 0.08, 0.4) }}
                className="group relative overflow-hidden rounded-sm bg-white border border-brand-navy/10 shadow-[0_24px_50px_-30px_rgba(10,35,66,0.5)] transition-colors duration-300 hover:border-brand-gold/60"
              >
                <img
                  src={image}
                  alt={`Security Awareness ${index + 1}`}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  loading="lazy"
                />
                <span className="absolute left-0 bottom-0 h-[3px] w-0 bg-brand-gold transition-all duration-500 group-hover:w-full" />
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
