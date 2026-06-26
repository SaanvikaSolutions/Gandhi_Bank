import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getPublicLoan } from "../../../services/loanService";
import { motion } from "motion/react";
import { CheckCircle, Calculator, ArrowRight, ChevronDown, HelpCircle, FileText } from "lucide-react";
import { ImageWithFallback } from "../../components/figma/ImageWithFallback";
import defaultHero from "../../../assets/loans/home.jpg";

interface FAQ {
  question: string;
  answer: string;
}

interface Loan {
  _id: string;
  title: string;
  slug: string;
  hero: {
    image: string;
    heading: string;
    description: string;
  };
  highlights: {
    loanAmount: string;
    interestRate: string;
    repaymentPeriod: string;
  };
  description: string;
  eligibility: string[];
  documents: string[];
  features: string[];
  terms: string[];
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

export function DynamicLoanPage() {
  const { categorySlug, loanSlug } = useParams<{ categorySlug: string; loanSlug: string }>();
  const [loan, setLoan] = useState<Loan | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  useEffect(() => {
    const fetchLoan = async () => {
      setLoading(true);
      setError(null);
      try {
        if (!categorySlug || !loanSlug) return;
        const res = await getPublicLoan(categorySlug, loanSlug);
        setLoan(res.data.data);
      } catch (err: any) {
        console.error("Error loading dynamic loan:", err);
        setError(err.response?.data?.message || "Loan page not found.");
      } finally {
        setLoading(false);
      }
    };
    fetchLoan();
  }, [categorySlug, loanSlug]);

  // Handle Dynamic SEO Headers
  useEffect(() => {
    if (loan) {
      document.title = loan.seo?.metaTitle || `${loan.title} | Gandhi Urban Bank`;

      // Description
      let metaDesc = document.querySelector('meta[name="description"]');
      if (!metaDesc) {
        metaDesc = document.createElement("meta");
        metaDesc.setAttribute("name", "description");
        document.head.appendChild(metaDesc);
      }
      metaDesc.setAttribute("content", loan.seo?.metaDescription || loan.hero?.description || "");

      // Keywords
      let metaKeywords = document.querySelector('meta[name="keywords"]');
      if (!metaKeywords) {
        metaKeywords = document.createElement("meta");
        metaKeywords.setAttribute("name", "keywords");
        document.head.appendChild(metaKeywords);
      }
      metaKeywords.setAttribute("content", loan.seo?.keywords || "");

      // Canonical URL
      let canonicalLink = document.querySelector('link[rel="canonical"]');
      if (!canonicalLink) {
        canonicalLink = document.createElement("link");
        canonicalLink.setAttribute("rel", "canonical");
        document.head.appendChild(canonicalLink);
      }
      canonicalLink.setAttribute("href", loan.seo?.canonicalUrl || window.location.href);

      // Open Graph Image
      let ogImg = document.querySelector('meta[property="og:image"]');
      if (!ogImg) {
        ogImg = document.createElement("meta");
        ogImg.setAttribute("property", "og:image");
        document.head.appendChild(ogImg);
      }
      ogImg.setAttribute("content", loan.seo?.ogImage || loan.hero?.image || "");
    }
  }, [loan]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#C9A24B] mx-auto mb-4"></div>
          <p className="text-slate-500 font-semibold">Loading loan layout details...</p>
        </div>
      </div>
    );
  }

  if (error || !loan) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="max-w-md w-full text-center bg-white rounded-2xl p-8 border shadow-sm">
          <HelpCircle className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Loan Page Not Found</h2>
          <p className="text-slate-500 mb-6">{error || "The loan scheme you are looking for is unavailable or has been drafted."}</p>
          <Link to="/loans" className="px-6 py-3 bg-[#0A2342] text-white rounded-xl font-bold hover:bg-[#C9A24B] transition duration-300">
            Back to Loan Products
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
            src={loan.hero.image || defaultHero}
            alt={loan.title}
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
            {loan.hero.heading}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-lg sm:text-xl drop-shadow max-w-2xl mx-auto text-slate-100"
          >
            {loan.hero.description}
          </motion.p>
        </div>
      </section>

      {/* 2. Highlight Cards deck */}
      <section className="bg-[#0A2342] py-10 shadow-inner">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center md:border-r border-white/10 last:border-0 py-2">
              <h3 className="text-[#C9A24B] text-xs font-bold uppercase tracking-wider mb-2">
                Loan Amount
              </h3>
              <p className="text-white text-3xl sm:text-4xl font-extrabold tracking-tight">
                {loan.highlights.loanAmount}
              </p>
            </div>

            <div className="text-center md:border-r border-white/10 last:border-0 py-2">
              <h3 className="text-[#C9A24B] text-xs font-bold uppercase tracking-wider mb-2">
                Interest Rate
              </h3>
              <p className="text-white text-3xl sm:text-4xl font-extrabold tracking-tight">
                {loan.highlights.interestRate}
              </p>
            </div>

            <div className="text-center py-2">
              <h3 className="text-[#C9A24B] text-xs font-bold uppercase tracking-wider mb-2">
                Repayment Tenure
              </h3>
              <p className="text-white text-3xl sm:text-4xl font-extrabold tracking-tight">
                {loan.highlights.repaymentPeriod}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Description Section */}
      {loan.description && (
        <section className="py-12 md:py-16 bg-white">
          <div className="max-w-4xl mx-auto px-4">
            <div
              className="prose prose-slate max-w-none prose-h2:text-2xl prose-h2:font-bold prose-h2:text-slate-800 prose-h3:text-xl prose-p:text-slate-600 prose-ul:list-disc prose-ul:pl-5 prose-ol:list-decimal prose-ol:pl-5 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: loan.description }}
            />
          </div>
        </section>
      )}

      {/* 4. Features Section */}
      {loan.features && loan.features.length > 0 && (
        <section className="py-12 md:py-20 bg-slate-50/50">
          <div className="max-w-7xl mx-auto px-4">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-12 text-center">
              Key Features & Benefits
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {loan.features.map((feature, index) => (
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

      {/* 5. Eligibility & Documents Section */}
      {((loan.eligibility && loan.eligibility.length > 0) || (loan.documents && loan.documents.length > 0)) && (
        <section className="py-12 md:py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              {/* Eligibility criteria card */}
              {loan.eligibility && loan.eligibility.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  className="bg-slate-50 border border-slate-100 p-8 rounded-3xl"
                >
                  <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <span className="w-1 h-6 bg-[#C9A24B] rounded-full"></span>
                    Eligibility Criteria
                  </h3>
                  <ul className="space-y-4 text-slate-700 text-sm font-medium">
                    {loan.eligibility.map((item, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <span className="w-2 h-2 bg-[#C9A24B] rounded-full mt-2 flex-shrink-0"></span>
                        <span className="leading-normal">{item}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              )}

              {/* Documents criteria card */}
              {loan.documents && loan.documents.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  className="bg-slate-50 border border-slate-100 p-8 rounded-3xl"
                >
                  <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <span className="w-1 h-6 bg-[#C9A24B] rounded-full"></span>
                    Documents Required
                  </h3>
                  <ul className="space-y-4 text-slate-700 text-sm font-medium">
                    {loan.documents.map((item, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <span className="w-2 h-2 bg-[#0A2342] rounded-full mt-2 flex-shrink-0"></span>
                        <span className="leading-normal">{item}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 6. Terms & Conditions Section */}
      {loan.terms && loan.terms.length > 0 && (
        <section className="py-12 md:py-16 bg-slate-50/50">
          <div className="max-w-4xl mx-auto px-4">
            <div className="bg-white border p-8 rounded-3xl shadow-sm">
              <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <FileText className="text-[#C9A24B]" />
                Terms & Conditions
              </h3>
              <ul className="space-y-3.5 text-slate-600 text-xs font-medium list-disc pl-5">
                {loan.terms.map((term, i) => (
                  <li key={i} className="leading-relaxed">
                    {term}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* 7. FAQs Accordions Section */}
      {loan.faqs && loan.faqs.length > 0 && (
        <section className="py-12 md:py-20 bg-white border-t border-slate-100">
          <div className="max-w-4xl mx-auto px-4">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-10 text-center">
              Frequently Asked Questions
            </h2>
            <div className="space-y-4">
              {loan.faqs.map((faq, i) => (
                <div
                  key={i}
                  className="bg-slate-50 rounded-2xl border border-slate-100 overflow-hidden transition-all duration-200"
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
                    <div className="p-5 text-slate-600 text-sm leading-relaxed whitespace-pre-line bg-white">
                      {faq.answer}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 8. Call To Action (CTA) Banner */}
      <section className="py-16 bg-gradient-to-r from-[#0A2342] to-[#C9A24B] text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <Calculator className="w-12 h-12 mx-auto mb-6 text-[#C9A24B] bg-white rounded-full p-2.5 shadow" />
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 drop-shadow-sm">
            {loan.cta?.heading || "Need Assistance?"}
          </h2>
          <p className="text-base sm:text-lg opacity-90 mb-8 max-w-xl mx-auto">
            {loan.cta?.description || "Apply now or contact us for more information."}
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link
              to={loan.cta?.buttonLink || "/contact"}
              className="px-8 py-3.5 bg-white text-[#0A2342] rounded-xl font-bold hover:bg-[#0A2342] hover:text-white transition duration-300 shadow-md"
            >
              {loan.cta?.buttonText || "Apply Now"}
            </Link>
            <Link
              to="/loans/loan-calculator"
              className="px-8 py-3.5 bg-transparent border-2 border-white text-white rounded-xl font-bold hover:bg-white hover:text-[#0A2342] transition duration-300"
            >
              Calculate EMI
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
