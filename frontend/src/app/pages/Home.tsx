import { Link } from 'react-router';
import { motion, AnimatePresence } from 'framer-motion';
import { Smartphone, Monitor, ShieldCheck, Newspaper, Landmark } from 'lucide-react';
import hero from '../../assets/home/home.png';
import savings from '../../assets/home/savings.png';
import investment from '../../assets/home/investment.png';
import {
  ArrowRight, Building2, Wallet, CreditCard, PiggyBank,
  Home as HomeIcon, GraduationCap, Car, Users, Shield,
  TrendingUp, Award, Calculator, MapPin, Download,
  ChevronLeft, ChevronRight
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { getHeroBanners } from '../../services/heroBannerService';

export function Home() {
  const [heroSlides, setHeroSlides] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [counts, setCounts] = useState({
    customers: 0,
    branches: 0,
    deposits: 0,
    loans: 0,
  });

  // Fetch dynamic Hero Banners
  useEffect(() => {
    const fetchSlides = async () => {
  try {
    const res = await getHeroBanners();

    console.log("API Response:", res.data);
    console.log("Slides:", res.data.data);

    setHeroSlides(res.data.data || []);
  } catch (err) {
    console.error("Failed to load hero slides:", err);
  } finally {
    setLoading(false);
  }
};
    fetchSlides();
  }, []);

  useEffect(() => {
  console.log("heroSlides:", heroSlides);
}, [heroSlides]);

  // 1. IMAGE PRELOADING TO PREVENT LAG
  useEffect(() => {
    if (heroSlides.length > 0) {
      heroSlides.forEach((slide) => {
        const img = new Image();
        img.src = slide.desktopImage;
        if (slide.mobileImage) {
          const imgMob = new Image();
          imgMob.src = slide.mobileImage;
        }
      });
    }
  }, [heroSlides]);

  // Statistics Counter Logic
  useEffect(() => {
    const duration = 2000;
    const steps = 60;
    const interval = duration / steps;
    const targets = { customers: 50000, branches: 25, deposits: 5000, loans: 10000 };

    let step = 0;
    const timer = setInterval(() => {
      step++;
      setCounts({
        customers: Math.floor((targets.customers / steps) * step),
        branches: Math.floor((targets.branches / steps) * step),
        deposits: Math.floor((targets.deposits / steps) * step),
        loans: Math.floor((targets.loans / steps) * step),
      });
      if (step >= steps) { clearInterval(timer); setCounts(targets); }
    }, interval);
    return () => clearInterval(timer);
  }, []);

  // Auto-play Carousel (dynamic autoplay configurations per slide)
  useEffect(() => {
    if (heroSlides.length <= 1) return;
    const currentSlideData = heroSlides[currentSlide];
    const autoPlay = currentSlideData?.autoSlideEnabled ?? true;
    const duration = currentSlideData?.autoSlideDuration ?? 6000;

    if (!autoPlay) return;

    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev === heroSlides.length - 1 ? 0 : prev + 1));
    }, duration);

    return () => clearInterval(timer);
  }, [currentSlide, heroSlides]);

  // Helpers for dynamic slide styles
  const getOverlayBackground = (slide: any) => {
    const opacity = (slide.overlayOpacity !== undefined ? slide.overlayOpacity : 40) / 100;
    const color = (slide.overlayColor || "Blue").toLowerCase();
    if (color === "black") {
      return `rgba(0, 0, 0, ${opacity})`;
    } else if (color === "blue") {
      return `rgba(10, 35, 66, ${opacity})`;
    } else if (color === "gold") {
      return `rgba(201, 162, 75, ${opacity})`;
    } else if (color === "none") {
      return "transparent";
    }
    if (color.startsWith("#")) {
      return color;
    }
    return `rgba(10, 35, 66, ${opacity})`;
  };

  const getAlignmentClasses = (alignment: string) => {
    const align = (alignment || "Left").toLowerCase();
    if (align === "center") {
      return {
        parent: "items-center text-center",
        inner: "text-center mx-auto items-center justify-center",
        badgeBorder: "border-x-2 border-[#C9A24B]",
        btnAlign: "justify-center"
      };
    } else if (align === "right") {
      return {
        parent: "items-end text-right",
        inner: "text-right ml-auto mr-0 items-end justify-end",
        badgeBorder: "border-r-4 border-[#C9A24B]",
        btnAlign: "justify-center md:justify-end"
      };
    }
    return {
      parent: "items-start text-left",
      inner: "text-left mr-auto ml-0 items-start justify-start",
      badgeBorder: "border-l-4 border-[#C9A24B]",
      btnAlign: "justify-center md:justify-start"
    };
  };

  const getButtonStyle = (style: string) => {
    if (style === "Secondary") {
      return "bg-[#0A2342] text-white border border-[#0A2342] hover:bg-[#C9A24B] hover:text-[#0A2342] hover:border-[#C9A24B]";
    } else if (style === "Outline") {
      return "bg-transparent text-white border-2 border-white hover:bg-white hover:text-[#0A2342]";
    }
    return "bg-[#C9A24B] text-[#0A2342] hover:bg-white hover:text-[#0A2342] border border-[#C9A24B]";
  };

  const products = [
    {
      icon: Wallet,
      title: 'Savings Account',
      category: 'Deposit',
      description: 'Secure your future with our high-interest savings accounts',
      link: '/deposits/savings-account',
      gradient: 'from-blue-600 to-blue-400',
      shadow: 'shadow-blue-200',
    },
    {
      icon: Building2,
      title: 'Current Account',
      category: 'Business',
      description: 'Seamless banking for your business needs and operations',
      link: '/deposits/current-account',
      gradient: 'from-emerald-600 to-teal-400',
      shadow: 'shadow-emerald-200',
    },
    {
      icon: PiggyBank,
      title: 'Fixed Deposit',
      category: 'Investment',
      description: 'Guaranteed returns with competitive interest rates',
      link: '/deposits/fixed-deposit',
      gradient: 'from-purple-600 to-indigo-400',
      shadow: 'shadow-purple-200',
    },
    {
      icon: CreditCard,
      title: 'Recurring Deposit',
      category: 'Investment',
      description: 'Build wealth systematically with monthly deposits',
      link: '/deposits/recurring-deposit',
      gradient: 'from-orange-500 to-amber-400',
      shadow: 'shadow-orange-200',
    },
    {
      icon: HomeIcon,
      title: 'Home Loan',
      category: 'Loan',
      description: 'Make your dream home a reality with easy EMI options',
      link: '/loans/home-loan',
      gradient: 'from-rose-600 to-red-400',
      shadow: 'shadow-red-200',
    },
    {
      icon: GraduationCap,
      title: 'Education Loan',
      category: 'Loan',
      description: 'Invest in your future with flexible education financing',
      link: '/loans/education-loan',
      gradient: 'from-indigo-600 to-blue-500',
      shadow: 'shadow-indigo-200',
    },
    {
      icon: Car,
      title: 'Vehicle Loan',
      category: 'Loan',
      description: 'Drive your dream vehicle today with quick approvals',
      link: '/loans/vehicle-loan',
      gradient: 'from-cyan-600 to-sky-400',
      shadow: 'shadow-cyan-200',
    },
    {
      icon: Award,
      title: 'Gold Loan',
      category: 'Loan',
      description: 'Instant liquidity against your gold ornaments',
      link: '/loans/gold-loan',
      gradient: 'from-yellow-500 to-orange-400',
      shadow: 'shadow-yellow-200',
    },
  ];

  const features = [
    { icon: Shield, title: 'Secure Banking', description: 'Advanced security measures to protect your money' },
    { icon: Users, title: 'Trusted Since 1928', description: '95+ years of serving the community with integrity' },
    { icon: TrendingUp, title: 'Best Interest Rates', description: 'Highly competitive rates on deposits and loans' },
    { icon: Award, title: 'Award Winning', description: 'Recognized for excellence in co-operative banking' },
  ];

  return (
    <div className="min-h-screen font-sans selection:bg-blue-100 selection:text-blue-900">

      {/* --- HERO CAROUSEL SECTION --- */}
      {/* --- UPDATED HERO CAROUSEL SECTION --- */}
      <section className="relative h-[55vh] md:h-[85vh] w-full overflow-hidden bg-[#0A2342]">
        {loading ? (
          <div className="absolute inset-0 flex items-center justify-center text-white">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#C9A24B]"></div>
          </div>
        ) : heroSlides.length > 0 ? (
          <>
            <AnimatePresence mode="wait">
              <motion.div
                key={currentSlide}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8, ease: "easeInOut" }}
                className="absolute inset-0"
              >
                {/* Desktop view image */}
                <img
                  src={heroSlides[currentSlide].desktopImage}
                  alt={heroSlides[currentSlide].title}
                  className={`w-full h-full object-cover object-center ${
                    heroSlides[currentSlide].mobileImage ? "hidden md:block" : "block"
                  }`}
                  loading="eager"
                />
                {/* Mobile view image (falls back to desktop if not defined) */}
                {heroSlides[currentSlide].mobileImage && (
                  <img
                    src={heroSlides[currentSlide].mobileImage}
                    alt={heroSlides[currentSlide].title}
                    className="w-full h-full object-cover object-center block md:hidden"
                    loading="eager"
                  />
                )}
                {/* Custom Overlay */}
                <div
                  className="absolute inset-0 transition-all duration-300"
                  style={{ backgroundColor: getOverlayBackground(heroSlides[currentSlide]) }}
                />
              </motion.div>
            </AnimatePresence>

            {/* Content Container */}
            <div className="relative z-10 h-full max-w-7xl mx-auto px-6 md:px-20 flex flex-col justify-center">
              {(() => {
                const alignStyles = getAlignmentClasses(heroSlides[currentSlide].textAlignment);
                return (
                  <div className={`flex flex-col w-full ${alignStyles.parent}`}>
                    <motion.div
                      key={`text-${currentSlide}`}
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.2, duration: 0.6 }}
                      className={`max-w-xl flex flex-col ${alignStyles.inner}`}
                    >
                      {heroSlides[currentSlide].badge && (
                        <span className={`inline-block px-3 py-1 mb-4 text-[10px] tracking-[0.2em] font-bold text-white ${alignStyles.badgeBorder} bg-white/10 backdrop-blur-md w-fit`}>
                          {heroSlides[currentSlide].badge}
                        </span>
                      )}
                      <h1 className="text-3xl md:text-6xl font-semibold text-white mb-4 md:mb-6 leading-tight tracking-tight">
                        {heroSlides[currentSlide].title}
                      </h1>
                      <p className="text-sm md:text-xl text-gray-300 mb-2 leading-relaxed max-w-md">
                        {heroSlides[currentSlide].subtitle}
                      </p>

                      {/* CTA Buttons */}
                      {heroSlides[currentSlide].buttons && heroSlides[currentSlide].buttons.length > 0 && (
                        <div className={`flex flex-wrap gap-4 items-center mt-6 md:mt-10 w-full ${alignStyles.btnAlign}`}>
                          {heroSlides[currentSlide].buttons.map((btn: any, idx: number) => {
                            const isExternal = btn.link.startsWith("http") || btn.link.startsWith("https");
                            const styleClass = getButtonStyle(btn.style);
                            const target = btn.openInNewTab ? "_blank" : undefined;
                            const rel = btn.openInNewTab ? "noopener noreferrer" : undefined;

                            if (isExternal) {
                              return (
                                <a
                                  key={idx}
                                  href={btn.link}
                                  target={target}
                                  rel={rel}
                                  className={`group w-fit px-6 py-3 md:px-8 md:py-4 rounded-full font-semibold flex items-center gap-3 transition-all duration-300 shadow-lg shadow-[#0A2342]/20 text-sm md:text-base ${styleClass}`}
                                >
                                  <span>{btn.text}</span>
                                  <ArrowRight className="w-4 h-4 md:w-5 md:h-5 group-hover:translate-x-2 transition-transform" />
                                </a>
                              );
                            }

                            return (
                              <Link
                                key={idx}
                                to={btn.link}
                                target={target}
                                rel={rel}
                                className={`group w-fit px-6 py-3 md:px-8 md:py-4 rounded-full font-semibold flex items-center gap-3 transition-all duration-300 shadow-lg shadow-[#0A2342]/20 text-sm md:text-base ${styleClass}`}
                              >
                                <span>{btn.text}</span>
                                <ArrowRight className="w-4 h-4 md:w-5 md:h-5 group-hover:translate-x-2 transition-transform" />
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </motion.div>
                  </div>
                );
              })()}
            </div>

            {/* --- LEFT ARROW --- */}
            {heroSlides.length > 1 && (
              <button
                onClick={() => setCurrentSlide(prev => prev === 0 ? heroSlides.length - 1 : prev - 1)}
                className="absolute left-2 md:left-8 top-1/2 -translate-y-1/2 z-30 p-2 md:p-4 rounded-full bg-[#0A2342]/20 text-white hover:bg-[#C9A24B] hover:scale-110 backdrop-blur-sm transition-all border border-white/10"
                aria-label="Previous Slide"
              >
                <ChevronLeft className="w-5 h-5 md:w-8 md:h-8" />
              </button>
            )}

            {/* --- RIGHT ARROW --- */}
            {heroSlides.length > 1 && (
              <button
                onClick={() => setCurrentSlide(prev => prev === heroSlides.length - 1 ? 0 : prev + 1)}
                className="absolute right-2 md:right-8 top-1/2 -translate-y-1/2 z-30 p-2 md:p-4 rounded-full bg-[#0A2342]/20 text-white hover:bg-[#C9A24B] hover:scale-110 backdrop-blur-sm transition-all border border-white/10"
                aria-label="Next Slide"
              >
                <ChevronRight className="w-5 h-5 md:w-8 md:h-8" />
              </button>
            )}

            {/* Dot Indicators */}
            {heroSlides.length > 1 && (
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex gap-2">
                {heroSlides.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentSlide(i)}
                    className={`h-1 transition-all duration-300 rounded-full cursor-pointer outline-none ${
                      currentSlide === i ? "w-8 bg-[#C9A24B]" : "w-2 bg-white/30 hover:bg-white/65"
                    }`}
                    aria-label={`Go to slide ${i + 1}`}
                  />
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-white text-sm">
            No active hero slides configured.
          </div>
        )}
      </section>

      {/* Quick Actions (Floating Grid) - FIXED OVERLAP */}
      <section className="relative z-20 py-12 max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { icon: Wallet, label: 'Savings', link: '/deposits/savings-account', bgColor: 'bg-blue-50', hoverBg: 'group-hover:bg-blue-600', iconColor: 'text-blue-600' },
            { icon: PiggyBank, label: 'FD Deposit', link: '/deposits/fixed-deposit', bgColor: 'bg-purple-50', hoverBg: 'group-hover:bg-purple-600', iconColor: 'text-purple-600' },
            { icon: CreditCard, label: 'Loans', link: '/loans/personal-loan', bgColor: 'bg-emerald-50', hoverBg: 'group-hover:bg-emerald-600', iconColor: 'text-emerald-600' },
            { icon: Calculator, label: 'Loan Calc', link: '/loans/loan-calculator', bgColor: 'bg-orange-50', hoverBg: 'group-hover:bg-orange-600', iconColor: 'text-orange-600' },
            { icon: MapPin, label: 'Branches', link: '/branches', bgColor: 'bg-rose-50', hoverBg: 'group-hover:bg-rose-600', iconColor: 'text-rose-600' },
            { icon: Download, label: 'Downloads', link: '/downloads', bgColor: 'bg-indigo-50', hoverBg: 'group-hover:bg-indigo-600', iconColor: 'text-indigo-600' },
          ].map((item, i) => (
            <Link
              key={i}
              to={item.link}
              className="bg-white/80 backdrop-blur-sm p-6 rounded-xl shadow-sm hover:shadow-md transition-all duration-300 group text-center border border-[#0A2342]/10 hover:border-[#C9A24B]/40 flex flex-col items-center hover:-translate-y-0.5"
            >
              <div className={`w-14 h-14 rounded-xl flex items-center justify-center mb-4 transition-all duration-300 group-hover:scale-105 ${item.bgColor} ${item.hoverBg}`}>
                <item.icon className={`w-7 h-7 transition-colors duration-300 ${item.iconColor} group-hover:text-white`} />
              </div>
              <p className="text-[11px] font-semibold text-gray-800 uppercase tracking-widest group-hover:text-blue-600 transition-colors">
                {item.label}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* --- PRODUCTS SECTION - 2 PER ROW ON MOBILE --- */}
      <section className="pb-4 p md:pb-14">
        <div className="max-w-7xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-20"
          >
            <h2 className="text-4xl md:text-5xl font-semibold text-gray-900 mb-6 tracking-tight">
              Our Products & <span className="text-[#C9A24B]">Services</span>
            </h2>
            <div className="w-20 h-1.5 bg-[#C9A24B] mx-auto rounded-full mb-8"></div>
            <p className="text-xl text-gray-500 max-w-2xl mx-auto leading-relaxed">
              Tailored financial solutions designed to help you save smarter and grow faster.
            </p>
          </motion.div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8">
            {products.map((product, index) => {
              const Icon = product.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ y: -4 }}
                >
                  <Link
                    to={product.link}
                    className={`group relative block h-full bg-white/85 backdrop-blur-sm rounded-xl border border-[#0A2342]/10 p-6 md:p-8 transition-all duration-300 hover:border-[#C9A24B]/40 hover:shadow-md hover:bg-white`}
                  >
                    <div className="relative z-10">
                      <div className={`inline-flex items-center justify-center w-12 h-12 md:w-16 md:h-16 mb-4 md:mb-8 rounded-xl bg-gradient-to-br ${product.gradient} shadow-lg transition-transform duration-500 group-hover:scale-110`}>
                        <Icon className="w-6 h-6 md:w-8 md:h-8 text-white" />
                      </div>
                      <span className="block text-[8px] md:text-[10px] uppercase tracking-widest font-semibold text-gray-400 mb-2 group-hover:text-[#C9A24B]">
                        {product.category}
                      </span>
                      <h3 className="text-lg md:text-2xl font-bold text-gray-900 mb-2 group-hover:text-[#C9A24B]">
                        {product.title}
                      </h3>
                      <p className="hidden md:block text-gray-500 text-sm leading-relaxed mb-8">
                        {product.description}
                      </p>
                      <div className="flex items-center text-[10px] md:text-sm font-bold text-[#C9A24B]">
                        <span>Explore</span>
                        <ArrowRight className="w-3 h-3 md:w-4 md:h-4 ml-1 md:ml-2 group-hover:translate-x-2 transition-transform" />
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>
      {/* --- NEW SECTION: QUICK INTEREST RATES --- */}
      <section className="py-16 ">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row items-end justify-between mb-12 gap-6">
            <div className="max-w-xl">
              <h2 className="text-3xl md:text-4xl font-bold text-[#0A2342] mb-4">Grow Your Wealth</h2>
              <p className="text-gray-600">Competitive interest rates designed to give your hard-earned money the growth it deserves.</p>
            </div>
            <Link to="/deposits/interest-rates" className="text-[#C9A24B] font-bold flex items-center gap-2 hover:underline">
              View All Rates <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { period: 'Savings Account', rate: '3.50%', note: 'Daily Balance basis', highlight: false },
              { period: '1 Year FD', rate: '7.25%', note: 'For General Public', highlight: true },
              { period: 'Senior Citizen FD', rate: '7.75%', note: 'Special Benefit', highlight: false },
            ].map((item, i) => (
              <div key={i} className={`p-8 rounded-2xl border-2 transition-all ${item.highlight ? 'border-[#C9A24B] bg-[#0A2342] text-white scale-105 shadow-xl' : 'border-gray-100 bg-gray-50 text-[#0A2342]'}`}>
                <p className={`text-sm font-bold mb-2 ${item.highlight ? 'text-[#C9A24B]' : 'text-gray-500'}`}>{item.period}</p>
                <div className="text-4xl font-black mb-2">{item.rate}<span className="text-lg font-normal text-gray-400"> p.a.</span></div>
                <p className={`text-xs ${item.highlight ? 'text-gray-300' : 'text-gray-500'}`}>{item.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --- NEW SECTION: DIGITAL BANKING SPOTLIGHT --- */}
      <section className="py-20 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col lg:flex-row items-center gap-16">
            <div className="lg:w-1/2 relative">
              <div className="absolute -top-10 -left-10 w-64 h-64 bg-[#C9A24B]/10 rounded-full blur-3xl" />
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                whileInView={{ opacity: 1, x: 0 }}
                className="relative z-10 bg-[#0A2342] p-8 md:p-12 rounded-[2rem] shadow-2xl"
              >
                <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">Banking at your <br /><span className="text-[#C9A24B]">Fingertips</span></h2>
                <div className="space-y-6">
                  {[
                    { icon: Smartphone, title: 'Mobile Banking', desc: 'Secure transactions via our mobile app' },
                    { icon: Monitor, title: 'Internet Banking', desc: 'Manage accounts from your home or office' },
                    { icon: ShieldCheck, title: 'Secure OTP', desc: 'Two-factor authentication for every login' },
                  ].map((feature, i) => (
                    <div key={i} className="flex gap-4">
                      <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0">
                        <feature.icon className="w-6 h-6 text-[#C9A24B]" />
                      </div>
                      <div>
                        <h4 className="text-white font-bold">{feature.title}</h4>
                        <p className="text-gray-400 text-sm">{feature.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <button className="mt-10 w-full py-4 bg-[#C9A24B] text-[#0A2342] font-bold rounded-xl hover:bg-white transition-colors">
                  Get Digital Access
                </button>
              </motion.div>
            </div>

            <div className="lg:w-1/2">
              <span className="text-[#C9A24B] font-bold tracking-widest uppercase text-sm">Experience Modernity</span>
              <h2 className="text-4xl font-bold text-[#0A2342] mt-4 mb-6 leading-tight">Tradition meets Technology</h2>
              <p className="text-gray-600 text-lg mb-8 leading-relaxed">
                We believe that age-old values of trust should be backed by modern technology. Our digital platforms are designed to be simple enough for all generations while being secure enough for the modern world.
              </p>
              <div className="grid grid-cols-2 gap-8">
                <div>
                  <h3 className="text-2xl font-bold text-[#0A2342]">24/7</h3>
                  <p className="text-gray-500 text-sm">System Uptime</p>
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-[#0A2342]">Instant</h3>
                  <p className="text-gray-500 text-sm">Fund Transfers</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- NEW SECTION: RECENT NEWS & NOTICES --- */}
      <section className="py-20 ">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center gap-4 mb-12">
            <div className="h-px flex-grow bg-gray-200" />
            <h2 className="text-2xl font-bold text-[#0A2342] flex items-center gap-3">
              <Newspaper className="text-[#C9A24B]" /> Latest Updates
            </h2>
            <div className="h-px flex-grow bg-gray-200" />
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { date: 'Oct 24, 2023', title: 'Auction Notice: Jewelry & Property', category: 'Auctions', link: '/auctions' },
              { date: 'Sep 15, 2023', title: 'Revised Interest Rates for Fixed Deposits', category: 'Rates', link: '/deposits/interest-rates' },
              { date: 'Aug 10, 2023', title: 'New Branch Opening in Vijayawada East', category: 'News', link: '/branches' },
            ].map((news, i) => (
              <Link key={i} to={news.link} className="group p-6 rounded-xl border border-gray-100 hover:border-[#C9A24B] transition-all bg-white hover:shadow-lg">
                <span className="text-[10px] font-bold text-[#C9A24B] uppercase tracking-widest">{news.category}</span>
                <h4 className="text-lg font-bold text-[#0A2342] my-3 group-hover:text-blue-700 transition-colors">{news.title}</h4>
                <div className="flex justify-between items-center mt-4">
                  <span className="text-sm text-gray-400">{news.date}</span>
                  <ArrowRight className="w-4 h-4 text-[#C9A24B] opacity-0 group-hover:opacity-100 transition-all" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      {/* Why Choose Us */}
      <section className="pb-10  md:pb-20 bg-[#F5F3EF] relative overflow-hidden">

        <div className="max-w-7xl mx-auto px-4">

          <div className="text-center mb-20">
            <span className="inline-flex items-center gap-3 text-[#C9A24B] font-semibold uppercase tracking-[0.2em] text-lg md:text-base mb-4">
              <div className="w-10 h-[2px] bg-[#C9A24B]" />
              Why Choose Us
              <div className="w-10 h-[2px] bg-[#C9A24B]" />
            </span>

            <h2 className="text-4xl md:text-6xl font-bold text-[#0A2342] mb-6">
              Banking Built on Trust
            </h2>

            <div className="w-20 h-1 bg-[#C9A24B] mx-auto rounded-full mb-6"></div>

            <p className="text-lg text-slate-600 max-w-3xl mx-auto">
              For over 95 years, Gandhi Co-operative Urban Bank has delivered
              secure, reliable and customer-focused banking services to
              individuals, families and businesses.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">

            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="
            bg-white
            rounded-3xl
            p-6
            md:p-8
            shadow-sm
            hover:shadow-xl
            hover:-translate-y-2
            transition-all
            duration-300
            text-center
            border
            border-slate-100
            group
          "
              >
                <div
                  className="
              w-16
              h-16
              md:w-20
              md:h-20
              mx-auto
              mb-6
              rounded-3xl
              bg-[#0A2342]
              flex
              items-center
              justify-center
              group-hover:bg-[#C9A24B]
              transition-all
              duration-300
            "
                >
                  <feature.icon
                    className="
                w-8
                h-8
                md:w-10
                md:h-10
                text-[#C9A24B]
                group-hover:text-white
                transition-all
                duration-300
              "
                  />
                </div>

                <h3 className="text-lg md:text-xl font-bold text-[#0A2342] mb-3">
                  {feature.title}
                </h3>

                <p className="text-sm md:text-base text-slate-600 leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}

          </div>
        </div>
      </section>
      {/* Statistics */}
      <section className="py-20 md:py-24 relative overflow-hidden bg-[#0A2342]">
        {/* thin gold accent line */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#C9A24B]/60 to-transparent" />
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-y-12 gap-x-6 divide-white/10 md:divide-x">
            {[
              { val: counts.customers.toLocaleString() + '+', label: 'Customers' },
              { val: counts.branches, label: 'Branches' },
              { val: `₹${counts.deposits}Cr+`, label: 'Deposits' },
              { val: counts.loans.toLocaleString() + '+', label: 'Loans' }
            ].map((stat, i) => (
              <div key={i} className="text-center px-2">
                <div className="text-4xl md:text-6xl font-semibold text-[#C9A24B] mb-3 tabular-nums tracking-tight">
                  {stat.val}
                </div>
                <div className="text-slate-300/70 font-medium uppercase tracking-[0.18em] text-[10px] md:text-xs">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 md:py-28">
        <div className="max-w-5xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="bg-gradient-to-br from-[#0A2342] via-[#0d2a4f] to-[#081C33] rounded-[2rem] md:rounded-[2.5rem] p-10 md:p-20 text-center relative overflow-hidden shadow-lg ring-1 ring-[#C9A24B]/20"
          >
            <div className="relative z-10">
              <h2 className="text-3xl md:text-5xl font-semibold text-white mb-6 tracking-tight">Ready to Get Started?</h2>
              <p className="text-base md:text-lg text-slate-300/80 mb-12 max-w-2xl mx-auto leading-relaxed">
                Experience the perfect blend of traditional values and digital convenience. Open your account today.
              </p>
              <div className="flex flex-col md:flex-row gap-4 md:gap-6 justify-center">
                <Link to="/contact" className="px-10 py-4 md:py-4 bg-[#C9A24B] text-[#0A2342] rounded-full font-semibold hover:bg-white transition-all shadow-md">
                  Contact Our Experts
                </Link>
                <Link to="/branches" className="px-10 py-4 md:py-4 bg-transparent text-white border border-white/30 rounded-full font-medium hover:bg-white/10 transition-all">
                  Find a Branch
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}