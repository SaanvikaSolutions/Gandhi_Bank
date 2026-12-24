import { Link } from 'react-router';
import { motion, AnimatePresence } from 'framer-motion';
import { Smartphone, Monitor, ShieldCheck, Newspaper, Landmark } from 'lucide-react';
import hero from '../../assets/home/home.png';
import savings from '../../assets/home/savings.png';
import investment from '../../assets/home/investment.png';
import goldLoanHero from '../../assets/loans/gold.png';
import impsLogo from '../../assets/payments/imps.svg';
import rupayLogo from '../../assets/payments/rupay.svg';
import upiLogo from '../../assets/payments/upi.svg';
import {
  ArrowRight, Building2, Wallet, CreditCard, PiggyBank,
  Home as HomeIcon, GraduationCap, Car, Users, Shield,
  TrendingUp, Award, Calculator, MapPin, Download,
  ChevronLeft, ChevronRight, Coins, Vault, Clock, Zap, QrCode,
  ArrowLeftRight, Receipt, Check, Pause, Play
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { getHeroBanners } from '../../services/heroBannerService';
import { defaultHeroSlides } from '../data/defaultHeroSlides';
import WelcomeSection from '../components/home/WelcomeSection';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { getInterestRates } from '../../services/interestRateService';
import { defaultInterestRates, formatRateDate } from '../data/defaultInterestRates';

export function Home() {
  const [heroSlides, setHeroSlides] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentSlide, setCurrentSlide] = useState(0);
  const prefersReducedMotion = usePrefersReducedMotion();
  // Visitor pressed Pause, or is hovering / focused inside the hero
  const [heroPaused, setHeroPaused] = useState(false);
  const [heroInteracting, setHeroInteracting] = useState(false);
  const [rates, setRates] = useState(defaultInterestRates);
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

    const slides = res.data?.data || [];
    // Fall back to the default slides when the database has none
    setHeroSlides(slides.length > 0 ? slides : defaultHeroSlides);
  } catch (err) {
    console.error("Failed to load hero slides:", err);
    setHeroSlides(defaultHeroSlides);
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
    if (prefersReducedMotion) {
      setCounts(targets);
      return;
    }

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
  }, [prefersReducedMotion]);

  // Same rates as the Interest Rates page, so the two never disagree
  useEffect(() => {
    getInterestRates()
      .then((res) => {
        if (res.data?.success && res.data.data) {
          setRates((prev) => ({ ...prev, ...res.data.data }));
        }
      })
      .catch(() => {
        // Keep the default rates
      });
  }, []);

  // Auto-play Carousel (dynamic autoplay configurations per slide)
  useEffect(() => {
    if (heroSlides.length <= 1) return;
    const currentSlideData = heroSlides[currentSlide];
    const autoPlay = currentSlideData?.autoSlideEnabled ?? true;
    const duration = currentSlideData?.autoSlideDuration ?? 6000;

    // Never moves on its own for visitors who reduce motion, after Pause, or while being read or used
    if (!autoPlay || prefersReducedMotion || heroPaused || heroInteracting) return;

    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev === heroSlides.length - 1 ? 0 : prev + 1));
    }, duration);

    return () => clearInterval(timer);
  }, [currentSlide, heroSlides, prefersReducedMotion, heroPaused, heroInteracting]);

  // Home page rate tiles: savings plus the best fixed-deposit slab for the public and for senior citizens
  const bestDeposit = rates.depositRates.find((row) => row.highlight) ?? rates.depositRates[0];
  const quickRates = [
    { period: 'Savings Account', rate: rates.savingsRate, note: rates.savingsDescription, highlight: false },
    ...(bestDeposit
      ? [
          { period: 'Fixed Deposit', rate: bestDeposit.general, note: `${bestDeposit.period}, general public`, highlight: true },
          { period: 'Senior Citizen FD', rate: bestDeposit.senior, note: `${bestDeposit.period}, senior citizens`, highlight: false },
        ]
      : []),
  ];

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
        badgeBorder: "border-x-2 border-brand-gold",
        btnAlign: "justify-center"
      };
    } else if (align === "right") {
      return {
        parent: "items-end text-right",
        inner: "text-right ml-auto mr-0 items-end justify-end",
        badgeBorder: "border-r-4 border-brand-gold",
        btnAlign: "justify-center md:justify-end"
      };
    }
    return {
      parent: "items-start text-left",
      inner: "text-left mr-auto ml-0 items-start justify-start",
      badgeBorder: "border-l-4 border-brand-gold",
      btnAlign: "justify-center md:justify-start"
    };
  };

  const getHeroFallbackImage = (slide: any) => {
    const badge = (slide.badge || '').toLowerCase();
    if (badge.includes('gold')) return goldLoanHero;
    if (badge.includes('saving') || badge.includes('deposit')) return savings;
    return hero;
  };

  const getButtonStyle = (style: string) => {
    if (style === "Secondary") {
      return "bg-brand-navy text-white border border-brand-navy hover:bg-brand-gold hover:text-brand-navy hover:border-brand-gold";
    } else if (style === "Outline") {
      return "bg-transparent text-white border-2 border-white hover:bg-white hover:text-brand-navy";
    }
    return "bg-brand-gold text-brand-navy hover:bg-white hover:text-brand-navy border border-brand-gold";
  };

  const products = [
    {
      icon: Wallet,
      title: 'Savings Account',
      points: ['Passbook and cheque book facility', 'Nomination facility available'],
      category: 'Deposit',
      description: 'Secure your future with our high-interest savings accounts',
      link: '/deposits/savings-account',
      gradient: 'from-blue-600 to-blue-400',
      shadow: 'shadow-blue-200',
    },
    {
      icon: Landmark,
      title: 'Current Account',
      points: ['Built for traders and businesses', 'Cheque book facility'],
      category: 'Business',
      description: 'Seamless banking for your business needs and operations',
      link: '/deposits/current-account',
      gradient: 'from-emerald-600 to-teal-400',
      shadow: 'shadow-emerald-200',
    },
    {
      icon: PiggyBank,
      title: 'Fixed Deposit',
      points: ['Choice of flexible tenures', 'Additional rate for senior citizens'],
      category: 'Investment',
      description: 'Guaranteed returns with competitive interest rates',
      link: '/deposits/fixed-deposit',
      gradient: 'from-purple-600 to-indigo-400',
      shadow: 'shadow-purple-200',
    },
    {
      icon: Clock,
      title: 'Recurring Deposit',
      points: ['Fixed monthly instalments', 'Choice of flexible tenures'],
      category: 'Investment',
      description: 'Build wealth systematically with monthly deposits',
      link: '/deposits/recurring-deposit',
      gradient: 'from-orange-500 to-amber-400',
      shadow: 'shadow-orange-200',
    },
    {
      icon: Vault,
      title: 'Safe Deposit Lockers',
      points: ['Lockers in a choice of sizes', 'Nomination facility available'],
      category: 'Service',
      description: 'Keep your valuables and documents safe at the branch',
      link: '/services/safe-deposit-lockers',
    },
    {
      icon: Smartphone,
      title: 'Digital Banking',
      points: ['Mobile and internet banking', 'UPI, IMPS and RuPay debit card'],
      category: 'Service',
      description: 'Bank from anywhere with our digital channels',
      link: '/services/mobile-banking',
    },
    {
      icon: HomeIcon,
      title: 'Home Loan',
      points: ['Purchase, construction or renovation', 'Repay in easy monthly instalments'],
      category: 'Loan',
      description: 'Make your dream home a reality with easy EMI options',
      link: '/loans/home-loan',
      gradient: 'from-rose-600 to-red-400',
      shadow: 'shadow-red-200',
    },
    {
      icon: GraduationCap,
      title: 'Education Loan',
      points: ['For higher studies', 'Covers fees and related expenses'],
      category: 'Loan',
      description: 'Invest in your future with flexible education financing',
      link: '/loans/education-loan',
      gradient: 'from-indigo-600 to-blue-500',
      shadow: 'shadow-indigo-200',
    },
    {
      icon: Car,
      title: 'Vehicle Loan',
      points: ['Two-wheelers and four-wheelers', 'Simple documentation'],
      category: 'Loan',
      description: 'Drive your dream vehicle today with quick approvals',
      link: '/loans/vehicle-loan',
      gradient: 'from-cyan-600 to-sky-400',
      shadow: 'shadow-cyan-200',
    },
    {
      icon: Coins,
      title: 'Gold Loan',
      points: ['Loan against gold ornaments', 'Quick processing at the branch'],
      category: 'Loan',
      description: 'Instant liquidity against your gold ornaments',
      link: '/loans/gold-loan',
      gradient: 'from-yellow-500 to-orange-400',
      shadow: 'shadow-yellow-200',
    },
    {
      icon: Users,
      title: 'Personal Loan',
      points: ['For personal and family needs', 'Repay in easy monthly instalments'],
      category: 'Loan',
      description: 'Funds for the moments that matter, when you need them',
      link: '/loans/personal-loan',
    },
    {
      icon: Building2,
      title: 'Business Loans',
      points: ['Cash credit for working capital', 'Loans for small and petty traders'],
      category: 'Loan',
      description: 'Finance to run and grow your trade or business',
      link: '/loans/cash-credit-loan',
    },
  ];

  const features = [
    { icon: Shield, title: 'Secure Banking', description: 'Advanced security measures to protect your money' },
    { icon: Users, title: 'Trusted Since 1928', description: '95+ years of serving the community with integrity' },
    { icon: TrendingUp, title: 'Best Interest Rates', description: 'Highly competitive rates on deposits and loans' },
    { icon: Award, title: 'Award Winning', description: 'Recognized for excellence in co-operative banking' },
  ];

  // Heading style: the same system sans-serif as the logo, semi-bold
  const serif = "font-sans font-semibold! tracking-tight";

  // Shown in the scrolling ticker under the header and in the Latest Updates section
  const updates = [
    { date: 'Oct 24, 2023', title: 'Auction Notice: Jewelry & Property', category: 'Auctions', link: '/auctions' },
    { date: 'Sep 15, 2023', title: 'Revised Interest Rates for Fixed Deposits', category: 'Rates', link: '/deposits/interest-rates' },
    { date: 'Aug 10, 2023', title: 'New Branch Opening in Vijayawada East', category: 'News', link: '/branches' },
  ];

  return (
    <div className="min-h-screen font-sans selection:bg-brand-gold/30 selection:text-brand-navy">

      {/* --- SCROLLING UPDATES TICKER (pauses on hover / keyboard focus) --- */}
      <style>{`@keyframes home-ticker { from { transform: translateX(0); } to { transform: translateX(-50%); } }`}</style>
      <div className="relative z-10 flex items-stretch bg-brand-cream border-b border-brand-gold/40">
        <div className="relative z-10 flex items-center gap-2.5 flex-shrink-0 bg-brand-navy pl-4 pr-5 md:pl-8 md:pr-7 py-2.5 md:py-3">
          <span className="relative flex w-2 h-2">
            <span className="absolute inline-flex w-full h-full rounded-full bg-brand-gold opacity-75 animate-ping motion-reduce:hidden" />
            <span className="relative inline-flex w-2 h-2 rounded-full bg-brand-gold" />
          </span>
          <span className="text-sm font-semibold uppercase tracking-[0.12em] text-brand-gold-light whitespace-nowrap">
            Latest Updates
          </span>
        </div>

        <div className="group/ticker relative flex-1 overflow-hidden">
          <div className="flex w-max h-full items-center animate-[home-ticker_38s_linear_infinite] group-hover/ticker:[animation-play-state:paused] group-focus-within/ticker:[animation-play-state:paused] motion-reduce:[animation-play-state:paused]">
            {[0, 1, 2, 3].map((copy) => (
              <div key={copy} className="flex items-center" aria-hidden={copy > 0}>
                {updates.map((news, i) => (
                  <Link
                    key={i}
                    to={news.link}
                    tabIndex={copy > 0 ? -1 : undefined}
                    className="group flex items-center gap-3 px-6 md:px-8 whitespace-nowrap outline-none"
                  >
                    <span className="w-1.5 h-1.5 rotate-45 bg-brand-gold flex-shrink-0" />
                    <span className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-gold-dark">{news.category}</span>
                    <span className="text-sm font-medium text-brand-navy group-hover:underline group-focus-visible:underline underline-offset-4 decoration-brand-gold">{news.title}</span>
                    <span className="text-sm text-slate-700">{news.date}</span>
                  </Link>
                ))}
              </div>
            ))}
          </div>
          <div className="absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-brand-cream to-transparent pointer-events-none" />
        </div>
      </div>

      {/* --- HERO CAROUSEL SECTION --- */}
      <section
        className="relative h-[64vh] md:h-[86vh] w-full overflow-hidden bg-brand-navy"
        aria-roledescription="carousel"
        aria-label="Highlights"
        onMouseEnter={() => setHeroInteracting(true)}
        onMouseLeave={() => setHeroInteracting(false)}
        onFocus={() => setHeroInteracting(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setHeroInteracting(false);
        }}
      >
        {loading ? (
          <div className="absolute inset-0 flex items-center justify-center text-white">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-gold"></div>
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
                  onError={(event) => {
                    event.currentTarget.onerror = null;
                    event.currentTarget.src = getHeroFallbackImage(heroSlides[currentSlide]);
                  }}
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
                    onError={(event) => {
                      event.currentTarget.onerror = null;
                      event.currentTarget.src = getHeroFallbackImage(heroSlides[currentSlide]);
                    }}
                    className="w-full h-full object-cover object-center block md:hidden"
                    loading="eager"
                  />
                )}
                {/* Custom Overlay */}
                <div
                  className="absolute inset-0 transition-all duration-300"
                  style={{ backgroundColor: getOverlayBackground(heroSlides[currentSlide]) }}
                />
                {/* Bottom fade so the slide controls and floating quick links stay legible */}
                <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-brand-navy-deep/85 to-transparent" />
              </motion.div>
            </AnimatePresence>

            {/* Content Container */}
            <div className="relative z-10 h-full max-w-7xl mx-auto px-6 md:px-24 pb-24 md:pb-32 flex flex-col justify-center">
              {(() => {
                const slide = heroSlides[currentSlide];
                const hasGoldPromo = /gold/i.test(slide.badge || '');
                const alignStyles = getAlignmentClasses(hasGoldPromo ? 'Left' : slide.textAlignment);
                return (
                  <div className={`flex flex-col w-full ${alignStyles.parent}`}>
                    <motion.div
                      key={`text-${currentSlide}`}
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.2, duration: 0.6 }}
                      className={`max-w-2xl flex flex-col ${alignStyles.inner} ${hasGoldPromo ? 'lg:w-[48%]' : ''}`}
                    >
                      {heroSlides[currentSlide].badge && (
                        <span className="inline-block mb-5 md:mb-6 px-4 py-1.5 rounded-full bg-brand-gold text-sm tracking-[0.12em] font-bold uppercase text-brand-navy w-fit shadow-md">
                          {heroSlides[currentSlide].badge}
                        </span>
                      )}
                      <h1 className={`${serif} text-4xl md:text-6xl font-medium text-white mb-5 md:mb-7 leading-[1.1]`}>
                        {heroSlides[currentSlide].title}
                      </h1>
                      <p className="text-sm md:text-lg text-white/80 font-light mb-2 leading-relaxed max-w-lg">
                        {heroSlides[currentSlide].subtitle}
                      </p>

                      {/* CTA Buttons */}
                      {heroSlides[currentSlide].buttons && heroSlides[currentSlide].buttons.length > 0 && (
                        <div className={`flex flex-wrap gap-3 md:gap-4 items-center mt-6 md:mt-10 w-full ${alignStyles.btnAlign}`}>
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
                                  className={`group w-fit px-6 py-3 md:px-8 md:py-4 rounded-sm font-semibold uppercase tracking-[0.12em] flex items-center gap-3 transition-all duration-300 text-sm ${styleClass}`}
                                >
                                  <span>{btn.text}</span>
                                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                </a>
                              );
                            }

                            return (
                              <Link
                                key={idx}
                                to={btn.link}
                                target={target}
                                rel={rel}
                                className={`group w-fit px-6 py-3 md:px-8 md:py-4 rounded-sm font-semibold uppercase tracking-[0.12em] flex items-center gap-3 transition-all duration-300 text-sm ${styleClass}`}
                              >
                                <span>{btn.text}</span>
                                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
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

            {/* --- GOLD VALUE CHART: an illustrative tablet screen beside the Gold Loans slide on wide screens --- */}
            {/gold/i.test(heroSlides[currentSlide].badge || "") && (
              <div className="hidden lg:block absolute inset-x-0 top-0 bottom-0 z-20 pointer-events-none" aria-hidden="true">
                <div className="max-w-7xl mx-auto h-full px-24 flex justify-end items-center">
                  <motion.div
                    initial={{ opacity: 0, x: 60 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3, duration: 0.7 }}
                    className="relative -mb-6 [perspective:1400px]"
                  >
                    <div className="absolute -inset-10 rounded-full bg-brand-gold/20 blur-3xl" />
                    <div className="relative w-[400px] xl:w-[460px] rounded-[1.4rem] bg-brand-ink p-2.5 shadow-[0_40px_80px_-20px_rgba(0,0,0,0.8)] ring-1 ring-white/15 [transform:rotateY(-14deg)_rotateX(4deg)]">
                      <div className="rounded-[1rem] overflow-hidden bg-gradient-to-br from-brand-navy to-brand-navy-deep p-6 xl:p-7">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="text-sm font-semibold uppercase tracking-[0.12em] text-brand-gold-light">Gold Loan</p>
                            <p className="mt-2 text-sm text-slate-300">Loan against your ornaments</p>
                          </div>
                          <div className="text-right">
                            <p className="text-4xl xl:text-5xl font-semibold tracking-tight text-brand-gold-light [text-shadow:0_0_24px_rgba(226,197,130,0.55)]">75%</p>
                            <p className="mt-1 text-sm font-semibold uppercase tracking-[0.12em] text-slate-300">of gold value</p>
                          </div>
                        </div>

                        <svg viewBox="0 0 400 190" className="mt-5 w-full overflow-visible">
                          <defs>
                            <linearGradient id="gold-bar" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0" style={{ stopColor: 'var(--color-brand-gold-soft)' }} />
                              <stop offset="1" style={{ stopColor: 'var(--color-brand-gold)', stopOpacity: 0.25 }} />
                            </linearGradient>
                          </defs>
                          {[0, 1, 2, 3].map((line) => (
                            <line key={line} x1="0" x2="400" y1={40 + line * 45} y2={40 + line * 45} stroke="white" strokeOpacity="0.07" />
                          ))}
                          {[18,26,22,34,30,44,40,56,52,68,78,92].map((height, i) => (
                            <motion.rect
                              key={i}
                              x={8 + i * 32}
                              width="18"
                              rx="2"
                              fill="url(#gold-bar)"
                              initial={{ height: 0, y: 180 }}
                              animate={{ height: height * 1.7, y: 180 - height * 1.7 }}
                              transition={{ delay: 0.6 + i * 0.06, duration: 0.6, ease: "easeOut" }}
                            />
                          ))}
                          <motion.polyline
                            points="17,140 49,122 81,132 113,104 145,114 177,84 209,94 241,62 273,72 305,42 337,24 380,4"
                            fill="none"
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            style={{ stroke: 'var(--color-brand-gold-glow)', filter: "drop-shadow(0 0 6px rgba(255,233,168,0.8))" }}
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ delay: 0.9, duration: 1.4, ease: "easeOut" }}
                          />
                          <motion.polygon
                            points="368,2 392,-6 384,18"
                            style={{ fill: 'var(--color-brand-gold-glow)' }}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 2.2, duration: 0.3 }}
                          />
                        </svg>

                        <div className="mt-5 grid grid-cols-3 divide-x divide-white/10 border-t border-white/10 pt-4 text-center">
                          {[
                            { label: "Up to", value: "₹25 Lakhs" },
                            { label: "Interest", value: "9.00% p.a." },
                            { label: "Approval", value: "Instant" },
                          ].map((item) => (
                            <div key={item.label}>
                              <p className="text-sm font-semibold uppercase tracking-[0.12em] text-slate-400">{item.label}</p>
                              <p className="mt-1 text-sm font-semibold text-white tabular-nums">{item.value}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </div>
              </div>
            )}

            {/* --- PHONE MOCK-UP: an illustrative app screen beside the Mobile App slide on wide screens --- */}
            {/mobile/i.test(heroSlides[currentSlide].badge || "") && (
              <div className="hidden lg:block absolute inset-x-0 top-0 bottom-0 z-20 pointer-events-none" aria-hidden="true">
                <style>{`@keyframes phone-float { 0%, 100% { transform: translateY(0) rotate(-6deg); } 50% { transform: translateY(-12px) rotate(-6deg); } }`}</style>
                <div className="max-w-7xl mx-auto h-full px-24 flex justify-end items-center">
                  <motion.div
                    initial={{ opacity: 0, y: 60 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3, duration: 0.7 }}
                    className="relative mr-6 xl:mr-16 -mb-10"
                  >
                    <div className="absolute -inset-10 rounded-full bg-brand-gold/25 blur-3xl" />
                    <div className="relative w-[250px] xl:w-[270px] rounded-[2.4rem] bg-brand-ink p-2.5 shadow-[0_40px_80px_-20px_rgba(0,0,0,0.75)] ring-1 ring-white/20 animate-[phone-float_6s_ease-in-out_infinite] motion-reduce:animate-none motion-reduce:-rotate-6">
                      <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-24 h-5 rounded-b-2xl bg-brand-ink z-10" />
                      <div className="rounded-[1.9rem] overflow-hidden bg-brand-cream-100">
                        {/* App header */}
                        <div className="bg-gradient-to-br from-brand-navy to-brand-navy-light px-5 pt-9 pb-6 text-white">
                          <p className="text-sm font-semibold uppercase tracking-[0.12em] text-brand-gold-light">Gandhi Urban Bank</p>
                          <p className="mt-4 text-sm text-slate-300">Total Balance</p>
                          <p className="mt-0.5 text-[26px] font-semibold tracking-tight tabular-nums">₹2,48,650</p>
                          <span className="inline-block mt-3 rounded-full bg-white/15 px-3 py-1 text-sm font-semibold uppercase tracking-wider">Savings ·· 4821</span>
                        </div>
                        {/* Quick actions */}
                        <div className="grid grid-cols-3 gap-2 px-4 -mt-4">
                          {[
                            { icon: ArrowLeftRight, label: "Transfer" },
                            { icon: QrCode, label: "Scan & Pay" },
                            { icon: Receipt, label: "Bills" },
                          ].map((action) => (
                            <div key={action.label} className="flex flex-col items-center gap-1.5 rounded-xl bg-white py-3 shadow-[0_8px_18px_-10px_rgba(10,35,66,0.5)]">
                              <span className="w-8 h-8 rounded-full bg-brand-navy flex items-center justify-center">
                                <action.icon strokeWidth={1.8} className="w-4 h-4 text-brand-gold" />
                              </span>
                              <span className="text-sm font-semibold text-brand-navy">{action.label}</span>
                            </div>
                          ))}
                        </div>
                        {/* Recent transactions */}
                        <div className="px-5 pt-5 pb-7">
                          <div className="flex items-center justify-between mb-3">
                            <p className="text-sm font-semibold text-brand-navy">Recent transactions</p>
                            <p className="text-sm font-semibold text-brand-gold-dark">See all</p>
                          </div>
                          {[
                            { name: "Salary credit", date: "Today", amount: "+ ₹42,000", credit: true },
                            { name: "Electricity bill", date: "Yesterday", amount: "- ₹1,850", credit: false },
                            { name: "UPI to Ramesh", date: "12 Jun", amount: "- ₹650", credit: false },
                            { name: "FD interest", date: "10 Jun", amount: "+ ₹2,995", credit: true },
                          ].map((row) => (
                            <div key={row.name} className="flex items-center justify-between py-2.5 border-t border-brand-navy/10">
                              <div>
                                <p className="text-sm font-medium text-brand-navy leading-tight">{row.name}</p>
                                <p className="text-sm text-slate-500">{row.date}</p>
                              </div>
                              <p className={`text-sm font-semibold tabular-nums ${row.credit ? "text-emerald-600" : "text-brand-navy"}`}>{row.amount}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </div>
              </div>
            )}

            {/* --- PAYMENT & SERVICE TILES: shown beside the Digital Banking slide on wide screens --- */}
            {/digital/i.test(heroSlides[currentSlide].badge || "") && (
              <div className="hidden xl:block absolute inset-x-0 top-[46%] z-20 pointer-events-none">
                <div className="max-w-7xl mx-auto px-24 flex justify-end">
                  <div className="grid grid-cols-4 gap-3 pointer-events-auto">
                    {[
                      { mark: "IMPS", note: "Instant transfers", icon: Zap, logo: impsLogo, link: "/services/money-transfers" },
                      { mark: "RuPay", note: "Debit cards", icon: CreditCard, logo: rupayLogo, link: "/services/debit-cards" },
                      { mark: "NEFT · RTGS", note: "Bank transfers", icon: Landmark, logo: undefined, link: "/services/money-transfers" },
                      { mark: "UPI", note: "Scan and pay", icon: QrCode, logo: upiLogo, link: "/services/mobile-banking" },
                      { mark: "Housing Loan", note: "Own your home", icon: HomeIcon, link: "/loans/home-loan" },
                      { mark: "Gold Loan", note: "Against ornaments", icon: Coins, link: "/loans/gold-loan" },
                      { mark: "Mobile App", note: "Bank on the go", icon: Smartphone, link: "/services/mobile-banking" },
                      { mark: "Secure", note: "256-bit encryption", icon: ShieldCheck, link: "/services/internet-banking" },
                    ].map((tile, i) => (
                      <motion.div
                        key={tile.mark}
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.35 + i * 0.06, duration: 0.4 }}
                      >
                        <Link
                          to={tile.link}
                          className="group flex flex-col items-center justify-center text-center w-[124px] h-[92px] rounded-md bg-white/95 backdrop-blur-sm border border-white/60 shadow-[0_14px_30px_-14px_rgba(6,23,45,0.8)] transition-all duration-300 hover:bg-white hover:-translate-y-1 hover:border-brand-gold"
                        >
                          {tile.logo ? (
                            /* Official mark of the payment network */
                            <img src={tile.logo} alt={tile.mark} className="h-7 max-w-[92px] object-contain mb-1" />
                          ) : (
                            <>
                              <tile.icon strokeWidth={1.6} className="w-5 h-5 text-brand-gold-dark mb-1.5" />
                              <span className="text-sm font-bold italic tracking-tight text-brand-navy leading-none">{tile.mark}</span>
                            </>
                          )}
                          <span className="mt-1 text-sm font-semibold uppercase tracking-[0.1em] text-slate-500 leading-none">{tile.note}</span>
                        </Link>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* --- SIDE ARROWS (desktop): round buttons at the middle of each edge --- */}
            {heroSlides.length > 1 && (
              <>
                <button
                  onClick={() => setCurrentSlide(prev => prev === 0 ? heroSlides.length - 1 : prev - 1)}
                  className="hidden md:flex absolute left-5 top-[45%] -translate-y-1/2 z-30 w-12 h-12 items-center justify-center rounded-full bg-brand-navy-deep/45 backdrop-blur-sm border border-white/20 text-white hover:bg-brand-gold hover:text-brand-navy hover:border-brand-gold transition-colors cursor-pointer"
                  aria-label="Previous Slide"
                >
                  <ChevronLeft strokeWidth={1.8} className="w-6 h-6" />
                </button>
                <button
                  onClick={() => setCurrentSlide(prev => prev === heroSlides.length - 1 ? 0 : prev + 1)}
                  className="hidden md:flex absolute right-5 top-[45%] -translate-y-1/2 z-30 w-12 h-12 items-center justify-center rounded-full bg-brand-navy-deep/45 backdrop-blur-sm border border-white/20 text-white hover:bg-brand-gold hover:text-brand-navy hover:border-brand-gold transition-colors cursor-pointer"
                  aria-label="Next Slide"
                >
                  <ChevronRight strokeWidth={1.8} className="w-6 h-6" />
                </button>
              </>
            )}

            {/* --- SLIDE CONTROLS: progress lines and counter (plus arrows on phones) --- */}
            {heroSlides.length > 1 && (
              <div className="absolute bottom-16 md:bottom-24 inset-x-0 z-30">
                <div className="max-w-7xl mx-auto px-6 md:px-24 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {heroSlides.map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setCurrentSlide(i)}
                        className="py-3 cursor-pointer outline-none group/dot"
                        aria-label={`Go to slide ${i + 1}`}
                      >
                        <span
                          className={`block h-[2px] transition-all duration-500 ${
                            currentSlide === i ? "w-12 md:w-16 bg-brand-gold" : "w-6 md:w-8 bg-white/40 group-hover/dot:bg-white/80"
                          }`}
                        />
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-3 md:gap-4">
                    {!prefersReducedMotion && (
                      <button
                        type="button"
                        onClick={() => setHeroPaused((paused) => !paused)}
                        className="w-9 h-9 flex items-center justify-center rounded-full border border-white/40 text-white hover:bg-white hover:text-brand-navy hover:border-white transition-colors"
                        aria-label={heroPaused ? 'Play slideshow' : 'Pause slideshow'}
                        title={heroPaused ? 'Play slideshow' : 'Pause slideshow'}
                      >
                        {heroPaused ? <Play strokeWidth={1.8} className="w-4 h-4" /> : <Pause strokeWidth={1.8} className="w-4 h-4" />}
                      </button>
                    )}
                    <span className={`${serif} text-white text-base md:text-lg tabular-nums`} aria-live="polite">
                      {String(currentSlide + 1).padStart(2, "0")}
                      <span className="text-white/50 text-sm"> / {String(heroSlides.length).padStart(2, "0")}</span>
                    </span>
                    <button
                      onClick={() => setCurrentSlide(prev => prev === 0 ? heroSlides.length - 1 : prev - 1)}
                      className="md:hidden w-9 h-9 flex items-center justify-center rounded-full border border-white/40 text-white hover:bg-white hover:text-brand-navy hover:border-white transition-colors"
                      aria-label="Previous Slide"
                    >
                      <ChevronLeft strokeWidth={1.5} className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => setCurrentSlide(prev => prev === heroSlides.length - 1 ? 0 : prev + 1)}
                      className="md:hidden w-9 h-9 flex items-center justify-center rounded-full border border-white/40 text-white hover:bg-white hover:text-brand-navy hover:border-white transition-colors"
                      aria-label="Next Slide"
                    >
                      <ChevronRight strokeWidth={1.5} className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-white text-sm">
            No active hero slides configured.
          </div>
        )}
      </section>

      {/* --- QUICK ACTIONS: single card floating over the hero --- */}
      <section className="relative z-20 max-w-7xl mx-auto px-4 md:px-8 -mt-7 md:-mt-9">
        <div className="relative bg-white rounded-md overflow-hidden border border-brand-navy/[0.06] shadow-[0_24px_50px_-28px_rgba(10,35,66,0.45)]">
          <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-brand-gold via-brand-gold-pale to-brand-gold" />
          <div className="grid grid-cols-4 lg:grid-cols-8 gap-y-1 px-1 md:px-2 py-2 lg:divide-x lg:divide-brand-navy/[0.08]">
            {[
              { icon: Coins, label: 'Gold Loan', link: '/loans/gold-loan' },
              { icon: HomeIcon, label: 'Housing Loan', link: '/loans/home-loan' },
              { icon: GraduationCap, label: 'Education Loan', link: '/loans/education-loan' },
              { icon: Vault, label: 'Safe Lockers', link: '/services/safe-deposit-lockers' },
              { icon: PiggyBank, label: 'Fixed Deposit', link: '/deposits/fixed-deposit' },
              { icon: Clock, label: 'Recurring Deposit', link: '/deposits/recurring-deposit' },
              { icon: Zap, label: 'IMPS', link: '/services/money-transfers' },
              { icon: QrCode, label: 'UPI Payments', link: '/services/mobile-banking' },
            ].map((item, i) => (
              <Link
                key={i}
                to={item.link}
                className="group flex flex-col xl:flex-row items-center justify-center gap-1.5 xl:gap-2.5 text-center px-1 py-2.5 xl:py-3 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-gold"
              >
                <item.icon strokeWidth={1.6} className="w-6 h-6 xl:w-7 xl:h-7 flex-shrink-0 text-brand-gold-dark transition-transform duration-300 group-hover:-translate-y-0.5" />
                <p className="text-sm font-semibold leading-tight xl:whitespace-nowrap text-brand-navy transition-colors duration-300 group-hover:text-brand-gold-dark">
                  {item.label}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* --- WELCOME: legacy text, key figures, deposit schemes, product finder --- */}
      <WelcomeSection />

      {/* --- WHY CHOOSE US --- */}
      <section className="pt-4 pb-10 md:pt-6 md:pb-12">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="relative lg:col-span-5 md:ml-4 md:mt-4"
            >
              <div className="absolute -top-4 -left-4 w-full h-full border border-brand-gold/70 rounded-sm hidden md:block" />
              <img
                src={investment}
                alt="A couple planning their savings together"
                className="relative w-full aspect-[16/10] object-cover rounded-sm shadow-[0_30px_60px_-30px_rgba(10,35,66,0.5)]"
                loading="lazy"
              />
              <div className="absolute -bottom-5 right-4 md:right-6 bg-brand-navy px-5 py-3.5 rounded-sm shadow-xl text-center">
                <div className={`${serif} text-3xl text-brand-gold leading-none`}>95+</div>
                <div className="mt-1.5 text-sm uppercase tracking-[0.12em] text-slate-300">Years of Trust</div>
              </div>
            </motion.div>

            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-3 text-brand-gold-dark font-semibold uppercase tracking-[0.12em] text-sm">
                <span className="w-10 h-px bg-brand-gold" />
                Why Choose Us
              </span>

              <h2 className={`${serif} text-3xl md:text-4xl font-medium text-brand-navy mt-3 mb-3 leading-[1.15]`}>
                Banking Built on Trust
              </h2>

              <p className="text-base text-slate-600 leading-relaxed">
                For over 95 years, Gandhi Co-operative Urban Bank has delivered
                secure, reliable and customer-focused banking services to
                individuals, families and businesses.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 mt-5">
                {features.map((feature, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="flex gap-3.5 border-t border-brand-navy/10 py-3.5"
                  >
                    <feature.icon strokeWidth={1.4} className="w-6 h-6 flex-shrink-0 text-brand-gold-dark mt-0.5" />

                    <div>
                      <h3 className={`${serif} text-base font-medium text-brand-navy mb-0.5`}>
                        {feature.title}
                      </h3>

                      <p className="text-sm text-slate-600 leading-relaxed">
                        {feature.description}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* --- PRODUCTS SECTION: photo-led groups, 2 PER ROW ON MOBILE --- */}
      <section className="py-12 md:py-16 bg-white border-y border-brand-navy/10">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-8 md:mb-10"
          >
            <span className="inline-flex items-center gap-3 text-brand-gold-dark font-semibold uppercase tracking-[0.12em] text-sm">
              <span className="w-10 h-px bg-brand-gold" />
              What We Offer
              <span className="w-10 h-px bg-brand-gold" />
            </span>
            <h2 className={`${serif} text-4xl md:text-5xl font-medium text-brand-navy mt-4 mb-3 leading-[1.15]`}>
              Our Products & <span className="italic text-brand-gold-muted">Services</span>
            </h2>
            <p className="text-base md:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
              Tailored financial solutions designed to help you save smarter and grow faster.
            </p>
          </motion.div>

          <div className="space-y-4 md:space-y-6">
            {[
              { heading: 'Deposits & Accounts', image: savings, alt: 'A piggy bank beside a jar of savings and stacked coins', flip: false, ratio: 1672 / 941, coinDrop: true, keySwing: false, items: products.filter((product) => product.category !== 'Loan') },
              { heading: 'Loan Solutions', image: hero, alt: 'A family holding the keys to their new home', flip: true, ratio: 1717 / 916, coinDrop: false, keySwing: true, items: products.filter((product) => product.category === 'Loan') },
            ].map((group) => (
              <div key={group.heading} className="grid lg:grid-cols-12 gap-3 md:gap-5">
                <div className={`relative lg:col-span-4 min-h-[200px] md:min-h-[260px] rounded-sm overflow-hidden [container-type:size] ${group.flip ? 'lg:order-last' : ''}`}>
                  {/* Sized exactly like the cover-cropped photo so overlays can be pinned to points in it */}
                  <div
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
                    style={{ aspectRatio: group.ratio, width: `max(100cqw, calc(100cqh * ${group.ratio}))` }}
                  >
                    <img
                      src={group.image}
                      alt={group.alt}
                      className="absolute inset-0 w-full h-full object-cover"
                      loading="lazy"
                    />

                    {/* The photo's own coin drops into the slot. Its resting copy in the photo is painted
                        over with a piece of the wall behind it, and a cut-out of the same coin is animated.
                        All positions are fractions of the 1672x941 photo. */}
                    {group.coinDrop && (
                      <div aria-hidden="true" className="motion-reduce:hidden">
                        <style>{`
                          @keyframes coin-drop {
                            0% { top: 12%; opacity: 0; animation-timing-function: ease-in; }
                            6% { opacity: 1; }
                            30% { top: 77.62%; opacity: 1; animation-timing-function: linear; }
                            46% { top: 77.62%; animation-timing-function: ease-in; }
                            62%, 100% { top: 101%; opacity: 1; }
                          }
                          @keyframes coin-glow {
                            0%, 50% { opacity: 0; transform: scale(0.3); }
                            60% { opacity: 0.95; transform: scale(1); }
                            80%, 100% { opacity: 0; transform: scale(1.9); }
                          }
                          @keyframes coin-plus {
                            0%, 56% { opacity: 0; transform: translateY(0); }
                            66% { opacity: 1; }
                            94%, 100% { opacity: 0; transform: translateY(-190%); }
                          }
                        `}</style>

                        {/* Wall patch hiding the coin that is part of the photo (stops at the piggy bank's outline) */}
                        <div
                          className="absolute left-[54.07%] top-[27.84%] w-[6.34%] h-[10.627%] overflow-hidden"
                          style={{
                            clipPath: 'polygon(0 0, 100% 0, 100% 85.2%, 0 96.5%)',
                            maskImage: 'linear-gradient(to right, transparent, #000 15%, #000 85%, transparent), linear-gradient(to bottom, transparent, #000 15%)',
                            maskComposite: 'intersect',
                            WebkitMaskImage: 'linear-gradient(to right, transparent, #000 15%, #000 85%, transparent), linear-gradient(to bottom, transparent, #000 15%)',
                            WebkitMaskComposite: 'source-in',
                          }}
                        >
                          <img src={group.image} alt="" className="absolute max-w-none w-[1577.36%] h-[941%] left-[-852.83%] top-[-162%]" />
                        </div>

                        {/* Falling coin, clipped along the piggy bank's outline so it sinks into the slot */}
                        <div
                          className="absolute left-[54.07%] top-0 w-[6.34%] h-[38.47%]"
                          style={{ clipPath: 'polygon(0 0, 100% 0, 100% 95.9%, 0 99%)' }}
                        >
                          {/* The photo only shows the coin's upper half (the rest is inside the slot),
                              so the whole coin is that half plus a mirrored copy below it */}
                          <div className="absolute left-[18.87%] w-[63.2%] h-[30.94%] animate-[coin-drop_4s_infinite]">
                            {[false, true].map((mirrored) => (
                              <div
                                key={String(mirrored)}
                                className={`absolute inset-x-0 h-1/2 overflow-hidden ${mirrored ? 'top-[49.5%] -scale-y-100' : 'top-0'}`}
                                style={{ clipPath: 'polygon(3% 100%, 3% 58%, 10% 33%, 26% 13%, 50% 3%, 76% 16%, 91% 46%, 98% 80%, 98% 100%)' }}
                              >
                                <img src={group.image} alt="" className="absolute max-w-none w-[2495.5%] h-[1680.36%] left-[-1379.1%] top-[-501.79%]" />
                              </div>
                            ))}
                          </div>
                        </div>

                        <span className="absolute left-[57.2%] top-[37.7%] -translate-x-1/2 -translate-y-1/2 w-[9%] aspect-square rounded-full bg-[radial-gradient(circle,rgba(255,233,168,0.95)_0%,rgba(226,184,75,0.5)_40%,transparent_70%)] animate-[coin-glow_4s_ease-out_infinite]" />
                        <span className="absolute left-[60.5%] top-[28%] text-sm md:text-xl font-bold text-brand-gold-glow [text-shadow:0_1px_6px_rgba(6,23,45,0.7)] animate-[coin-plus_4s_ease-out_infinite]">+₹</span>
                      </div>
                    )}

                    {/* The photo's own house keys swing from the fingers. The still keys are painted over
                        with the blurred background beside them, and a cut-out of the same keys is rotated
                        about the point where they are held. Positions are fractions of the 1717x916 photo. */}
                    {group.keySwing && (
                      <div aria-hidden="true" className="motion-reduce:hidden">
                        <style>{`
                          @keyframes key-swing {
                            0%, 100% { transform: rotate(-8deg); }
                            50% { transform: rotate(8deg); }
                          }
                          @keyframes key-twinkle {
                            0%, 100% { opacity: 0; transform: scale(0.3) rotate(0deg); }
                            50% { opacity: 1; transform: scale(1) rotate(45deg); }
                          }
                        `}</style>

                        {/* Background patch: a thin strip from just right of the keys, stretched sideways */}
                        <div
                          className="absolute left-[55.795%] top-[35.59%] w-[3.611%] h-[13.319%] overflow-hidden"
                          style={{
                            maskImage: 'linear-gradient(to right, transparent, #000 12%, #000 88%, transparent), linear-gradient(to bottom, transparent, #000 8%, #000 92%, transparent)',
                            maskComposite: 'intersect',
                            WebkitMaskImage: 'linear-gradient(to right, transparent, #000 12%, #000 88%, transparent), linear-gradient(to bottom, transparent, #000 8%, #000 92%, transparent)',
                            WebkitMaskComposite: 'source-in',
                          }}
                        >
                          <img src={group.image} alt="" className="absolute max-w-none w-[21462.5%] h-[750.82%] left-[-12762.5%] top-[-267.21%]" />
                        </div>

                        {/* Swinging keys */}
                        <div
                          className="absolute left-[56.2%] top-[34.79%] w-[2.815%] h-[13.683%] overflow-hidden origin-[55.2%_-1.6%] animate-[key-swing_2.6s_ease-in-out_infinite]"
                          style={{ clipPath: 'polygon(34.5% 0.5%, 72.4% 0.5%, 91% 9%, 93.1% 20.2%, 82.8% 28.2%, 69% 34.3%, 98.6% 44.1%, 98.6% 47.9%, 87.6% 48.4%, 87.6% 64.4%, 61.4% 64.4%, 61.4% 91.5%, 53.1% 99.5%, 40.7% 97.9%, 33.1% 91.5%, 33.1% 64.4%, 12.4% 64.4%, 12.4% 48.4%, 2.1% 47.9%, 2.1% 44.1%, 32.4% 34.3%, 21.4% 28.2%, 14.5% 20.2%, 15.9% 9%)' }}
                        >
                          <img src={group.image} alt="" className="absolute max-w-none w-[3552.5%] h-[730.86%] left-[-1996.6%] top-[-254.26%]" />
                        </div>

                        <span className="absolute left-[59.6%] top-[38.2%] text-sm md:text-base leading-none text-brand-gold-glow [text-shadow:0_0_8px_rgba(255,233,168,0.9)] animate-[key-twinkle_2.6s_ease-in-out_infinite]">✦</span>
                        <span className="absolute left-[59.1%] top-[43.2%] text-[7px] md:text-sm leading-none text-brand-gold-glow [text-shadow:0_0_8px_rgba(255,233,168,0.9)] animate-[key-twinkle_2.6s_ease-in-out_1.3s_infinite_backwards]">✦</span>
                      </div>
                    )}
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-navy-deep via-brand-navy/45 to-brand-navy/10" />
                  <div className="absolute inset-x-0 bottom-0 p-6 md:p-8">
                    <span className="block w-10 h-px bg-brand-gold mb-4" />
                    <h3 className={`${serif} text-2xl md:text-3xl font-medium text-white leading-tight`}>
                      {group.heading}
                    </h3>
                  </div>
                </div>

                <div className="lg:col-span-8 grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
                  {group.items.map((product, index) => {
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
                          className="group relative flex flex-col h-full bg-brand-cream-50 rounded-sm border border-brand-navy/10 p-3.5 md:p-4 overflow-hidden transition-all duration-300 hover:bg-white hover:border-brand-gold/50 hover:shadow-[0_24px_50px_-28px_rgba(10,35,66,0.45)]"
                        >
                          <span className="absolute left-0 top-0 h-[2px] w-0 bg-brand-gold transition-all duration-500 group-hover:w-full" />
                          <div className="flex items-center gap-3 mb-2.5">
                            <div className="w-9 h-9 flex-shrink-0 rounded-full border border-brand-gold/60 flex items-center justify-center transition-colors duration-300 group-hover:bg-brand-navy group-hover:border-brand-navy">
                              <Icon strokeWidth={1.5} className="w-4 h-4 text-brand-gold-dark transition-colors duration-300 group-hover:text-brand-gold" />
                            </div>
                            <div className="min-w-0">
                              <span className="block text-sm uppercase tracking-[0.2em] font-semibold text-slate-500">
                                {product.category}
                              </span>
                              <h3 className={`${serif} text-sm md:text-base text-brand-navy leading-snug`}>
                                {product.title}
                              </h3>
                            </div>
                          </div>
                          <p className="hidden md:block text-slate-600 text-sm leading-relaxed">
                            {product.description}
                          </p>
                          <ul className="hidden md:block mt-2.5 mb-3 space-y-1">
                            {product.points.map((point) => (
                              <li key={point} className="flex items-start gap-2 text-sm text-slate-600">
                                <Check strokeWidth={2.2} className="w-3 h-3 flex-shrink-0 text-brand-gold-dark mt-0.5" />
                                {point}
                              </li>
                            ))}
                          </ul>
                          <div className="mt-auto pt-1 flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.12em] text-brand-navy transition-colors group-hover:text-brand-gold-dark">
                            <span>Explore</span>
                            <ArrowRight className="w-3 h-3 group-hover:translate-x-1.5 transition-transform" />
                          </div>
                        </Link>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --- QUICK INTEREST RATES --- */}
      <section className="relative py-12 md:py-16 bg-brand-navy overflow-hidden">
        <div className="absolute -top-48 -right-40 w-[36rem] h-[36rem] rounded-full bg-brand-gold/10 blur-3xl pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-4 md:px-8">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            <div className="lg:col-span-4">
              <span className="inline-flex items-center gap-3 text-brand-gold font-semibold uppercase tracking-[0.12em] text-sm">
                <span className="w-10 h-px bg-brand-gold" />
                Interest Rates
              </span>
              <h2 className={`${serif} text-4xl md:text-5xl font-medium text-white mt-5 mb-5 leading-[1.15]`}>Grow Your Wealth</h2>
              <p className="text-slate-300 leading-relaxed mb-3">Competitive interest rates designed to give your hard-earned money the growth it deserves.</p>
              {formatRateDate(rates.lastUpdated) && (
                <p className="text-sm text-brand-gold-light mb-6">
                  Rates effective from <time>{formatRateDate(rates.lastUpdated)}</time>
                </p>
              )}
              <Link to="/deposits/interest-rates" className="group w-fit text-brand-gold text-sm font-semibold uppercase tracking-[0.12em] flex items-center gap-3 border border-brand-gold/60 rounded-sm px-6 py-3.5 hover:bg-brand-gold hover:text-brand-navy transition-colors">
                View All Rates <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-3 md:divide-x divide-white/15">
              {quickRates.map((item, i) => (
                <div key={i} className="py-7 md:py-4 md:px-8 lg:px-10 border-t border-white/15 md:border-t-0">
                  <p className={`text-sm font-semibold mb-4 uppercase tracking-[0.2em] ${item.highlight ? 'text-brand-gold' : 'text-slate-300'}`}>{item.period}</p>
                  <div className={`${serif} text-5xl lg:text-6xl font-medium mb-4 tabular-nums whitespace-nowrap ${item.highlight ? 'text-brand-gold' : 'text-white'}`}>{item.rate}<span className="font-sans text-sm font-normal text-slate-400"> p.a.</span></div>
                  <p className="text-sm text-slate-300">{item.note}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* --- PERSONAL AND CORPORATE BANKING --- */}
      <section className="py-10 md:py-14 bg-brand-cream border-y border-brand-gold/30">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="mb-6 md:mb-8">
            <span className="inline-flex items-center gap-3 text-brand-gold-dark font-semibold uppercase tracking-[0.12em] text-sm">
              <span className="w-8 h-px bg-brand-gold" />
              Banking for every need
            </span>
            <h2 className={`${serif} text-3xl md:text-4xl font-medium text-brand-navy mt-3`}>Choose your banking</h2>
          </div>

          <div className="grid md:grid-cols-2 gap-4 md:gap-6">
            <Link
              to="/deposits/savings-account"
              className="group flex items-center justify-between gap-5 min-h-36 p-5 md:p-7 bg-brand-navy text-white border border-brand-navy rounded-sm transition-colors hover:border-brand-gold"
            >
              <span className="flex items-start gap-4 min-w-0">
                <span className="flex-shrink-0 w-11 h-11 flex items-center justify-center border border-brand-gold/70 rounded-full text-brand-gold-light">
                  <Users strokeWidth={1.5} className="w-5 h-5" />
                </span>
                <span>
                  <span className="block text-sm font-semibold uppercase tracking-[0.2em] text-brand-gold-light">For individuals and families</span>
                  <span className={`${serif} block text-xl md:text-2xl mt-2`}>Personal Banking</span>
                  <span className="block text-sm text-slate-200 mt-1">Savings accounts and everyday banking services.</span>
                </span>
              </span>
              <ArrowRight className="w-5 h-5 flex-shrink-0 text-brand-gold-light transition-transform group-hover:translate-x-1" />
            </Link>

            <Link
              to="/deposits/current-account"
              className="group flex items-center justify-between gap-5 min-h-36 p-5 md:p-7 bg-white text-brand-navy border border-brand-navy/20 border-t-2 border-t-brand-gold rounded-sm transition-colors hover:border-brand-gold"
            >
              <span className="flex items-start gap-4 min-w-0">
                <span className="flex-shrink-0 w-11 h-11 flex items-center justify-center border border-brand-gold/70 rounded-full text-brand-gold-dark">
                  <Building2 strokeWidth={1.5} className="w-5 h-5" />
                </span>
                <span>
                  <span className="block text-sm font-semibold uppercase tracking-[0.2em] text-brand-gold-dark">For businesses and institutions</span>
                  <span className={`${serif} block text-xl md:text-2xl mt-2`}>Corporate Banking</span>
                  <span className="block text-sm text-slate-600 mt-1">Current accounts and business banking services.</span>
                </span>
              </span>
              <ArrowRight className="w-5 h-5 flex-shrink-0 text-brand-gold-dark transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>

      {/* --- DIGITAL BANKING SPOTLIGHT --- */}
      <section className="py-12 md:py-16 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
            <div>
              <span className="inline-flex items-center gap-3 text-brand-gold-dark font-semibold uppercase tracking-[0.12em] text-sm">
                <span className="w-10 h-px bg-brand-gold" />
                Experience Modernity
              </span>
              <h2 className={`${serif} text-4xl md:text-5xl font-medium text-brand-navy mt-5 mb-6 leading-[1.15]`}>Tradition meets Technology</h2>
              <p className="text-slate-600 text-base md:text-lg mb-7 leading-relaxed">
                We believe that age-old values of trust should be backed by modern technology. Our digital platforms are designed to be simple enough for all generations while being secure enough for the modern world.
              </p>
              <div className="flex flex-wrap gap-2.5 mb-8">
                {[
                  { label: 'UPI Payments', link: '/services/mobile-banking' },
                  { label: 'IMPS', link: '/services/money-transfers' },
                  { label: 'NEFT / RTGS', link: '/services/money-transfers' },
                  { label: 'RuPay Debit Card', link: '/services/debit-cards' },
                  { label: 'Internet Banking', link: '/services/internet-banking' },
                ].map((channel) => (
                  <Link
                    key={channel.label}
                    to={channel.link}
                    className="px-3.5 py-2 bg-white border border-brand-navy/10 rounded-sm text-sm font-semibold text-brand-navy transition-colors hover:border-brand-gold hover:text-brand-gold-dark"
                  >
                    {channel.label}
                  </Link>
                ))}
              </div>
              <div className="flex gap-10 md:gap-14">
                <div className="border-l border-brand-gold pl-5">
                  <h3 className={`${serif} text-3xl md:text-4xl font-medium text-brand-navy`}>24/7</h3>
                  <p className="text-slate-500 text-sm uppercase tracking-[0.12em] mt-2">System Uptime</p>
                </div>
                <div className="border-l border-brand-gold pl-5">
                  <h3 className={`${serif} text-3xl md:text-4xl font-medium text-brand-navy`}>Instant</h3>
                  <p className="text-slate-500 text-sm uppercase tracking-[0.12em] mt-2">Fund Transfers</p>
                </div>
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="relative bg-white p-6 md:p-8 rounded-sm border border-brand-navy/10 shadow-[0_30px_70px_-35px_rgba(10,35,66,0.45)]"
            >
              <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-brand-gold via-brand-gold-pale to-brand-gold" />
              <h2 className={`${serif} text-3xl md:text-4xl font-medium text-brand-navy mb-4 leading-tight`}>Banking at your <br /><span className="italic text-brand-gold-muted">Fingertips</span></h2>
              <div className="divide-y divide-brand-navy/10">
                {[
                  { icon: Smartphone, title: 'Mobile Banking', desc: 'Secure transactions via our mobile app' },
                  { icon: Monitor, title: 'Internet Banking', desc: 'Manage accounts from your home or office' },
                  { icon: ShieldCheck, title: 'Secure OTP', desc: 'Two-factor authentication for every login' },
                ].map((feature, i) => (
                  <div key={i} className="flex items-center gap-4 py-4">
                    <div className="w-12 h-12 rounded-full border border-brand-gold/60 flex items-center justify-center flex-shrink-0">
                      <feature.icon strokeWidth={1.4} className="w-5 h-5 text-brand-gold-dark" />
                    </div>
                    <div>
                      <h4 className="text-brand-navy font-semibold">{feature.title}</h4>
                      <p className="text-slate-600 text-sm mt-0.5">{feature.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <Link to="/services/mobile-banking" className="mt-4 block w-full py-3.5 bg-brand-navy text-white text-center text-sm font-semibold uppercase tracking-[0.12em] rounded-sm hover:bg-brand-gold hover:text-brand-navy transition-colors">
                Get Digital Access
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* --- RECENT NEWS & NOTICES --- */}
      <section className="py-10 md:py-14 bg-white border-y border-brand-navy/10">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="flex items-center gap-6 mb-6 md:mb-8">
            <h2 className={`${serif} text-3xl md:text-4xl font-medium text-brand-navy whitespace-nowrap`}>
              Latest Updates
            </h2>
            <div className="h-px flex-grow bg-brand-navy/10" />
            <Newspaper strokeWidth={1.4} className="w-6 h-6 text-brand-gold flex-shrink-0" />
          </div>

          <div className="grid md:grid-cols-3 gap-x-10">
            {updates.map((news, i) => (
              <Link key={i} to={news.link} className="group flex flex-col border-t-2 border-brand-navy/10 hover:border-brand-gold pt-6 pb-8 md:pb-2 transition-colors duration-300">
                <span className="text-sm font-semibold text-brand-gold-dark uppercase tracking-[0.12em]">{news.category}</span>
                <h4 className={`${serif} text-xl md:text-2xl font-medium text-brand-navy mt-3 mb-5 leading-snug`}>{news.title}</h4>
                <div className="mt-auto flex justify-between items-center">
                  <span className="text-sm text-slate-700">{news.date}</span>
                  <ArrowRight className="w-4 h-4 text-brand-gold-dark -translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-300" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section className="py-10 md:py-14">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-y-12 gap-x-6 divide-brand-navy/10 md:divide-x">
            {[
              { val: counts.customers.toLocaleString() + '+', label: 'Customers' },
              { val: counts.branches, label: 'Branches' },
              { val: `₹${counts.deposits}Cr+`, label: 'Deposits' },
              { val: counts.loans.toLocaleString() + '+', label: 'Loans' }
            ].map((stat, i) => (
              <div key={i} className="text-center px-2">
                <div className={`${serif} text-3xl md:text-4xl lg:text-5xl font-medium text-brand-navy mb-3 tabular-nums whitespace-nowrap`}>
                  {stat.val}
                </div>
                <div className="text-brand-gold-dark font-semibold uppercase tracking-[0.12em] text-sm">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="pb-8 md:pb-10">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative bg-brand-navy rounded-sm px-8 py-12 md:px-20 md:py-14 text-center overflow-hidden"
          >
            <div className="absolute -bottom-56 left-1/2 -translate-x-1/2 w-[44rem] h-[28rem] rounded-full bg-brand-gold/10 blur-3xl pointer-events-none" />
            <div className="absolute inset-3 md:inset-4 border border-brand-gold/30 rounded-sm pointer-events-none" />
            <div className="relative z-10">
              <span className="block w-12 h-px bg-brand-gold mx-auto mb-6" />
              <h2 className={`${serif} text-3xl md:text-5xl font-medium text-white mb-4 leading-tight`}>Ready to Get Started?</h2>
              <p className="text-base md:text-lg text-slate-300 mb-8 max-w-2xl mx-auto leading-relaxed">
                Experience the perfect blend of traditional values and digital convenience. Open your account today.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/contact" className="px-9 py-4 bg-brand-gold text-brand-navy rounded-sm text-sm font-semibold uppercase tracking-[0.12em] hover:bg-white transition-colors">
                  Contact Our Experts
                </Link>
                <Link to="/branches" className="px-9 py-4 bg-transparent text-white border border-white/40 rounded-sm text-sm font-semibold uppercase tracking-[0.12em] hover:bg-white hover:text-brand-navy transition-colors">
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
