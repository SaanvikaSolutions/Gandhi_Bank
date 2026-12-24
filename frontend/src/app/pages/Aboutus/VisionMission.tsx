import { motion } from 'motion/react';
import { Target, Eye, Heart } from 'lucide-react';
import { PageHero, SectionHeading, serif } from '../../components/common/PageHero';
import headerBanner from "../../../assets/headerbanner.jpg";
import visionMissionBg from "../../../assets/about/vision.jpeg";

export function VisionMission() {
  const values = [
    'Integrity in all our dealings',
    'Customer-centric approach',
    'Innovation and excellence',
    'Social responsibility',
    'Transparency and accountability',
  ];

  return (
    <div className="min-h-screen selection:bg-brand-gold/30 selection:text-brand-navy">
      <PageHero
        image={headerBanner}
        title="Vision & Mission"
        tagline="The principles that guide everything we do"
        parent={{ label: 'About Us', path: '/about' }}
      />

      {/* Vision & Mission */}
      <section className="py-16 md:py-28">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
            {/* Vision */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="relative bg-white rounded-sm border border-brand-navy/10 p-8 md:p-12 shadow-[0_30px_70px_-40px_rgba(10,35,66,0.45)]"
            >
              <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-brand-gold via-brand-gold-pale to-brand-gold" />
              <div className="w-14 h-14 rounded-full border border-brand-gold/60 flex items-center justify-center mb-7">
                <Eye strokeWidth={1.4} className="w-6 h-6 text-brand-gold-dark" />
              </div>
              <h2 className={`${serif} text-3xl md:text-4xl font-medium text-brand-navy mb-5`}>Our Vision</h2>
              <p className="text-slate-600 text-base md:text-lg leading-relaxed">
                To be the most trusted and preferred urban cooperative bank, delivering innovative financial solutions and exceptional customer service while maintaining the highest standards of integrity and social responsibility.
              </p>
            </motion.div>

            {/* Mission */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="relative bg-white rounded-sm border border-brand-navy/10 p-8 md:p-12 shadow-[0_30px_70px_-40px_rgba(10,35,66,0.45)]"
            >
              <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-brand-gold via-brand-gold-pale to-brand-gold" />
              <div className="w-14 h-14 rounded-full border border-brand-gold/60 flex items-center justify-center mb-7">
                <Target strokeWidth={1.4} className="w-6 h-6 text-brand-gold-dark" />
              </div>
              <h2 className={`${serif} text-3xl md:text-4xl font-medium text-brand-navy mb-5`}>Our Mission</h2>
              <p className="text-slate-600 text-base md:text-lg leading-relaxed">
                To provide accessible, efficient, and technology-driven banking services that empower individuals and businesses to achieve their financial goals while contributing to the economic development of our community.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="relative bg-brand-navy py-16 md:py-24 overflow-hidden">
        <div className="absolute -top-48 -right-40 w-[36rem] h-[36rem] rounded-full bg-brand-gold/10 blur-3xl pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-4 md:px-8">
          <div className="flex items-center gap-5 mb-10 md:mb-14">
            <div className="w-14 h-14 flex-shrink-0 rounded-full border border-brand-gold/60 flex items-center justify-center">
              <Heart strokeWidth={1.4} className="w-6 h-6 text-brand-gold" />
            </div>
            <h2 className={`${serif} text-3xl md:text-4xl font-medium text-white`}>Our Values</h2>
            <div className="h-px flex-grow bg-white/15" />
          </div>

          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-x-8 gap-y-8">
            {values.map((value, index) => (
              <motion.li
                key={value}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08 }}
                className="border-t border-white/15 pt-5"
              >
                <span className={`${serif} block text-3xl text-brand-gold mb-3`}>{String(index + 1).padStart(2, '0')}</span>
                <span className="text-base md:text-lg text-slate-100 leading-snug">{value}</span>
              </motion.li>
            ))}
          </ul>
        </div>
      </section>

      {/* At a glance */}
      <section className="py-16 md:py-24">
        <div className="max-w-5xl mx-auto px-4 md:px-8">
          <SectionHeading align="center" eyebrow="At a Glance" title="Our Vision & Mission" className="mb-10 md:mb-14" />
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative md:mx-5"
          >
            <div className="absolute -top-4 -left-4 w-full h-full border border-brand-gold/70 rounded-sm hidden md:block" />
            <img
              src={visionMissionBg}
              alt="Vision & Mission"
              className="relative w-full rounded-sm border border-brand-navy/10 shadow-[0_30px_60px_-30px_rgba(10,35,66,0.5)]"
              loading="lazy"
            />
          </motion.div>
        </div>
      </section>
    </div>
  );
}
