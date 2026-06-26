import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getPublicServicePage } from "../../../services/servicePageService";
import { motion } from "motion/react";
import { CheckCircle, Calculator, ChevronDown, HelpCircle, FileText } from "lucide-react";
import { ImageWithFallback } from "../../components/figma/ImageWithFallback";
import defaultHero from "../../../assets/loans/home.jpg";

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
  features: string[];
  requirements: string[];
  faqs: FAQ[];
  cta: {
    heading: string;
    description: string;
    buttonText: string;
    buttonLink: string;
  };
  seo: {
    metaTitle: string;
    metaDescription: string;
    keywords: string;
    ogImage: string;
    slug: string;
    canonicalUrl: string;
  };
  isActive: boolean;
}

export function DynamicServicePage() {
  const { categorySlug, serviceSlug } = useParams<{ categorySlug: string; serviceSlug: string }>();
  const [page, setPage] = useState<ServicePage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  useEffect(() => {
    const fetchPage = async () => {
      setLoading(true);
      setError(null);
      try {
        if (!categorySlug || !serviceSlug) return;
        const res = await getPublicServicePage(categorySlug, serviceSlug);
        setPage(res.data.data);
      } catch (err: any) {
        console.error("Error loading dynamic service page:", err);
        setError(err.response?.data?.message || "Service page not found.");
      } finally {
        setLoading(false);
      }
    };
    fetchPage();
  }, [categorySlug, serviceSlug]);

  // Handle Dynamic SEO Headers
  useEffect(() => {
    if (page) {
      document.title = page.seo?.metaTitle || `${page.title} | Gandhi Urban Bank`;

      // Description
      let metaDesc = document.querySelector('meta[name="description"]');
      if (!metaDesc) {
        metaDesc = document.createElement("meta");
        metaDesc.setAttribute("name", "description");
        document.head.appendChild(metaDesc);
      }
      metaDesc.setAttribute("content", page.seo?.metaDescription || page.hero?.description || "");

      // Keywords
      let metaKeywords = document.querySelector('meta[name="keywords"]');
      if (!metaKeywords) {
        metaKeywords = document.createElement("meta");
        metaKeywords.setAttribute("name", "keywords");
        document.head.appendChild(metaKeywords);
      }
      metaKeywords.setAttribute("content", page.seo?.keywords || "");

      // Canonical URL
      let canonicalLink = document.querySelector('link[rel="canonical"]');
      if (!canonicalLink) {
        canonicalLink = document.createElement("link");
        canonicalLink.setAttribute("rel", "canonical");
        document.head.appendChild(canonicalLink);
      }
      canonicalLink.setAttribute("href", page.seo?.canonicalUrl || window.location.href);

      // Open Graph Image
      let ogImg = document.querySelector('meta[property="og:image"]');
      if (!ogImg) {
        ogImg = document.createElement("meta");
        ogImg.setAttribute("property", "og:image");
        document.head.appendChild(ogImg);
      }
      ogImg.setAttribute("content", page.seo?.ogImage || page.hero?.image || "");
    }
  }, [page]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#C9A24B] mx-auto mb-4"></div>
          <p className="text-slate-500 font-semibold">Loading service details...</p>
        </div>
      </div>
    );
  }

  if (error || !page) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="max-w-md w-full text-center bg-white rounded-2xl p-8 border shadow-sm">
          <HelpCircle className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Service Page Not Found</h2>
          <p className="text-slate-500 mb-6">{error || "The service page you are looking for is unavailable."}</p>
          <Link to="/services" className="px-6 py-3 bg-[#0A2342] text-white rounded-xl font-bold hover:bg-[#C9A24B] transition duration-300">
            Back to Services
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/30">
      {/* 1. Hero Banner */}
      <section className="relative h-[280px] md:h-[450px] flex items-center justify-center">
        <div className="absolute inset-0">
          <ImageWithFallback
            src={page.hero.image || defaultHero}
            alt={page.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A2342]/70 via-[#0A2342]/30 to-[#C9A24B]/35 mix-blend-multiply"></div>
        </div>
        <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 drop-shadow-md"
          >
            {page.hero.heading}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-lg sm:text-xl drop-shadow max-w-2xl mx-auto text-slate-100"
          >
            {page.hero.description}
          </motion.p>
        </div>
      </section>

      {/* 2. Description Section */}
      {page.description && (
        <section className="py-12 md:py-16 bg-white">
          <div className="max-w-4xl mx-auto px-4">
            <div
              className="prose prose-slate max-w-none prose-h2:text-2xl prose-h2:font-bold prose-h2:text-slate-800 prose-h3:text-xl prose-p:text-slate-600 prose-ul:list-disc prose-ul:pl-5 prose-ol:list-decimal prose-ol:pl-5 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: page.description }}
            />
          </div>
        </section>
      )}

      {/* 3. Features Section */}
      {page.features && page.features.length > 0 && (
        <section className="py-12 md:py-20 bg-slate-50/50">
          <div className="max-w-7xl mx-auto px-4">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-12 text-center">
              Key Features & Benefits
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {page.features.map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: Math.min(index * 0.05, 0.3) }}
                  className="flex items-start gap-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm"
                >
                  <CheckCircle className="w-6 h-6 text-emerald-500 flex-shrink-0" />
                  <span className="text-slate-700 font-medium text-sm leading-relaxed">{feature}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. Requirements Section */}
      {page.requirements && page.requirements.length > 0 && (
        <section className="py-12 md:py-16 bg-white border-t border-slate-100">
          <div className="max-w-4xl mx-auto px-4">
            <div className="bg-slate-50 border border-slate-100 p-8 rounded-3xl">
              <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <FileText className="text-[#C9A24B]" />
                Terms & Requirements
              </h3>
              <ul className="space-y-4 text-slate-700 text-sm font-medium">
                {page.requirements.map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="w-2 h-2 bg-[#C9A24B] rounded-full mt-2 flex-shrink-0"></span>
                    <span className="leading-normal">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* 5. FAQs Accordions Section */}
      {page.faqs && page.faqs.length > 0 && (
        <section className="py-12 md:py-20 bg-slate-50/50">
          <div className="max-w-4xl mx-auto px-4">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-10 text-center">
              Frequently Asked Questions
            </h2>
            <div className="space-y-4">
              {page.faqs.map((faq, i) => (
                <div
                  key={i}
                  className="bg-white rounded-2xl border border-slate-100 overflow-hidden transition-all duration-200"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(openFaqIndex === i ? null : i)}
                    className="w-full flex items-center justify-between p-5 text-left font-bold text-slate-800 text-sm md:text-base outline-none"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      size={18}
                      className={`text-[#C9A24B] transition-transform duration-300 flex-shrink-0 ml-4 ${
                        openFaqIndex === i ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  <div
                    className={`transition-all duration-300 ease-in-out overflow-hidden ${
                      openFaqIndex === i ? "max-h-[300px] border-t" : "max-h-0"
                    }`}
                  >
                    <div className="p-5 text-slate-600 text-sm leading-relaxed whitespace-pre-line bg-slate-50">
                      {faq.answer}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. Call To Action (CTA) Banner */}
      <section className="py-16 bg-gradient-to-r from-[#0A2342] to-[#C9A24B] text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 drop-shadow-sm">
            {page.cta?.heading || "Need Assistance?"}
          </h2>
          <p className="text-base sm:text-lg opacity-90 mb-8 max-w-xl mx-auto">
            {page.cta?.description || "Apply now or contact us for more information."}
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link
              to={page.cta?.buttonLink || "/contact"}
              className="px-8 py-3.5 bg-white text-[#0A2342] rounded-xl font-bold hover:bg-[#0A2342] hover:text-white transition duration-300 shadow-md"
            >
              {page.cta?.buttonText || "Apply Now"}
            </Link>
            <Link
              to="/contact"
              className="px-8 py-3.5 bg-transparent border-2 border-white text-white rounded-xl font-bold hover:bg-white hover:text-[#0A2342] transition duration-300"
            >
              Contact Support
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
