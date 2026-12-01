import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { getCategories } from "../../../services/loanCategoryService";
import {
  getLoans,
  createLoan,
  updateLoan,
  deleteLoan,
} from "../../../services/loanService";
import { DynamicEditor } from "../../components/ui/DynamicEditor";
import {
  Plus,
  Edit,
  Trash2,
  X,
  FileText,
  Image as ImageIcon,
  Check,
  ArrowUp,
  ArrowDown,
  Info,
  Layers,
  HelpCircle,
  Megaphone,
  Search,
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

interface FAQ {
  question: string;
  answer: string;
}

interface LoanCategory {
  _id: string;
  name: string;
  slug: string;
}

interface Loan {
  _id: string;
  categoryId: LoanCategory | string;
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
  createdAt: string;
}

export function Loans() {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [categories, setCategories] = useState<LoanCategory[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedId, setSelectedId] = useState("");
  const [activeTab, setActiveTab] = useState("general");
  const [searchQuery, setSearchQuery] = useState("");

  // File Upload State
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");

  // Form inputs state
  const [formData, setFormData] = useState({
    categoryId: "",
    title: "",
    heroHeading: "",
    heroDescription: "",
    loanAmount: "",
    interestRate: "",
    repaymentPeriod: "",
    description: "",
    isActive: true,
    
    // Lists
    eligibility: [] as string[],
    documents: [] as string[],
    features: [] as string[],
    terms: [] as string[],
    faqs: [] as FAQ[],

    // CTA
    ctaHeading: "Need Assistance?",
    ctaDescription: "Apply now or contact us for more information.",
    ctaButtonText: "Apply Now",
    ctaButtonLink: "/contact",

    // SEO
    metaTitle: "",
    metaDescription: "",
    keywords: "",
    seoSlug: "",
    canonicalUrl: "",
  });

  // Temp item inputs for lists
  const [newEl, setNewEl] = useState("");
  const [newDoc, setNewDoc] = useState("");
  const [newFeat, setNewFeat] = useState("");
  const [newTerm, setNewTerm] = useState("");

  const fetchData = async () => {
    setLoading(true);
    try {
      const [categoriesRes, loansRes] = await Promise.all([
        getCategories(true),
        getLoans(undefined, true),
      ]);
      setCategories(categoriesRes.data.data || []);
      setLoans(loansRes.data.data || []);
    } catch (error) {
      console.error("Error loading data:", error);
      toast.error("Failed to load records from database");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  // List Management
  const addListItem = (type: "eligibility" | "documents" | "features" | "terms", text: string, setter: (val: string) => void) => {
    if (!text.trim()) return;
    setFormData({
      ...formData,
      [type]: [...formData[type], text.trim()],
    });
    setter("");
  };

  const removeListItem = (type: "eligibility" | "documents" | "features" | "terms", index: number) => {
    setFormData({
      ...formData,
      [type]: formData[type].filter((_, i) => i !== index),
    });
  };

  const moveListItem = (type: "eligibility" | "documents" | "features" | "terms", index: number, direction: "up" | "down") => {
    const list = [...formData[type]];
    if (direction === "up" && index > 0) {
      const temp = list[index];
      list[index] = list[index - 1];
      list[index - 1] = temp;
    } else if (direction === "down" && index < list.length - 1) {
      const temp = list[index];
      list[index] = list[index + 1];
      list[index + 1] = temp;
    }
    setFormData({
      ...formData,
      [type]: list,
    });
  };

  // FAQ management
  const addFAQ = () => {
    setFormData({
      ...formData,
      faqs: [...formData.faqs, { question: "", answer: "" }],
    });
  };

  const updateFAQ = (index: number, field: "question" | "answer", val: string) => {
    const faqs = [...formData.faqs];
    faqs[index] = { ...faqs[index], [field]: val };
    setFormData({ ...formData, faqs });
  };

  const removeFAQ = (index: number) => {
    setFormData({
      ...formData,
      faqs: formData.faqs.filter((_, i) => i !== index),
    });
  };

  const handleEditClick = (loan: Loan) => {
    setIsEditing(true);
    setSelectedId(loan._id);
    setSelectedFile(null);
    setPreviewUrl(loan.hero.image || "");

    const catId = typeof loan.categoryId === "object" ? loan.categoryId._id : loan.categoryId;

    setFormData({
      categoryId: catId,
      title: loan.title,
      heroHeading: loan.hero.heading,
      heroDescription: loan.hero.description,
      loanAmount: loan.highlights.loanAmount,
      interestRate: loan.highlights.interestRate,
      repaymentPeriod: loan.highlights.repaymentPeriod,
      description: loan.description,
      isActive: loan.isActive,
      
      // lists
      eligibility: loan.eligibility || [],
      documents: loan.documents || [],
      features: loan.features || [],
      terms: loan.terms || [],
      faqs: loan.faqs || [],

      // CTA
      ctaHeading: loan.cta?.heading || "Need Assistance?",
      ctaDescription: loan.cta?.description || "Apply now or contact us for more information.",
      ctaButtonText: loan.cta?.buttonText || "Apply Now",
      ctaButtonLink: loan.cta?.buttonLink || "/contact",

      // SEO
      metaTitle: loan.seo?.metaTitle || "",
      metaDescription: loan.seo?.metaDescription || "",
      keywords: loan.seo?.keywords || "",
      seoSlug: loan.seo?.slug || "",
      canonicalUrl: loan.seo?.canonicalUrl || "",
    });

    setActiveTab("general");
    setShowModal(true);
  };

  const handleTogglePublish = async (loan: Loan) => {
    try {
      const uploadData = new FormData();
      uploadData.append("isActive", String(!loan.isActive));
      
      await updateLoan(loan._id, uploadData);
      toast.success(`Loan page ${!loan.isActive ? "published" : "unpublished"} successfully`);
      fetchData();
    } catch (error) {
      console.error("Error toggling active state:", error);
      toast.error("Failed to update status");
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this Loan Page? This action cannot be undone.")) return;

    try {
      await deleteLoan(id);
      toast.success("Loan page deleted successfully");
      fetchData();
    } catch (error) {
      console.error("Error deleting loan:", error);
      toast.error("Failed to delete loan page");
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.categoryId) {
      toast.error("Please select a category");
      return;
    }
    if (!formData.title) {
      toast.error("Title is required");
      return;
    }
    if (!isEditing && !selectedFile) {
      toast.error("Hero banner image is required");
      return;
    }

    setSubmitting(true);
    try {
      const payload = new FormData();
      payload.append("categoryId", formData.categoryId);
      payload.append("title", formData.title);
      payload.append("description", formData.description);
      payload.append("isActive", String(formData.isActive));

      // Pack Sub-Objects
      payload.append(
        "hero",
        JSON.stringify({
          heading: formData.heroHeading || formData.title,
          description: formData.heroDescription,
        })
      );

      payload.append(
        "highlights",
        JSON.stringify({
          loanAmount: formData.loanAmount,
          interestRate: formData.interestRate,
          repaymentPeriod: formData.repaymentPeriod,
        })
      );

      payload.append("eligibility", JSON.stringify(formData.eligibility));
      payload.append("documents", JSON.stringify(formData.documents));
      payload.append("features", JSON.stringify(formData.features));
      payload.append("terms", JSON.stringify(formData.terms));
      payload.append("faqs", JSON.stringify(formData.faqs));

      payload.append(
        "cta",
        JSON.stringify({
          heading: formData.ctaHeading,
          description: formData.ctaDescription,
          buttonText: formData.ctaButtonText,
          buttonLink: formData.ctaButtonLink,
        })
      );

      payload.append(
        "seo",
        JSON.stringify({
          metaTitle: formData.metaTitle,
          metaDescription: formData.metaDescription,
          keywords: formData.keywords,
          slug: formData.seoSlug,
          canonicalUrl: formData.canonicalUrl,
        })
      );

      if (selectedFile) {
        payload.append("image", selectedFile);
      }

      if (isEditing) {
        await updateLoan(selectedId, payload);
        toast.success("Loan page updated successfully");
      } else {
        await createLoan(payload);
        toast.success("Loan page created successfully");
      }

      setShowModal(false);
      fetchData();
    } catch (error: any) {
      console.error("Error saving loan:", error);
      toast.error(error.response?.data?.message || "An error occurred while saving the loan.");
    } finally {
      setSubmitting(false);
    }
  };

  const filteredLoans = loans.filter((loan) => {
    const term = searchQuery.toLowerCase();
    const categoryName = typeof loan.categoryId === "object" ? loan.categoryId.name : "";
    return (
      loan.title.toLowerCase().includes(term) ||
      categoryName.toLowerCase().includes(term) ||
      loan.slug.toLowerCase().includes(term)
    );
  });

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 flex items-center gap-2">
            <FileText className="text-blue-600" />
            Loan Pages Management
          </h1>
          <p className="text-slate-500 mt-1">
            Create and edit dynamic loan layouts with customizable highlight metrics, hero banners, lists, and FAQs
          </p>
          <Link className="mt-2 inline-block text-sm font-medium text-[#0A2342] underline underline-offset-4" to="/admin/document-verification?section=loan-documents">Publish a blockchain-verified PDF</Link>
        </div>

        <button
          onClick={() => {
            setIsEditing(false);
            setSelectedFile(null);
            setPreviewUrl("");
            setFormData({
              categoryId: categories[0]?._id || "",
              title: "",
              heroHeading: "",
              heroDescription: "",
              loanAmount: "",
              interestRate: "",
              repaymentPeriod: "",
              description: "",
              isActive: true,
              eligibility: [],
              documents: [],
              features: [],
              terms: [],
              faqs: [],
              ctaHeading: "Need Assistance?",
              ctaDescription: "Apply now or contact us for more information.",
              ctaButtonText: "Apply Now",
              ctaButtonLink: "/contact",
              metaTitle: "",
              metaDescription: "",
              keywords: "",
              seoSlug: "",
              canonicalUrl: "",
            });
            setActiveTab("general");
            setShowModal(true);
          }}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl transition shadow-md shadow-blue-200 hover:shadow-lg"
        >
          <Plus size={18} />
          Create Loan Page
        </button>
      </div>

      {/* Search and Filters */}
      <div className="mb-6 flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3.5 text-slate-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search loans by title, category..."
            className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition shadow-sm text-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Loans List Grid */}
      {loading ? (
        <div className="p-12 text-center text-slate-500 bg-white border rounded-2xl shadow-sm">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          Loading loan pages...
        </div>
      ) : filteredLoans.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredLoans.map((loan) => {
            const categoryName = typeof loan.categoryId === "object" ? loan.categoryId.name : "Uncategorized";
            return (
              <div
                key={loan._id}
                className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-md transition duration-300"
              >
                <div>
                  <div className="relative h-44 bg-slate-900 overflow-hidden">
                    <img
                      src={loan.hero.image}
                      alt={loan.title}
                      className="w-full h-full object-cover opacity-85"
                    />
                    <div className="absolute top-3 left-3 bg-[#0A2342]/85 text-[#C9A24B] px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider backdrop-blur-sm border border-[#C9A24B]/30">
                      {categoryName}
                    </div>
                    <div className="absolute bottom-3 left-3 text-white">
                      <h3 className="text-lg font-bold truncate max-w-[250px] drop-shadow-md">{loan.title}</h3>
                      <p className="text-xs opacity-75 font-mono truncate max-w-[250px]">{loan.slug}</p>
                    </div>
                  </div>

                  <div className="p-5 space-y-4">
                    {/* Quick Metrics */}
                    <div className="grid grid-cols-3 gap-2 text-center py-2 bg-slate-50 rounded-xl border border-slate-100 text-xs">
                      <div>
                        <div className="text-slate-400">Amount</div>
                        <div className="font-bold text-slate-700 mt-0.5">{loan.highlights.loanAmount}</div>
                      </div>
                      <div className="border-x border-slate-200">
                        <div className="text-slate-400">Interest</div>
                        <div className="font-bold text-slate-700 mt-0.5">{loan.highlights.interestRate}</div>
                      </div>
                      <div>
                        <div className="text-slate-400">Tenure</div>
                        <div className="font-bold text-slate-700 mt-0.5">{loan.highlights.repaymentPeriod}</div>
                      </div>
                    </div>

                    {/* Quick status information */}
                    <div className="flex gap-4 text-xs text-slate-500">
                      <div>Faqs: <strong>{loan.faqs?.length || 0}</strong></div>
                      <div>Features: <strong>{loan.features?.length || 0}</strong></div>
                      <div>Eligibility: <strong>{loan.eligibility?.length || 0}</strong></div>
                    </div>
                  </div>
                </div>

                <div className="p-5 pt-0 border-t border-slate-50 bg-slate-50/50 flex items-center justify-between">
                  <button
                    onClick={() => handleTogglePublish(loan)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition ${
                      loan.isActive
                        ? "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100"
                        : "bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100"
                    }`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${loan.isActive ? "bg-emerald-500" : "bg-rose-500"}`}></span>
                    {loan.isActive ? "Published" : "Draft"}
                  </button>

                  <div className="flex gap-1.5">
                    <button
                      onClick={() => handleEditClick(loan)}
                      className="p-2 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                      title="Edit"
                    >
                      <Edit size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(loan._id)}
                      className="p-2 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                      title="Delete"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-16 text-center text-slate-500 bg-white border border-dashed rounded-2xl shadow-sm">
          <FileText className="w-16 h-16 text-slate-200 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-700 mb-1">No Loans Pages Created</h3>
          <p className="text-sm text-slate-400 mb-6">Create customizable dynamic pages under categories to drive bank website paths dynamically.</p>
        </div>
      )}

      {/* Save Modal Dialog */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl border h-[90vh] flex flex-col justify-between overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-slate-50 border-b flex items-center justify-between flex-shrink-0">
              <div>
                <h3 className="font-bold text-slate-800 text-lg">
                  {isEditing ? `Edit Loan: ${formData.title}` : "Create Dynamic Loan Page"}
                </h3>
                <p className="text-xs text-slate-400">Configure page headers, highlights, lists, SEO meta, and widgets</p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Tabs Row */}
            <div className="bg-slate-100 border-b px-6 flex gap-1 overflow-x-auto flex-shrink-0">
              {[
                { id: "general", label: "General & Hero", icon: ImageIcon },
                { id: "description", label: "Highlights & Info", icon: Info },
                { id: "lists", label: "Dynamic Lists", icon: Layers },
                { id: "faqs", label: "FAQs & CTA", icon: HelpCircle },
                { id: "seo", label: "SEO Config", icon: FileText },
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-4 py-3 text-xs font-semibold flex items-center gap-2 border-b-2 transition-all outline-none ${
                      activeTab === tab.id
                        ? "border-blue-600 text-blue-600 bg-white"
                        : "border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-200/50"
                    }`}
                  >
                    <Icon size={14} />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Modal Content Scroll Body */}
            <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* TAB 1: GENERAL & HERO */}
              {activeTab === "general" && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                        Category Reference <span className="text-red-500">*</span>
                      </label>
                      <select
                        required
                        className="w-full p-2.5 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition"
                        value={formData.categoryId}
                        onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                      >
                        <option value="">Select Category...</option>
                        {categories.map((c) => (
                          <option key={c._id} value={c._id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                        Loan Title / Link Text <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Dairy Loan"
                        className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-5">
                    <h4 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-1.5">
                      <ImageIcon size={16} className="text-blue-500" />
                      Hero Section Customization
                    </h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div className="space-y-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                            Hero Heading
                          </label>
                          <input
                            type="text"
                            placeholder="Defaults to Title if blank"
                            className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition"
                            value={formData.heroHeading}
                            onChange={(e) => setFormData({ ...formData, heroHeading: e.target.value })}
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                            Hero Sub-Description
                          </label>
                          <textarea
                            rows={3}
                            placeholder="Brief catchy statement summarizing the loan offer..."
                            className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition"
                            value={formData.heroDescription}
                            onChange={(e) => setFormData({ ...formData, heroDescription: e.target.value })}
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                          Hero Banner Image (Cloudinary) <span className="text-red-500">*</span>
                        </label>
                        <div className="border-2 border-dashed border-slate-200 rounded-2xl p-4 text-center hover:bg-slate-50 transition relative group h-44 flex flex-col justify-center items-center">
                          {previewUrl ? (
                            <>
                              <img
                                src={previewUrl}
                                alt="Banner Preview"
                                className="w-full h-full object-cover rounded-xl"
                              />
                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center rounded-xl transition">
                                <label className="cursor-pointer bg-white text-slate-700 px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-gray-100 shadow">
                                  Change Image
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={handleFileChange}
                                  />
                                </label>
                              </div>
                            </>
                          ) : (
                            <label className="cursor-pointer flex flex-col items-center">
                              <ImageIcon className="w-10 h-10 text-slate-300 mb-2" />
                              <span className="text-xs font-semibold text-blue-600 hover:text-blue-700">Click to upload banner image</span>
                              <span className="text-[10px] text-slate-400 mt-1">PNG, JPG, JPEG up to 5MB</span>
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={handleFileChange}
                              />
                            </label>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-50 p-4 border rounded-xl flex items-center justify-between">
                    <div>
                      <div className="text-sm font-semibold text-slate-800">Status</div>
                      <div className="text-xs text-slate-500 mt-0.5">Toggle to Draft or Publish this loan page layout instantly</div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.isActive}
                        onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>
                </div>
              )}

              {/* TAB 2: HIGHLIGHTS & DESCRIPTION */}
              {activeTab === "description" && (
                <div className="space-y-6">
                  <div>
                    <h4 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-1.5">
                      <Info size={16} className="text-blue-500" />
                      Loan Highlight Cards
                    </h4>
                    <p className="text-xs text-slate-400 mb-3">These render inside the dark highlight deck exactly like the existing static pages (e.g. ₹50 Lakhs, 8.50% p.a., 20 Years)</p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                          Loan Amount Text <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. ₹50 Lakhs"
                          className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition"
                          value={formData.loanAmount}
                          onChange={(e) => setFormData({ ...formData, loanAmount: e.target.value })}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                          Interest Rate Text <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. 10.50% p.a."
                          className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition"
                          value={formData.interestRate}
                          onChange={(e) => setFormData({ ...formData, interestRate: e.target.value })}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                          Repayment Period / Tenure <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. 5 Years"
                          className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition"
                          value={formData.repaymentPeriod}
                          onChange={(e) => setFormData({ ...formData, repaymentPeriod: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-5">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-2">
                      Loan Description / Content (Rich Text) <span className="text-red-500">*</span>
                    </label>
                    <DynamicEditor
                      value={formData.description}
                      onChange={(val) => setFormData({ ...formData, description: val })}
                      placeholder="Write features, benefits, introductions, and notes inside this editor layout..."
                    />
                  </div>
                </div>
              )}

              {/* TAB 3: DYNAMIC LISTS */}
              {activeTab === "lists" && (
                <div className="space-y-6">
                  {/* Dynamic List helper component for local rendering */}
                  {[
                    {
                      id: "eligibility",
                      label: "Eligibility Points",
                      placeholder: "e.g. Age: 21 to 60 years",
                      tempVal: newEl,
                      tempSetter: setNewEl,
                    },
                    {
                      id: "documents",
                      label: "Documents Required",
                      placeholder: "e.g. Aadhaar Card / PAN Card copy",
                      tempVal: newDoc,
                      tempSetter: setNewDoc,
                    },
                    {
                      id: "features",
                      label: "Key Features",
                      placeholder: "e.g. Quick approval within 48 hours",
                      tempVal: newFeat,
                      tempSetter: setNewFeat,
                    },
                    {
                      id: "terms",
                      label: "Terms & Conditions",
                      placeholder: "e.g. No prepayment charges applied",
                      tempVal: newTerm,
                      tempSetter: setNewTerm,
                    },
                  ].map((listConfig) => {
                    const listKey = listConfig.id as "eligibility" | "documents" | "features" | "terms";
                    const items = formData[listKey];
                    return (
                      <div key={listConfig.id} className="bg-slate-50/50 p-5 rounded-2xl border border-slate-100 space-y-3">
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">
                          {listConfig.label} ({items.length})
                        </label>
                        
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder={listConfig.placeholder}
                            className="flex-1 p-2.5 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition text-sm"
                            value={listConfig.tempVal}
                            onChange={(e) => listConfig.tempSetter(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                addListItem(listKey, listConfig.tempVal, listConfig.tempSetter);
                              }
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => addListItem(listKey, listConfig.tempVal, listConfig.tempSetter)}
                            className="px-4 py-2.5 bg-[#0A2342] hover:bg-slate-800 text-white rounded-xl font-semibold text-xs transition"
                          >
                            Add Point
                          </button>
                        </div>

                        {items.length > 0 ? (
                          <div className="bg-white border rounded-xl overflow-hidden divide-y text-sm">
                            {items.map((item, index) => (
                              <div key={index} className="px-4 py-2 flex items-center justify-between gap-3 group hover:bg-slate-50/50">
                                <span className="text-slate-700 truncate">{item}</span>
                                <div className="flex items-center gap-1.5 flex-shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => moveListItem(listKey, index, "up")}
                                    disabled={index === 0}
                                    className="p-1 text-slate-400 hover:text-slate-600 disabled:opacity-30 rounded hover:bg-slate-100"
                                  >
                                    <ArrowUp size={14} />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => moveListItem(listKey, index, "down")}
                                    disabled={index === items.length - 1}
                                    className="p-1 text-slate-400 hover:text-slate-600 disabled:opacity-30 rounded hover:bg-slate-100"
                                  >
                                    <ArrowDown size={14} />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => removeListItem(listKey, index)}
                                    className="p-1 text-red-400 hover:text-red-600 hover:bg-red-50 rounded"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-xs text-slate-400 italic">No items added to this list yet.</div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* TAB 4: FAQS & CTA */}
              {activeTab === "faqs" && (
                <div className="space-y-6">
                  {/* FAQs Section */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                        <HelpCircle size={16} className="text-blue-500" />
                        Frequently Asked Questions (FAQs)
                      </h4>
                      <button
                        type="button"
                        onClick={addFAQ}
                        className="flex items-center gap-1 bg-blue-50 text-blue-600 hover:bg-blue-100 px-3 py-1.5 rounded-lg text-xs font-bold transition"
                      >
                        <Plus size={14} /> Add FAQ Item
                      </button>
                    </div>

                    {formData.faqs.length > 0 ? (
                      <div className="space-y-3">
                        {formData.faqs.map((faq, index) => (
                          <div key={index} className="bg-slate-50 border rounded-2xl p-4 relative space-y-3">
                            <button
                              type="button"
                              onClick={() => removeFAQ(index)}
                              className="absolute top-3 right-3 text-slate-400 hover:text-red-500 hover:bg-red-50 p-1 rounded-lg transition"
                              title="Remove FAQ"
                            >
                              <X size={16} />
                            </button>
                            
                            <div className="pr-8">
                              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">
                                Question #{index + 1}
                              </label>
                              <input
                                type="text"
                                placeholder="Enter Question text..."
                                className="w-full p-2 bg-white border rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm"
                                value={faq.question}
                                onChange={(e) => updateFAQ(index, "question", e.target.value)}
                              />
                            </div>
                            
                            <div>
                              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">
                                Answer #{index + 1}
                              </label>
                              <textarea
                                rows={2}
                                placeholder="Enter Answer text..."
                                className="w-full p-2 bg-white border rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm"
                                value={faq.answer}
                                onChange={(e) => updateFAQ(index, "answer", e.target.value)}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-4 bg-slate-50 rounded-xl border border-dashed text-center text-xs text-slate-400 italic">
                        No FAQ points configured yet.
                      </div>
                    )}
                  </div>

                  {/* CTA Section */}
                  <div className="border-t border-slate-100 pt-5">
                    <h4 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-1.5">
                      <Megaphone size={16} className="text-blue-500" />
                      Call To Action (CTA) Box
                    </h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                          CTA Heading
                        </label>
                        <input
                          type="text"
                          className="w-full p-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm"
                          value={formData.ctaHeading}
                          onChange={(e) => setFormData({ ...formData, ctaHeading: e.target.value })}
                        />
                      </div>
                      
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                          CTA Description
                        </label>
                        <input
                          type="text"
                          className="w-full p-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm"
                          value={formData.ctaDescription}
                          onChange={(e) => setFormData({ ...formData, ctaDescription: e.target.value })}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                          CTA Button Text
                        </label>
                        <input
                          type="text"
                          className="w-full p-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm"
                          value={formData.ctaButtonText}
                          onChange={(e) => setFormData({ ...formData, ctaButtonText: e.target.value })}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                          CTA Button Link
                        </label>
                        <input
                          type="text"
                          className="w-full p-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm"
                          value={formData.ctaButtonLink}
                          onChange={(e) => setFormData({ ...formData, ctaButtonLink: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 5: SEO CONFIG */}
              {activeTab === "seo" && (
                <div className="space-y-6">
                  <div className="bg-blue-50 border border-blue-100 p-4 rounded-2xl flex items-start gap-3">
                    <Info className="text-blue-500 flex-shrink-0 mt-0.5" size={18} />
                    <div className="text-xs text-blue-800 leading-relaxed">
                      Configure custom SEO metadata. Search engine crawlers and social share widgets read these headers to preview this loan page layout.
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                        Meta Title
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Flexible Home Loans | Gandhi Urban Bank"
                        className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition"
                        value={formData.metaTitle}
                        onChange={(e) => setFormData({ ...formData, metaTitle: e.target.value })}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                        Keywords
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. home loan, housing loan, interest rate"
                        className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition"
                        value={formData.keywords}
                        onChange={(e) => setFormData({ ...formData, keywords: e.target.value })}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      Meta Description
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Brief description about the page shown in Google results..."
                      className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition"
                      value={formData.metaDescription}
                      onChange={(e) => setFormData({ ...formData, metaDescription: e.target.value })}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 border-t border-slate-100 pt-5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                        URL Slug Override (Leave blank for automatic)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. custom-home-loan"
                        className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition"
                        value={formData.seoSlug}
                        onChange={(e) => setFormData({ ...formData, seoSlug: e.target.value })}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                        Canonical URL
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. https://gandhibank.com/loans/housing/home-loan"
                        className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition"
                        value={formData.canonicalUrl}
                        onChange={(e) => setFormData({ ...formData, canonicalUrl: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
              )}
            </form>

            {/* Modal Footer */}
            <div className="px-6 py-4 bg-slate-50 border-t flex items-center justify-between flex-shrink-0">
              <span className="text-xs text-slate-400 font-medium">
                * Required Fields
              </span>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition text-sm font-semibold"
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition text-sm font-semibold flex items-center gap-1.5 shadow-md shadow-blue-200"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Saving Layout...</span>
                    </>
                  ) : (
                    <>
                      <Check size={16} />
                      <span>{isEditing ? "Save Changes" : "Create Loan"}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
