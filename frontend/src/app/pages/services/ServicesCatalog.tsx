import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCategoryTree } from "../../../services/serviceCategoryService";
import { motion } from "motion/react";
import { Landmark, ArrowRight } from "lucide-react";
import { ImageWithFallback } from "../../components/figma/ImageWithFallback";
import defaultHero from "../../../assets/loans/home.jpg"; // fallback asset

interface FAQ {
  question: string;
  answer: string;
}

interface ServicePage {
  _id: string;
  title: string;
  slug: string;
  hero: {
    image: string;
    heading: string;
    description: string;
  };
  description: string;
  isActive: boolean;
}

interface ServiceCategory {
  _id: string;
  name: string;
  slug: string;
  icon?: string;
  order: number;
  isActive: boolean;
  pages: ServicePage[];
}

export function ServicesCatalog() {
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [activeCategoryId, setActiveCategoryId] = useState<string>("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchTree = async () => {
      setLoading(true);
      try {
        const res = await getCategoryTree();
        const tree = res.data.data || [];
        setCategories(tree);
        if (tree.length > 0) {
          setActiveCategoryId(tree[0]._id);
        }
      } catch (err) {
        console.error("Error loading service categories tree:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchTree();
  }, []);

  const activeCategory = categories.find((c) => c._id === activeCategoryId);

  return (
    <div className="min-h-screen bg-slate-50/50">
      {/* Banner */}
      <section className="relative h-[220px] md:h-[350px] flex items-center justify-center bg-[#0A2342]">
        <div className="absolute inset-0 opacity-40">
          <ImageWithFallback
            src={defaultHero}
            alt="Gandhi Urban Bank Services"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-[#0A2342] mix-blend-multiply"></div>
        </div>
        <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto">
          <motion.h1
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl md:text-5xl font-bold mb-3"
          >
            Our Services
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="text-base md:text-xl text-slate-200"
          >
            Explore our range of personal accounts, digital banking channels, and safe lockers
          </motion.p>
        </div>
      </section>

      {/* Main Catalog Selector */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        {loading ? (
          <div className="py-24 text-center">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#C9A24B] mx-auto mb-4"></div>
            <p className="text-slate-500 font-medium">Fetching bank services...</p>
          </div>
        ) : categories.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Sidebar Tabs */}
            <div className="lg:col-span-1 space-y-2">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider px-3 mb-3">
                Categories
              </h3>
              <div className="flex flex-row lg:flex-col overflow-x-auto lg:overflow-x-visible gap-2 pb-3 lg:pb-0 scrollbar-thin">
                {categories.map((cat) => (
                  <button
                    key={cat._id}
                    onClick={() => setActiveCategoryId(cat._id)}
                    className={`px-4 py-3 rounded-xl font-bold text-sm text-left transition duration-200 flex-shrink-0 flex items-center gap-3 border ${
                      activeCategoryId === cat._id
                        ? "bg-[#0A2342] text-white border-[#0A2342] shadow-md shadow-[#0A2342]/10"
                        : "bg-white text-slate-700 hover:bg-slate-100 border-slate-200"
                    }`}
                  >
                    <Landmark size={16} className={activeCategoryId === cat._id ? "text-[#C9A24B]" : "text-slate-400"} />
                    <span>{cat.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Services Display Grid */}
            <div className="lg:col-span-3 space-y-6">
              {activeCategory ? (
                <div>
                  <div className="mb-6">
                    <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                      {activeCategory.name}
                    </h2>
                    <p className="text-slate-500 text-sm mt-1">
                      Explore dynamic banking solutions under {activeCategory.name}
                    </p>
                  </div>

                  {activeCategory.pages && activeCategory.pages.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {activeCategory.pages.map((page, idx) => (
                        <motion.div
                          key={page._id}
                          initial={{ opacity: 0, y: 15 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          className="bg-white rounded-2xl border border-slate-150 shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-md transition-all duration-300 group"
                        >
                          <div>
                            {/* Banner Image */}
                            <div className="h-40 bg-slate-900 overflow-hidden relative">
                              <img
                                src={page.hero?.image || defaultHero}
                                alt={page.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition duration-500 opacity-90"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-[#0A2342]/70 via-transparent to-transparent"></div>
                              <h3 className="absolute bottom-4 left-4 text-white text-lg font-bold drop-shadow-sm">
                                {page.title}
                              </h3>
                            </div>

                            {/* Details description */}
                            <div className="p-6">
                              <p className="text-slate-500 text-sm line-clamp-3">
                                {page.hero?.description}
                              </p>
                            </div>
                          </div>

                          <div className="p-6 pt-0">
                            <Link
                              to={`/services/${activeCategory.slug}/${page.slug}`}
                              className="w-full flex items-center justify-center gap-2 bg-[#0A2342] hover:bg-[#C9A24B] text-white py-3 px-4 rounded-xl font-bold text-sm transition duration-300 shadow-md shadow-[#0A2342]/10"
                            >
                              <span>Learn More</span>
                              <ArrowRight size={14} />
                            </Link>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <div className="bg-white border rounded-2xl p-12 text-center text-slate-500">
                      <Landmark className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                      <h4 className="font-bold text-slate-700">No Services Under This Category</h4>
                      <p className="text-sm text-slate-400 mt-1">Explore other service sections in our menus.</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="py-12 text-center text-slate-500 bg-white border rounded-2xl shadow-sm">
                  Select a category to view bank services
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="py-24 text-center text-slate-500 bg-white border rounded-2xl shadow-sm">
            No service categories currently published.
          </div>
        )}
      </div>
    </div>
  );
}
