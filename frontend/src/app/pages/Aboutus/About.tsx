import { motion } from 'motion/react';
import { Link } from 'react-router';
import { Building2, Users, Award, Target, ArrowRight, ChevronRight } from 'lucide-react';
import { ImageWithFallback } from '../../components/figma/ImageWithFallback';
import about from "../../../assets/about/about.png";
import about1 from "../../../assets/about/about1.jpg";
import historyImage from "../../../assets/about/history.jpeg";
import visionImage from "../../../assets/about/vision.jpeg";
import managementImage from "../../../assets/about/management.jpeg";
import branchesImage from "../../../assets/about/branches.jpeg";

import { usePublicBranches } from '../../hooks/usePublicBranches';

export function About() {
  const branches = usePublicBranches();
  // Heading style: the same system sans-serif as the logo, semi-bold
  const serif = "font-sans font-semibold! tracking-tight";

  const highlights = [
    { icon: Building2, title: branches ? `${branches.length} Branches` : 'Branch Network', description: 'Serving across multiple locations' },
    { icon: Users, title: '50,000+ Customers', description: 'Trusted by thousands' },
    { icon: Award, title: '95+ Years', description: 'Legacy of excellence' },
    { icon: Target, title: 'Customer First', description: 'Your satisfaction is our priority' },
  ];

  const moreAboutUs = [
    { title: 'History', path: '/history', image: historyImage },
    { title: 'Vision & Mission', path: '/vision-mission', image: visionImage },
    { title: 'Management', path: '/management', image: managementImage },
    { title: 'Branches', path: '/branches', image: branchesImage },
  ];

  return (
    <div className="min-h-screen selection:bg-brand-gold/30 selection:text-brand-navy">
      {/* Hero */}
      <section
        className="relative h-[280px] md:h-[460px] overflow-hidden bg-brand-navy"
        style={{
          backgroundImage: `url(${about})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-brand-navy/85 via-brand-navy/45 to-brand-navy/10"></div>
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-brand-gold via-brand-gold-pale to-transparent"></div>

        {/* Content */}
        <div className="relative z-10 h-full max-w-7xl mx-auto px-4 md:px-8 flex flex-col justify-center text-white">
          <motion.nav
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.2em] text-white/70 mb-5 md:mb-7"
          >
            <Link to="/" className="hover:text-brand-gold-light transition-colors">Home</Link>
            <ChevronRight className="w-3.5 h-3.5 text-brand-gold" />
            <span className="text-brand-gold-light">About Us</span>
          </motion.nav>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`${serif} text-4xl sm:text-5xl md:text-6xl font-medium leading-[1.1] mb-4 md:mb-5`}
          >
            About Us
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex items-center gap-4 text-base md:text-xl font-light text-white/85"
          >
            <span className="w-10 md:w-14 h-px bg-brand-gold"></span>
            Serving the community since 1928
          </motion.p>
        </div>
      </section>

      {/* Our story */}
      <section className="py-16 md:py-28">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <span className="inline-flex items-center gap-3 text-brand-gold-dark font-semibold uppercase tracking-[0.12em] text-sm">
                <span className="w-10 h-px bg-brand-gold" />
                Our Story
              </span>
              <h2 className={`${serif} text-3xl md:text-[2.6rem] font-medium text-brand-navy mt-5 mb-7 leading-[1.2]`}>
                The Gandhi Co-operative Urban Bank Ltd.
              </h2>
              <p className={`${serif} text-lg md:text-xl text-brand-navy/85 leading-relaxed mb-6 border-l-2 border-brand-gold pl-5`}>
                Established in 1928, The Gandhi Co-operative Urban Bank Ltd. has been a pillar of financial strength and stability in the community for over 95 years. Our journey began with a simple mission: to provide accessible and reliable banking services to every individual and business.
              </p>
              <p className="text-slate-600 leading-relaxed mb-5">
                Over the decades, we have grown from a small cooperative bank to a trusted financial institution serving thousands of customers across multiple branches. Our commitment to excellence, integrity, and customer satisfaction has remained unwavering throughout our journey.
              </p>
              <p className="text-slate-600 leading-relaxed">
                Today, we continue to uphold the values and principles that were laid down by our founders, while embracing modern banking technology and innovation to serve you better.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative md:mr-5 md:mt-5"
            >
              <div className="absolute -top-5 -right-5 w-full h-full border border-brand-gold/70 rounded-sm hidden md:block" />
              <ImageWithFallback
                src={about1}
                alt="About Gandhi Bank"
                className="relative w-full h-[260px] md:h-[440px] object-cover rounded-sm shadow-[0_30px_60px_-30px_rgba(10,35,66,0.5)]"
              />
              <div className="absolute -bottom-7 left-5 md:left-8 bg-brand-navy px-6 py-5 md:px-8 md:py-6 rounded-sm shadow-xl text-center">
                <div className="text-sm uppercase tracking-[0.12em] text-slate-300">Established</div>
                <div className={`${serif} text-4xl md:text-5xl text-brand-gold leading-none mt-2`}>1928</div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Highlights */}
      <section className="relative bg-brand-navy py-16 md:py-24 overflow-hidden">
        <div className="absolute -top-48 -right-40 w-[36rem] h-[36rem] rounded-full bg-brand-gold/10 blur-3xl pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-4 md:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-12 lg:divide-x divide-white/15">
            {highlights.map((item, index) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="text-center px-3 md:px-8"
              >
                <div className="w-14 h-14 rounded-full border border-brand-gold/60 flex items-center justify-center mx-auto mb-6">
                  <item.icon strokeWidth={1.4} className="w-6 h-6 text-brand-gold" />
                </div>
                <h3 className={`${serif} text-xl md:text-[1.7rem] font-medium text-white mb-3 leading-snug`}>{item.title}</h3>
                <p className="text-sm text-slate-300 leading-relaxed">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* More about us */}
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="flex items-center gap-6 mb-10 md:mb-14">
            <h2 className={`${serif} text-3xl md:text-4xl font-medium text-brand-navy whitespace-nowrap`}>
              Know Us Better
            </h2>
            <div className="h-px flex-grow bg-brand-navy/10" />
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6">
            {moreAboutUs.map((page, index) => (
              <motion.div
                key={page.path}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08 }}
              >
                <Link
                  to={page.path}
                  className="group relative block h-44 md:h-64 rounded-sm overflow-hidden bg-brand-navy"
                >
                  <img
                    src={page.image}
                    alt=""
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-navy-deep via-brand-navy/85 to-brand-navy/60 transition-opacity duration-500 group-hover:opacity-90" />
                  <div className="absolute inset-x-0 bottom-0 p-4 md:p-6">
                    <span className="block h-px w-8 bg-brand-gold mb-3 transition-all duration-500 group-hover:w-14" />
                    <div className="flex items-end justify-between gap-3">
                      <h3 className={`${serif} text-lg md:text-2xl font-medium text-white leading-tight`}>{page.title}</h3>
                      <ArrowRight className="w-4 h-4 md:w-5 md:h-5 flex-shrink-0 text-brand-gold mb-1 transition-transform duration-300 group-hover:translate-x-1" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
