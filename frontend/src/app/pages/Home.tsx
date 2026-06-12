import { Link } from 'react-router';
import { motion, AnimatePresence } from 'framer-motion';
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

// --- Hero Carousel Data ---
const heroSlides = [
  {
    title: "Secure Your Future",
    subtitle: "High-yield savings accounts designed for the modern dreamer and steady saver.",
    cta: "Open Account",
    link: "/deposits/savings-account",
    image: savings,
    label: "SAVINGS",
    accent: "border-blue-500"
  },
  {
    title: "Invest in Stability",
    subtitle: "Fixed Deposits with industry-leading returns. Safe. Secure. Trusted since 1928.",
    cta: "View Rates",
    link: "deposits/interest-rates",
    image: investment,
    label: "INVESTMENTS",
    accent: "border-purple-500"
  },
  {
    title: "Build Your Legacy",
    subtitle: "Home loans with minimal documentation and instant digital approval for your family.",
    cta: "Apply Now",
    link: "/loans/home-loan",
    image: hero,
    label: "HOME LOANS",
    accent: "border-rose-500"
  }
];

export function Home() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [counts, setCounts] = useState({
    customers: 0,
    branches: 0,
    deposits: 0,
    loans: 0,
  });

  // 1. IMAGE PRELOADING TO PREVENT LAG
  useEffect(() => {
    heroSlides.forEach((slide) => {
      const img = new Image();
      img.src = slide.image;
    });
  }, []);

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

  // Auto-play Carousel
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev === heroSlides.length - 1 ? 0 : prev + 1));
    }, 6000);
    return () => clearInterval(timer);
  }, []);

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
      <section className="relative h-[55vh] md:h-[85vh] w-full overflow-hidden bg-slate-900">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: "easeInOut" }}
            className="absolute inset-0"
          >
            <img 
              src={heroSlides[currentSlide].image} 
              alt={heroSlides[currentSlide].title}
              className="w-full h-full object-cover object-center" // object-center prevents awkward cutting
              loading="eager"
            />
            {/* Darker overlay for better text readability */}
            <div className="absolute inset-0 bg-black/50 md:bg-gradient-to-r md:from-black/80 md:via-black/40 md:to-transparent" />
          </motion.div>
        </AnimatePresence>

        {/* Content Container */}
        <div className="relative z-10 h-full max-w-7xl mx-auto px-6 md:px-20 flex flex-col justify-center">
          <motion.div
            key={`text-${currentSlide}`}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="max-w-xl text-center md:text-left"
          >
            <span className={`inline-block px-3 py-1 mb-4 text-[10px] tracking-[0.2em] font-bold text-white border-l-4 ${heroSlides[currentSlide].accent} bg-white/10 backdrop-blur-md`}>
              {heroSlides[currentSlide].label}
            </span>
            <h1 className="text-3xl md:text-7xl font-extrabold text-white mb-4 md:mb-6 leading-tight">
              {heroSlides[currentSlide].title}
            </h1>
            <p className="text-sm md:text-xl text-gray-300 mb-6 md:mb-10 leading-relaxed max-w-md mx-auto md:mx-0">
              {heroSlides[currentSlide].subtitle}
            </p>
            
            <Link
              to={heroSlides[currentSlide].link}
              className="group mx-auto md:mx-0 w-fit px-6 py-3 md:px-8 md:py-4 bg-[#0066cc] text-white rounded-full font-bold flex items-center gap-3 hover:bg-white hover:text-[#0066cc] transition-all duration-300 shadow-2xl shadow-blue-900/30"
            >
              <span className="text-sm md:text-base">{heroSlides[currentSlide].cta}</span>
              <ArrowRight className="w-4 h-4 md:w-5 md:h-5 group-hover:translate-x-2 transition-transform" />
            </Link>
          </motion.div>
        </div>

        {/* --- LEFT ARROW --- */}
        <button 
          onClick={() => setCurrentSlide(prev => prev === 0 ? heroSlides.length - 1 : prev - 1)}
          className="absolute left-2 md:left-8 top-1/2 -translate-y-1/2 z-30 p-2 md:p-4 rounded-full bg-black/20 text-white hover:bg-[#0066cc] hover:scale-110 backdrop-blur-sm transition-all border border-white/10"
          aria-label="Previous Slide"
        >
          <ChevronLeft className="w-5 h-5 md:w-8 md:h-8" />
        </button>

        {/* --- RIGHT ARROW --- */}
        <button 
          onClick={() => setCurrentSlide(prev => prev === heroSlides.length - 1 ? 0 : prev + 1)}
          className="absolute right-2 md:right-8 top-1/2 -translate-y-1/2 z-30 p-2 md:p-4 rounded-full bg-black/20 text-white hover:bg-[#0066cc] hover:scale-110 backdrop-blur-sm transition-all border border-white/10"
          aria-label="Next Slide"
        >
          <ChevronRight className="w-5 h-5 md:w-8 md:h-8" />
        </button>

        {/* Optional: Simple dot indicators at the bottom */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex gap-2">
          {heroSlides.map((_, i) => (
            <div 
              key={i} 
              className={`h-1 transition-all duration-300 rounded-full ${currentSlide === i ? 'w-8 bg-[#0066cc]' : 'w-2 bg-white/30'}`} 
            />
          ))}
        </div>
      </section>

      {/* Quick Actions (Floating Grid) - FIXED OVERLAP */}
      <section className="relative z-20 py-12 bg-white max-w-7xl mx-auto px-4">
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
              className="bg-white p-6 rounded-2xl shadow-xl hover:shadow-2xl transition-all group text-center border border-gray-100 flex flex-col items-center"
            >
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 transition-all duration-300 ${item.bgColor} ${item.hoverBg}`}>
                <item.icon className={`w-7 h-7 transition-colors duration-300 ${item.iconColor} group-hover:text-white`} />
              </div>
              <p className="text-[11px] font-black text-gray-800 uppercase tracking-widest group-hover:text-blue-600 transition-colors">
                {item.label}
              </p>
            </Link>
          ))}
        </div>     
      </section>

      {/* --- PRODUCTS SECTION - 2 PER ROW ON MOBILE --- */}
      <section className="py-24 bg-gray-50/50">
        <div className="max-w-7xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-20"
          >
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-6 tracking-tight">
              Our Products & <span className="text-[#0066cc]">Services</span>
            </h2>
            <div className="w-20 h-1.5 bg-[#0066cc] mx-auto rounded-full mb-8"></div>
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
                  whileHover={{ y: -8 }}
                >
                  <Link
                    to={product.link}
                    className={`group relative block h-full bg-white rounded-2xl border border-gray-100 p-6 md:p-8 transition-all duration-500 hover:border-transparent hover:shadow-2xl ${product.shadow}`}
                  >
                    <div className="relative z-10">
                      <div className={`inline-flex items-center justify-center w-12 h-12 md:w-16 md:h-16 mb-4 md:mb-8 rounded-xl bg-gradient-to-br ${product.gradient} shadow-lg transition-transform duration-500 group-hover:scale-110`}>
                        <Icon className="w-6 h-6 md:w-8 md:h-8 text-white" />
                      </div>
                      <span className="block text-[8px] md:text-[10px] uppercase tracking-widest font-black text-gray-400 mb-2 group-hover:text-[#0066cc]">
                        {product.category}
                      </span>
                      <h3 className="text-lg md:text-2xl font-bold text-gray-900 mb-2 group-hover:text-[#0066cc]">
                        {product.title}
                      </h3>
                      <p className="hidden md:block text-gray-500 text-sm leading-relaxed mb-8">
                        {product.description}
                      </p>
                      <div className="flex items-center text-[10px] md:text-sm font-bold text-[#0066cc]">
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

      {/* Why Choose Us - 2 PER ROW ON MOBILE */}
      <section className="py-28 bg-slate-950 text-white overflow-hidden relative">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-[#0066cc]/5 blur-[120px] rounded-full translate-x-1/2"></div>
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-black mb-6">Why Choose Gandhi Bank?</h2>
            <p className="text-lg text-slate-400">A heritage of trust, powered by modern technology.</p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-12">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="text-center group"
              >
                <div className="w-16 h-16 md:w-20 md:h-20 bg-white/5 rounded-2xl md:rounded-3xl flex items-center justify-center mx-auto mb-4 md:mb-6 backdrop-blur-xl border border-white/10 group-hover:bg-[#0066cc] group-hover:border-[#0066cc] transition-all duration-500">
                  <feature.icon className="w-8 h-8 md:w-10 md:h-10 text-[#0066cc] group-hover:text-white transition-colors" />
                </div>
                <h3 className="text-base md:text-xl font-bold mb-2">{feature.title}</h3>
                <p className="text-xs md:text-base text-slate-400 leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section className="py-24 bg-white border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-12">
            {[
              { val: counts.customers.toLocaleString() + '+', label: 'Customers' },
              { val: counts.branches, label: 'Branches' },
              { val: `₹${counts.deposits}Cr+`, label: 'Deposits' },
              { val: counts.loans.toLocaleString() + '+', label: 'Loans' }
            ].map((stat, i) => (
              <div key={i} className="text-center">
                <div className="text-3xl md:text-6xl font-black text-[#0066cc] mb-3 tabular-nums tracking-tighter">
                  {stat.val}
                </div>
                <div className="text-gray-500 font-bold uppercase tracking-widest text-[10px] md:text-xs">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-28 bg-white">
        <div className="max-w-5xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="bg-gradient-to-br from-slate-900 via-slate-800 to-blue-900 rounded-[2.5rem] md:rounded-[3rem] p-10 md:p-20 text-center relative overflow-hidden shadow-2xl"
          >
            <div className="relative z-10">
              <h2 className="text-3xl md:text-6xl font-black text-white mb-6">Ready to Get Started?</h2>
              <p className="text-base md:text-xl text-blue-100/70 mb-12 max-w-2xl mx-auto leading-relaxed">
                Experience the perfect blend of traditional values and digital convenience. Open your account today.
              </p>
              <div className="flex flex-col md:flex-row gap-4 md:gap-6 justify-center">
                <Link to="/contact" className="px-10 py-4 md:py-5 bg-[#0066cc] text-white rounded-full font-bold hover:bg-white hover:text-[#0066cc] transition-all shadow-xl">
                  Contact Our Experts
                </Link>
                <Link to="/branches" className="px-10 py-4 md:py-5 bg-white/10 text-white border border-white/20 backdrop-blur-md rounded-full font-bold hover:bg-white/20 transition-all">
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