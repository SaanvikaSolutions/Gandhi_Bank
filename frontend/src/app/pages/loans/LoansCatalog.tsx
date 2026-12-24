import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getCategoryTree } from "../../../services/loanCategoryService";
import { motion } from "motion/react";
import { Landmark, ArrowRight } from "lucide-react";
import { PageHero, serif } from "../../components/common/PageHero";
import { loanDirectory } from "./loanDirectory";
import defaultHero from "../../../assets/loans/home.jpg"; // fallback asset

interface Loan {
  _id: string;
  title: string;
  slug: string;
  /** Set for the built-in loan pages, which have their own routes */
  path?: string;
  hero: {
    image: string;
    heading: string;
    description: string;
  };
  highlights?: {
    loanAmount: string;
    interestRate: string;
    repaymentPeriod: string;
  };
  /** Key figures of a built-in loan page, shown instead of highlights */
  stats?: { label: string; value: string }[];
  description: string;
  isActive: boolean;
}

interface LoanCategory {
  _id: string;
  name: string;
  slug: string;
  icon?: string;
  order: number;
  isActive: boolean;
  loans: Loan[];
}

// Shown when no loan categories are published from the admin panel
const builtInCategories: LoanCategory[] = loanDirectory.map((group, order) => ({
  _id: group.slug,
  name: group.name,
  slug: group.slug,
  order,
  isActive: true,
  loans: group.loans.map((entry) => ({
    _id: entry.path,
    title: entry.title,
    slug: "",
    path: entry.path,
    hero: { image: entry.image, heading: entry.title, description: entry.summary },
    stats: entry.stats,
    description: "",
    isActive: true,
  })),
}));

export function LoansCatalog() {
  const [categories, setCategories] = useState<LoanCategory[]>([]);
  const [activeCategoryId, setActiveCategoryId] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedCategory = searchParams.get("category");

  useEffect(() => {
    const fetchTree = async () => {
      setLoading(true);
      let tree: LoanCategory[] = [];
      try {
        const res = await getCategoryTree();
        tree = res.data.data || [];
      } catch (err) {
        console.error("Error loading categories tree:", err);
      } finally {
        if (tree.length === 0) tree = builtInCategories;
        setCategories(tree);
        setActiveCategoryId(tree[0]._id);
        setLoading(false);
      }
    };
    fetchTree();
  }, []);

  // ?category=<slug> in the address selects that category's tab
  useEffect(() => {
    const requested = categories.find((c) => c.slug === requestedCategory);
    if (requested) setActiveCategoryId(requested._id);
  }, [categories, requestedCategory]);

  const selectCategory = (category: LoanCategory) => {
    setActiveCategoryId(category._id);
    setSearchParams({ category: category.slug }, { replace: true });
  };

  const activeCategory = categories.find((c) => c._id === activeCategoryId);

  const highlightsOf = (loan: Loan) =>
    loan.stats ??
    (loan.highlights
      ? [
          { label: "Max Amount", value: loan.highlights.loanAmount || "N/A" },
          { label: "Interest", value: loan.highlights.interestRate || "N/A" },
          { label: "Tenure", value: loan.highlights.repaymentPeriod || "N/A" },
        ]
      : []);

  return (
    <div className="min-h-screen selection:bg-brand-gold/30 selection:text-brand-navy">
      <PageHero
        image={defaultHero}
        title="Our Loan Products"
        description="Flexible lending solutions tailored to fulfill your financial goals with quick approvals"
      />

      {/* Main Catalog Selector */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-14 md:py-24">
        {loading ? (
          <div className="py-24 text-center">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-gold mx-auto mb-4"></div>
            <p className="text-slate-500 font-medium">Fetching available loans...</p>
          </div>
        ) : categories.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 lg:gap-12 items-start">
            {/* Sidebar Tabs */}
            <div className="lg:col-span-1 lg:sticky lg:top-28">
              <h3 className="flex items-center gap-3 text-sm font-semibold text-brand-gold-dark uppercase tracking-[0.12em] mb-5">
                <span className="w-10 h-px bg-brand-gold" />
                Categories
              </h3>
              <div className="flex flex-row lg:flex-col overflow-x-auto lg:overflow-x-visible gap-2 lg:gap-0 pb-3 lg:pb-0 lg:border-l lg:border-brand-navy/10 scrollbar-thin">
                {categories.map((cat) => (
                  <button
                    key={cat._id}
                    onClick={() => selectCategory(cat)}
                    aria-pressed={activeCategoryId === cat._id}
                    className={`flex-shrink-0 flex items-center justify-between gap-3 text-left text-sm transition-colors duration-200 cursor-pointer rounded-sm lg:rounded-none border lg:border-0 lg:border-l-2 lg:-ml-px px-4 py-2.5 lg:py-3 ${
                      activeCategoryId === cat._id
                        ? "bg-brand-navy lg:bg-brand-gold/15 text-white lg:text-brand-navy border-brand-navy lg:border-brand-gold font-semibold"
                        : "bg-white lg:bg-transparent text-slate-600 border-brand-navy/15 lg:border-transparent hover:text-brand-navy lg:hover:border-brand-gold/50"
                    }`}
                  >
                    <span>{cat.name}</span>
                    <span className={`text-sm tabular-nums ${activeCategoryId === cat._id ? "text-brand-gold-light lg:text-brand-gold-dark" : "text-slate-400"}`}>
                      {cat.loans?.length ?? 0}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Loans Display List Grid */}
            <div className="lg:col-span-3">
              {activeCategory ? (
                <div>
                  <div className="mb-8 md:mb-10">
                    <h2 className={`${serif} text-3xl md:text-4xl font-medium text-brand-navy`}>
                      {activeCategory.name}
                    </h2>
                    <p className="text-slate-600 mt-3">
                      Choose from our customized financing schemes inside {activeCategory.name}
                    </p>
                  </div>

                  {activeCategory.loans && activeCategory.loans.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6">
                      {activeCategory.loans.map((loan, idx) => {
                        const highlights = highlightsOf(loan);
                        return (
                          <motion.div
                            key={loan._id}
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.05 }}
                          >
                            <Link
                              to={loan.path || `/loans/${activeCategory.slug}/${loan.slug}`}
                              className="group flex flex-col h-full bg-white rounded-sm border border-brand-navy/10 overflow-hidden transition-all duration-300 hover:border-brand-gold/50 hover:shadow-[0_30px_60px_-34px_rgba(10,35,66,0.55)]"
                            >
                              {/* Banner Thumb */}
                              <div className="h-44 bg-brand-navy overflow-hidden relative">
                                <img
                                  src={loan.hero?.image || defaultHero}
                                  alt=""
                                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                  loading="lazy"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-brand-navy-deep via-brand-navy/40 to-transparent"></div>
                                <div className="absolute inset-x-0 bottom-0 p-5">
                                  <span className="block h-px w-8 bg-brand-gold mb-3 transition-all duration-500 group-hover:w-14" />
                                  <h3 className={`${serif} text-white text-xl md:text-2xl font-medium leading-snug`}>
                                    {loan.title}
                                  </h3>
                                </div>
                              </div>

                              {/* Details & Highlights */}
                              <div className="flex flex-col flex-1 p-5 md:p-6">
                                <p className="text-slate-600 text-sm leading-relaxed line-clamp-2">
                                  {loan.hero?.description}
                                </p>

                                {highlights.length > 0 && (
                                  <div className="grid grid-cols-3 divide-x divide-brand-navy/10 border-y border-brand-navy/10 mt-5 py-3.5 text-center">
                                    {highlights.map((item) => (
                                      <div key={item.label} className="px-2">
                                        <div className="text-sm font-semibold uppercase tracking-[0.12em] text-slate-500">{item.label}</div>
                                        <div className="text-sm font-semibold text-brand-navy mt-1 tabular-nums">{item.value}</div>
                                      </div>
                                    ))}
                                  </div>
                                )}

                                <div className="mt-auto pt-5 flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.12em] text-brand-navy transition-colors group-hover:text-brand-gold-dark">
                                  <span>Learn More</span>
                                  <ArrowRight size={14} className="transition-transform group-hover:translate-x-1.5" />
                                </div>
                              </div>
                            </Link>
                          </motion.div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="bg-white border border-brand-navy/10 rounded-sm p-12 text-center">
                      <Landmark strokeWidth={1.2} className="w-10 h-10 text-brand-gold mx-auto mb-4" />
                      <h4 className={`${serif} text-xl font-medium text-brand-navy`}>No Products Under This Category</h4>
                      <p className="text-sm text-slate-500 mt-2">Please check back later or explore other loan services.</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="py-12 text-center text-slate-500 bg-white border border-brand-navy/10 rounded-sm">
                  Select a category to view loan options
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="py-24 text-center text-slate-500 bg-white border border-brand-navy/10 rounded-sm">
            No loan categories currently published.
          </div>
        )}
      </div>
    </div>
  );
}
