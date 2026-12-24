import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { MapPin, Phone, Clock, File, Mail, Loader2, Search, X, Navigation, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import headerBanner from "../../../assets/headerbanner.jpg";
import { PageHero, SectionHeading, serif } from '../../components/common/PageHero';
import { getBranches } from '../../../services/branchService'; // Import the service

// Define the interface to match your backend model
interface Branch {
  _id: string;
  name: string;
  address: string;
  phone: string;
  mail: string;
  workingDays: string;
  timings: string;
  city: string;
  ifsc: string; // Note: using 'ifsc' to match backend
  micr: string;
}

// Google Maps search text for a branch, built from its address
const mapQuery = (branch: Branch) =>
  encodeURIComponent(`Gandhi Co-operative Urban Bank, ${branch.address}`);

export function Branches() {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [search, setSearch] = useState('');

  // Match the search text against every field shown on the card
  const query = search.trim().toLowerCase();
  const filteredBranches = query
    ? branches.filter((branch) =>
        [branch.name, branch.city, branch.address, branch.phone, branch.mail, branch.ifsc, branch.micr]
          .some((field) => field?.toLowerCase().includes(query))
      )
    : branches;

  // Fetch data from backend on component mount
  useEffect(() => {
    const fetchBranches = async () => {
      try {
        const response = await getBranches();
        const payload = response.data;
        const branchList = Array.isArray(payload)
          ? payload
          : Array.isArray(payload?.data)
            ? payload.data
            : null;

        if (!branchList) {
          throw new Error("Branch response did not contain a list");
        }

        setBranches(branchList);
        setLoadError(false);
      } catch (error) {
        console.error("Error fetching branches:", error);
        setBranches([]);
        setLoadError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchBranches();
  }, []);

  return (
    <div className="min-h-screen selection:bg-brand-gold/30 selection:text-brand-navy">
      <PageHero
        image={headerBanner}
        eyebrow="Our Network"
        title="Our Branches"
        description="With branches across Vijayawada and surrounding regions, Gandhi Co-operative Urban Bank is committed to providing convenient, reliable and customer-focused banking services wherever you are."
        parent={{ label: 'About Us', path: '/about' }}
      />

      {/* Network figures: floats over the bottom edge of the hero */}
      <section className="relative z-20 max-w-7xl mx-auto px-4 md:px-8 -mt-6 md:-mt-12">
        <div className="relative inline-grid grid-cols-2 divide-x divide-brand-navy/10 bg-white rounded-sm overflow-hidden shadow-[0_30px_70px_-30px_rgba(10,35,66,0.45)]">
          <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-brand-gold via-brand-gold-pale to-brand-gold" />
          <div className="px-7 py-5 md:px-12 md:py-7 text-center">
            <h4 className={`${serif} text-3xl md:text-4xl font-medium text-brand-navy tabular-nums`}>
              {loading ? "..." : branches.length > 0 ? `${branches.length}+` : "—"}
            </h4>
            <p className="mt-1.5 text-sm font-semibold uppercase tracking-[0.2em] text-brand-gold-dark">Branches</p>
          </div>
          <div className="px-7 py-5 md:px-12 md:py-7 text-center">
            <h4 className={`${serif} text-3xl md:text-4xl font-medium text-brand-navy`}>95+</h4>
            <p className="mt-1.5 text-sm font-semibold uppercase tracking-[0.2em] text-brand-gold-dark">Years of Trust</p>
          </div>
        </div>
      </section>

      {/* Branches Grid Section */}
      <section className="py-14 md:py-24">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <SectionHeading eyebrow="Find Us" title="Branch Directory" className="mb-8 md:mb-10" />

          {/* Search Bar */}
          {!loading && branches.length > 0 && (
            <div className="mb-8 md:mb-10 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
              <div className="relative w-full sm:max-w-md">
                <Search strokeWidth={1.6} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-brand-gold-dark" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by branch, city, address or IFSC"
                  aria-label="Search branches"
                  className="w-full bg-white rounded-sm border border-brand-navy/15 pl-11 pr-10 py-3 text-sm text-brand-navy placeholder:text-slate-400 outline-none transition-colors focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/20"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-brand-navy transition-colors"
                  >
                    <X strokeWidth={1.8} className="w-4 h-4" />
                  </button>
                )}
              </div>
              <p className="text-sm font-semibold uppercase tracking-[0.12em] text-slate-500">
                {query
                  ? `${filteredBranches.length} of ${branches.length} branches`
                  : `${branches.length} branches`}
              </p>
            </div>
          )}

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2 className="w-10 h-10 animate-spin text-brand-gold" />
              <p className="mt-4 text-slate-500">Locating branches...</p>
            </div>
          ) : loadError ? (
            <div role="alert" className="flex flex-col items-center gap-3 border border-brand-navy/10 bg-white px-5 py-12 text-center">
              <AlertCircle className="h-9 w-9 text-brand-gold-dark" />
              <h3 className={`${serif} text-xl font-medium text-brand-navy`}>Branch details are temporarily unavailable</h3>
              <p className="max-w-lg text-sm leading-relaxed text-slate-600">
                Please try again later, or contact the bank for branch information.
              </p>
              <Link to="/contact" className="mt-1 inline-flex min-h-11 items-center justify-center border border-brand-gold bg-brand-navy px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-gold hover:text-brand-navy">
                Contact the bank
              </Link>
            </div>
          ) : branches.length > 0 && filteredBranches.length === 0 ? (
            <div className="text-center py-16 md:py-20 bg-white rounded-sm border border-brand-navy/10">
              <Search strokeWidth={1.2} className="w-10 h-10 text-brand-gold mx-auto mb-4" />
              <p className="text-slate-500">No branches match "{search.trim()}".</p>
              <button
                type="button"
                onClick={() => setSearch('')}
                className="mt-4 text-sm font-semibold text-brand-gold-dark hover:text-brand-navy transition-colors"
              >
                Clear search
              </button>
            </div>
          ) : branches.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
              {filteredBranches.map((branch, index) => (
                <motion.div
                  key={branch._id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: Math.min(index * 0.08, 0.5) }}
                  className="group relative flex flex-col bg-white rounded-sm border border-brand-navy/10 p-6 md:p-7 overflow-hidden transition-all duration-300 hover:border-brand-gold/50 hover:shadow-[0_30px_60px_-34px_rgba(10,35,66,0.55)]"
                >
                  <span className="absolute left-0 top-0 h-[2px] w-12 bg-brand-gold transition-all duration-500 group-hover:w-full" />
                  <div className="flex items-start justify-between gap-3 mb-5">
                    <h3 className={`${serif} text-xl md:text-2xl font-medium text-brand-navy leading-snug`}>{branch.name}</h3>
                    {branch.city && (
                      <span className="flex-shrink-0 mt-1 text-sm font-semibold uppercase tracking-[0.12em] text-brand-gold-dark border border-brand-gold/50 rounded-full px-2.5 py-1">
                        {branch.city}
                      </span>
                    )}
                  </div>
                  <div className="space-y-3.5">
                    <div className="flex items-start gap-3">
                      <MapPin strokeWidth={1.5} className="w-[18px] h-[18px] text-brand-gold-dark flex-shrink-0 mt-0.5" />
                      <span className="text-slate-700 text-sm leading-relaxed">{branch.address}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Phone strokeWidth={1.5} className="w-[18px] h-[18px] text-brand-gold-dark flex-shrink-0" />
                      <a href={`tel:${branch.phone}`} className="text-slate-700 text-sm hover:text-brand-gold-dark transition-colors">{branch.phone}</a>
                    </div>
                    <div className="flex items-center gap-3">
                      <Mail strokeWidth={1.5} className="w-[18px] h-[18px] text-brand-gold-dark flex-shrink-0" />
                      <a href={`mailto:${branch.mail}`} className="text-slate-700 text-sm break-all hover:text-brand-gold-dark transition-colors">{branch.mail}</a>
                    </div>
                    <div className="flex items-start gap-3">
                      <Clock strokeWidth={1.5} className="w-[18px] h-[18px] text-brand-gold-dark flex-shrink-0 mt-0.5" />
                      <div className="text-sm text-slate-700">
                        <p className="font-medium text-brand-navy">{branch.workingDays}</p>
                        <p>{branch.timings}</p>
                      </div>
                    </div>
                  </div>

                  {/* Map: slightly muted to sit with the card; full colour on hover */}
                  <div className="group/map mt-6 overflow-hidden rounded-sm border border-brand-navy/10 bg-brand-cream-300">
                    <iframe
                      src={`https://www.google.com/maps?q=${mapQuery(branch)}&z=15&output=embed`}
                      title={`${branch.name} location on Google Maps`}
                      width="100%"
                      className="block h-[170px] [filter:grayscale(0.45)_contrast(1.05)] transition-[filter] duration-500 group-hover/map:[filter:none]"
                      style={{ border: 0 }}
                      loading="lazy"
                      allowFullScreen
                      referrerPolicy="no-referrer-when-downgrade"
                    />
                  </div>
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${mapQuery(branch)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-2 self-start text-sm font-semibold uppercase tracking-[0.12em] text-brand-gold-dark hover:text-brand-navy transition-colors"
                  >
                    <Navigation strokeWidth={1.8} className="w-3.5 h-3.5" />
                    Get Directions
                  </a>

                  <div className="mt-auto pt-6">
                    <div className="grid grid-cols-2 gap-3 border-t border-brand-navy/10 pt-5">
                      <div>
                        <p className="flex items-center gap-1.5 text-sm font-semibold uppercase tracking-[0.12em] text-slate-500">
                          <File strokeWidth={1.6} className="w-3 h-3 text-brand-gold-dark" /> IFSC
                        </p>
                        <p className="mt-1 font-mono text-sm font-semibold text-brand-navy break-all">{branch.ifsc}</p>
                      </div>
                      <div>
                        <p className="flex items-center gap-1.5 text-sm font-semibold uppercase tracking-[0.12em] text-slate-500">
                          <File strokeWidth={1.6} className="w-3 h-3 text-brand-gold-dark" /> MICR
                        </p>
                        <p className="mt-1 font-mono text-sm font-semibold text-brand-navy break-all">{branch.micr}</p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 md:py-20 bg-white rounded-sm border border-brand-navy/10">
              <MapPin strokeWidth={1.2} className="w-10 h-10 text-brand-gold mx-auto mb-4" />
              <p className="text-slate-500">No branches found at the moment.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
