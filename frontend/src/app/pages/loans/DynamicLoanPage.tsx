import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getPublicLoan } from "../../../services/loanService";
import { motion } from "motion/react";
import { ChevronDown, HelpCircle, FileText } from "lucide-react";
import { PageHero, SectionHeading, serif } from "../../components/common/PageHero";
import { LoanChecklist, LoanCta, LoanListCards, LoanStats } from "../../components/common/LoanSections";
import defaultHero from "../../../assets/loans/home.jpg";
import { DocumentVerification } from "../../components/common/DocumentVerification";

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
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#C9A24B] mx-auto mb-4"></div>
          <p className="text-slate-500 font-medium">Loading loan layout details...</p>
        </div>
      </div>
    );
  }

  if (error || !loan) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="relative max-w-md w-full text-center bg-white rounded-sm px-8 py-12 border border-[#0A2342]/10 overflow-hidden shadow-[0_30px_70px_-45px_rgba(10,35,66,0.45)]">
          <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#C9A24B] via-[#E8D29C] to-[#C9A24B]" />
          <div className="w-16 h-16 rounded-full border border-[#C9A24B]/60 flex items-center justify-center mx-auto mb-6">
            <HelpCircle strokeWidth={1.3} className="w-7 h-7 text-[#A07C2C]" />
          </div>
          <h2 className={`${serif} text-2xl md:text-3xl font-medium text-[#0A2342] mb-3`}>Loan Page Not Found</h2>
          <p className="text-slate-600 mb-8">{error || "The loan scheme you are looking for is unavailable or has been drafted."}</p>
          <Link to="/loans" className="inline-block px-8 py-4 bg-[#0A2342] text-white rounded-sm text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#C9A24B] hover:text-[#0A2342] transition-colors">
            Back to Loan Products
          </Link>
        </div>
      </div>
    );
  }

  return <LoanPageContent loan={loan} />;
}

export function LoanPageContent({ loan, preview = false }: {
  loan: Pick<Loan, "_id" | "title" | "hero" | "description" | "features" | "faqs" | "cta" | "highlights" | "eligibility" | "documents" | "terms">;
  preview?: boolean;
}) {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  return (
    <div className="min-h-screen selection:bg-[#C9A24B]/30 selection:text-[#0A2342]">
      {/* 1. Hero Banner */}
      <PageHero
        preview={preview}
        image={loan.hero.image || defaultHero}
        title={loan.hero.heading}
        description={loan.hero.description}
        parent={{ label: 'Loans', path: '/loans' }}
      />

      {/* 2. Highlight figures */}
      <LoanStats
        stats={[
          { label: 'Loan Amount', value: loan.highlights.loanAmount },
          { label: 'Interest Rate', value: loan.highlights.interestRate },
          { label: 'Repayment Tenure', value: loan.highlights.repaymentPeriod },
        ]}
      />

      {/* 3. Description Section */}
      {loan.description && (
        <section className="pt-14 md:pt-24">
          <div className="max-w-4xl mx-auto px-4 md:px-8">
            <div
              className={`max-w-none leading-relaxed text-slate-600 [&_h2]:font-sans [&_h2]:tracking-tight [&_h2]:text-2xl md:[&_h2]:text-3xl [&_h2]:font-semibold [&_h2]:text-[#0A2342] [&_h2]:mb-4 [&_h3]:font-sans [&_h3]:tracking-tight [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-[#0A2342] [&_h3]:mb-3 [&_p]:mb-4 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-4 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:mb-4 [&_li]:mb-1.5 [&_a]:text-[#A07C2C] [&_a]:underline`}
              dangerouslySetInnerHTML={{ __html: loan.description }}
            />
          </div>
        </section>
      )}

      {/* 4. Features Section */}
      {loan.features && loan.features.length > 0 ? (
        <LoanChecklist eyebrow="Why Choose It" title="Key Features & Benefits" items={loan.features} />
      ) : (
        <div className="h-14 md:h-24" />
      )}

      {/* 5. Eligibility & Documents Section */}
      {((loan.eligibility && loan.eligibility.length > 0) || (loan.documents && loan.documents.length > 0)) && (
        <LoanListCards
          cards={[
            ...(loan.eligibility && loan.eligibility.length > 0 ? [{ title: 'Eligibility Criteria', items: loan.eligibility }] : []),
            ...(loan.documents && loan.documents.length > 0 ? [{ title: 'Documents Required', items: loan.documents }] : []),
          ]}
        />
      )}

      {/* 6. Terms & Conditions Section */}
      {loan.terms && loan.terms.length > 0 && (
        <section className="pb-14 md:pb-24">
          <div className="max-w-4xl mx-auto px-4 md:px-8">
            <div className="bg-white border border-[#0A2342]/10 rounded-sm p-7 md:p-10">
              <h3 className={`${serif} text-2xl font-medium text-[#0A2342] mb-6 flex items-center gap-4`}>
                <span className="w-12 h-12 flex-shrink-0 rounded-full border border-[#C9A24B]/60 flex items-center justify-center">
                  <FileText strokeWidth={1.4} size={20} className="text-[#A07C2C]" />
                </span>
                Terms & Conditions
              </h3>
              <ul className="space-y-3 text-slate-600 text-sm list-disc pl-5 marker:text-[#C9A24B]">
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
        <section className="pb-14 md:pb-24">
          <div className="max-w-4xl mx-auto px-4 md:px-8">
            <SectionHeading align="center" eyebrow="Good to Know" title="Frequently Asked Questions" className="mb-10 md:mb-12" />
            <div className="bg-white rounded-sm border border-[#0A2342]/10 divide-y divide-[#0A2342]/10">
              {loan.faqs.map((faq, i) => (
                <div key={i}>
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(openFaqIndex === i ? null : i)}
                    aria-expanded={openFaqIndex === i}
                    className={`w-full flex items-center justify-between gap-4 px-5 md:px-8 py-5 text-left font-semibold text-sm md:text-base cursor-pointer transition-colors outline-none focus-visible:bg-[#C9A24B]/10 ${
                      openFaqIndex === i ? "text-[#A07C2C]" : "text-[#0A2342] hover:text-[#A07C2C]"
                    }`}
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      size={18}
                      className={`text-[#C9A24B] transition-transform duration-300 flex-shrink-0 ${
                        openFaqIndex === i ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  <div
                    className={`transition-all duration-300 ease-in-out overflow-hidden ${
                      openFaqIndex === i ? "max-h-[300px]" : "max-h-0"
                    }`}
                  >
                    <div className="px-5 md:px-8 pb-6 text-slate-600 text-sm md:text-base leading-relaxed whitespace-pre-line">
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
      {(!preview || loan._id) && <DocumentVerification category="loan-documents" subjectId={loan._id} title="Official loan forms and documents" />}
      <LoanCta
        preview={preview}
        heading={loan.cta?.heading || "Need Assistance?"}
        description={loan.cta?.description || "Apply now or contact us for more information."}
        primary={{ label: loan.cta?.buttonText || "Apply Now", to: loan.cta?.buttonLink || "/contact" }}
        secondary={{ label: "Calculate EMI", to: "/loans/loan-calculator" }}
      />
    </div>
  );
}
