import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { motion } from 'framer-motion';
import {
  ArrowRight, Calculator, ChevronLeft, ChevronRight, Download,
  MapPin, MessageSquareWarning, Percent, type LucideIcon,
} from 'lucide-react';
import { serif } from '../common/PageHero';
import savingsImage from '../../../assets/deposit/savings.png';
import currentImage from '../../../assets/deposit/current_account.png';
import fixedImage from '../../../assets/deposit/fixed.png';
import recurringImage from '../../../assets/deposit/recurring.png';

// Figures shown beside the welcome text
const stats = (branchCount?: number) => [
  { value: '95+', label: 'Years' },
  { value: branchCount ?? '—', label: 'Branches' },
  { value: '50,000+', label: 'Customers' },
  { value: '₹5000 Cr+', label: 'Deposits' },
  { value: '10,000+', label: 'Loans' },
  { value: '1928', label: 'Established' },
];

const depositSchemes = [
  { title: 'Fixed Deposit', text: 'Secure your future with assured returns.', image: fixedImage, link: '/deposits/fixed-deposit' },
  { title: 'Recurring Deposit', text: 'Save a little every month and watch it grow.', image: recurringImage, link: '/deposits/recurring-deposit' },
  { title: 'Savings Account', text: 'Everyday banking with interest on your balance.', image: savingsImage, link: '/deposits/savings-account' },
  { title: 'Current Account', text: 'Smooth, flexible transactions for your business.', image: currentImage, link: '/deposits/current-account' },
];

// Product finder: category, then the pages under it
const productFinder: Record<string, { label: string; link: string }[]> = {
  Deposits: [
    { label: 'Savings Account', link: '/deposits/savings-account' },
    { label: 'Current Account', link: '/deposits/current-account' },
    { label: 'Fixed Deposit', link: '/deposits/fixed-deposit' },
    { label: 'Recurring Deposit', link: '/deposits/recurring-deposit' },
  ],
  Loans: [
    { label: 'Gold Loan', link: '/loans/gold-loan' },
    { label: 'Home Loan', link: '/loans/home-loan' },
    { label: 'Education Loan', link: '/loans/education-loan' },
    { label: 'Personal Loan', link: '/loans/personal-loan' },
    { label: 'Vehicle Loan', link: '/loans/vehicle-loan' },
    { label: 'Loan Against Deposits', link: '/loans/against-deposits-loan' },
    { label: 'Cash Credit Loan', link: '/loans/cash-credit-loan' },
    { label: 'Small Traders Loan', link: '/loans/small-traders-loan' },
    { label: 'Petty Traders Loan', link: '/loans/petty-traders-loan' },
  ],
  Services: [
    { label: 'Mobile Banking', link: '/services/mobile-banking' },
    { label: 'Internet Banking', link: '/services/internet-banking' },
    { label: 'Money Transfers', link: '/services/money-transfers' },
    { label: 'Debit Cards', link: '/services/debit-cards' },
    { label: 'Safe Deposit Lockers', link: '/services/safe-deposit-lockers' },
    { label: 'Service Charges', link: '/services/service-charges' },
  ],
};

const quickLinks: { icon: LucideIcon; label: string; link: string }[] = [
  { icon: Calculator, label: 'EMI Calculator', link: '/loans/loan-calculator' },
  { icon: Percent, label: 'Interest Rates', link: '/deposits/interest-rates' },
  { icon: MapPin, label: 'Branch Locator', link: '/branches' },
  { icon: Download, label: 'Downloads', link: '/investor-info/downloads' },
  { icon: MessageSquareWarning, label: 'Lodge a Complaint', link: '/contact' },
];

const eyebrowClass = 'text-sm font-semibold uppercase tracking-[0.12em] text-brand-gold-dark';
const cardClass = 'relative bg-white rounded-sm border border-brand-navy/10 shadow-[0_24px_50px_-34px_rgba(10,35,66,0.45)]';
const selectClass =
  'w-full px-3.5 py-2.5 bg-brand-cream-50 border border-brand-navy/15 rounded-sm text-sm text-brand-navy outline-none transition-colors cursor-pointer focus:border-brand-gold disabled:opacity-50 disabled:cursor-not-allowed';
const arrowClass =
  'w-9 h-9 rounded-full border border-brand-navy/15 bg-white flex items-center justify-center text-brand-navy transition-colors hover:bg-brand-navy hover:text-white hover:border-brand-navy cursor-pointer';

/** Home page introduction below the banner: welcome text with key figures and
    the deposit schemes on the left, a product finder and quick links on the right. */
export default function WelcomeSection({ branchCount }: { branchCount?: number }) {
  const navigate = useNavigate();
  const [category, setCategory] = useState('');
  const [product, setProduct] = useState('');
  const schemesRef = useRef<HTMLDivElement>(null);

  // Slide the deposit schemes by one card
  const scrollSchemes = (direction: 1 | -1) => {
    const track = schemesRef.current;
    if (!track) return;
    const card = track.firstElementChild as HTMLElement | null;
    track.scrollBy({ left: direction * ((card?.offsetWidth ?? 280) + 20), behavior: 'smooth' });
  };

  return (
    <section className="py-12 md:py-16">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-10 items-start">

          <div className="lg:col-span-9 min-w-0">
            {/* Welcome text and key figures */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="grid md:grid-cols-5 gap-8 md:gap-10 items-start"
            >
              <div className="md:col-span-3">
                <p className={eyebrowClass}>Our Legacy</p>
                <h2 className={`${serif} mt-3 text-2xl md:text-[2rem] text-brand-navy leading-[1.2]`}>
                  Welcome to The Gandhi Co-operative Urban Bank Ltd.
                </h2>
                <div className="mt-4 h-[3px] w-14 bg-brand-gold" />
                <p className="mt-5 text-[15px] md:text-base text-slate-600 leading-relaxed">
                  We are a co-operative urban bank headquartered in Vijayawada, serving individuals,
                  families and businesses since 1928. Across our branch network we offer deposits, loans
                  and digital banking services, built on a long-standing commitment to our customers.
                </p>
                <Link
                  to="/history"
                  className="group mt-5 inline-flex items-center gap-2 text-sm font-semibold text-brand-gold-dark hover:text-brand-navy transition-colors"
                >
                  Read Our Story
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>

              <div className="md:col-span-2 grid grid-cols-2 gap-3">
                {stats(branchCount).map((stat) => (
                  <div key={stat.label} className={`${cardClass} min-w-0 px-1 py-4 text-center`}>
                    <p className={`${serif} text-xl md:text-2xl text-brand-navy tabular-nums whitespace-nowrap`}>{stat.value}</p>
                    <p className="mt-1 text-sm font-semibold uppercase text-slate-500 break-words">{stat.label}</p>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Deposit schemes */}
            <div className="mt-12 md:mt-14">
              <div className="flex items-end justify-between gap-4 mb-6">
                <div>
                  <p className={eyebrowClass}>Your Growth</p>
                  <h2 className={`${serif} mt-2 text-2xl md:text-[1.75rem] text-brand-navy`}>Premium Deposit Schemes</h2>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => scrollSchemes(-1)} aria-label="Previous deposit schemes" className={arrowClass}>
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button type="button" onClick={() => scrollSchemes(1)} aria-label="Next deposit schemes" className={arrowClass}>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div
                ref={schemesRef}
                className="flex gap-5 overflow-x-auto snap-x snap-mandatory pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {depositSchemes.map((scheme) => (
                  <Link
                    key={scheme.title}
                    to={scheme.link}
                    className={`${cardClass} group flex-shrink-0 snap-start w-[78%] sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-2.5rem)/3)] overflow-hidden transition-colors hover:border-brand-gold/60`}
                  >
                    <div className="aspect-[16/10] overflow-hidden bg-brand-cream-200">
                      <img
                        src={scheme.image}
                        alt=""
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-5">
                      <h3 className="text-base font-semibold text-brand-navy transition-colors group-hover:text-brand-gold-dark">{scheme.title}</h3>
                      <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{scheme.text}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Product finder and quick links */}
          <aside className="lg:col-span-3 grid sm:grid-cols-2 lg:grid-cols-1 gap-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (product) navigate(product);
              }}
              className={`${cardClass} p-6`}
            >
              <h3 className={`${serif} text-lg text-brand-navy`}>Find Products</h3>
              <label htmlFor="finder-category" className="mt-5 mb-1.5 block text-sm font-semibold uppercase tracking-[0.12em] text-slate-500">
                I am looking for
              </label>
              <select
                id="finder-category"
                value={category}
                onChange={(e) => { setCategory(e.target.value); setProduct(''); }}
                className={selectClass}
              >
                <option value="">Select Category</option>
                {Object.keys(productFinder).map((name) => (
                  <option key={name} value={name}>{name}</option>
                ))}
              </select>

              <label htmlFor="finder-product" className="mt-4 mb-1.5 block text-sm font-semibold uppercase tracking-[0.12em] text-slate-500">
                Specific product
              </label>
              <select
                id="finder-product"
                value={product}
                onChange={(e) => setProduct(e.target.value)}
                disabled={!category}
                className={selectClass}
              >
                <option value="">Select Type</option>
                {(productFinder[category] ?? []).map((item) => (
                  <option key={item.link} value={item.link}>{item.label}</option>
                ))}
              </select>

              <button
                type="submit"
                disabled={!product}
                className="mt-5 w-full py-3 bg-brand-navy text-white rounded-sm text-sm font-semibold uppercase tracking-[0.12em] transition-colors hover:bg-brand-gold hover:text-brand-navy cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-brand-navy disabled:hover:text-white"
              >
                Go
              </button>
            </form>

            <div className={`${cardClass} p-6`}>
              <h3 className={`${serif} text-lg text-brand-navy pb-3 border-b border-brand-navy/10`}>Quick Links</h3>
              <ul className="mt-1 divide-y divide-brand-navy/[0.07]">
                {quickLinks.map((item) => (
                  <li key={item.label}>
                    <Link to={item.link} className="group flex items-center gap-3 py-3 text-sm font-medium text-brand-navy transition-colors hover:text-brand-gold-dark">
                      <item.icon strokeWidth={1.6} className="w-4 h-4 flex-shrink-0 text-brand-gold-dark" />
                      {item.label}
                      <ChevronRight className="ml-auto w-4 h-4 text-brand-navy/30 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
