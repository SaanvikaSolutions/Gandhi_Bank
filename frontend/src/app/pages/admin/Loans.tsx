import { useAdminFilterParams, useAdminFilterValue } from "../../components/admin/AdminFilterState";
import * as Dropdown from "@radix-ui/react-dropdown-menu";
import { AdminDialog, AdminEmptyState, AdminLoading, useAdminConfirm } from "../../components/admin/AdminPrimitives";
import { AdminSearchPreview } from "../../components/admin/AdminEditorTools";
import { GripVertical } from "lucide-react";
import { Link } from "react-router-dom";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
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
  MoreHorizontal,
} from "lucide-react";
import { toast } from "sonner";

interface FAQ {
  question: string;
  answer: string;
}

interface LoanCategory {
  _id: string;
  name: string;
  slug: string;
  isActive: boolean;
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
  const confirmAction = useAdminConfirm();
  const [loans, setLoans] = useState<Loan[]>([]);
  const [categories, setCategories] = useState<LoanCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedId, setSelectedId] = useState("");
  const [activeTab, setActiveTab] = useState("general");
  const [searchQuery, setSearchQuery] = useAdminFilterValue<string>("product-search", "");
  const [params, setParams] = useAdminFilterParams();
  const categoryFilter = params.get("category") ?? "";
  const setCategoryFilter = (id: string) => {
    const next = new URLSearchParams(params);
    if (id) next.set("category", id);
    else next.delete("category");
    setParams(next, { replace: true });
  };
  const [statusFilter, setStatusFilter] = useAdminFilterValue<string>("product-status", "", ["", "published", "draft"]);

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
    setLoadFailed(false);
    try {
      const [categoriesRes, loansRes] = await Promise.all([
        getCategories(true),
        getLoans(undefined, true),
      ]);
      setCategories(categoriesRes.data.data || []);
      setLoans(loansRes.data.data || []);
    } catch (error) {
      console.error("Error loading data:", error);
      setLoadFailed(true);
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

  const moveListItem = (type: "eligibility" | "documents" | "features" | "terms", index: number, next: number) => {
    if (index === next || next < 0 || next >= formData[type].length) return;
    const list = [...formData[type]];
    const [entry] = list.splice(index, 1);
    list.splice(next, 0, entry);
    setFormData({ ...formData, [type]: list });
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
    setPreviewUrl(loan.hero?.image || "");

    const catId = (typeof loan.categoryId === "object" ? loan.categoryId?._id : loan.categoryId) || "";

    setFormData({
      categoryId: catId,
      title: loan.title,
      heroHeading: loan.hero?.heading || "",
      heroDescription: loan.hero?.description || "",
      loanAmount: loan.highlights?.loanAmount || "",
      interestRate: loan.highlights?.interestRate || "",
      repaymentPeriod: loan.highlights?.repaymentPeriod || "",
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

  const handleDelete = (id: string) => {
    confirmAction({ name: loans.find(record => record._id === id)?.title || "loan page", action: async () => {
      await deleteLoan(id);
      toast.success("Loan page deleted successfully");
      fetchData();
    }});
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (!formData.categoryId) {
      setActiveTab("general");
      toast.error("Please select a category");
      return;
    }
    if (!formData.title.trim()) {
      setActiveTab("general");
      toast.error("Title is required");
      return;
    }
    if (!isEditing && !selectedFile) {
      setActiveTab("general");
      toast.error("Hero banner image is required");
      return;
    }
    if (![formData.loanAmount, formData.interestRate, formData.repaymentPeriod].every(value => value.trim())) {
      setActiveTab("description");
      toast.error("Enter the loan amount, interest rate, and repayment period.");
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

  const [editorBaseline, setEditorBaseline] = useState("");
  const dragItem = useRef<{ list: "eligibility" | "documents" | "features" | "terms"; index: number } | null>(null);
  const [dropTarget, setDropTarget] = useState("");
  const editorSnapshot = JSON.stringify([formData, newEl, newDoc, newFeat, newTerm]);
  useLayoutEffect(() => {
    if (showModal) setEditorBaseline(editorSnapshot);
  }, [showModal]);

  const categoryById = new Map(categories.map(category => [category._id, category]));
  const categoryFor = (loan: Loan) => categoryById.get(
    typeof loan.categoryId === "object" ? loan.categoryId?._id : loan.categoryId,
  );
  const term = searchQuery.trim().toLowerCase();
  const hasFilters = Boolean(term || categoryFilter || statusFilter);
  const clearFilters = () => {
    setSearchQuery("");
    setCategoryFilter("");
    setStatusFilter("");
  };
  const filteredLoans = loans.filter(loan => {
    const category = categoryFor(loan);
    return (!categoryFilter || category?._id === categoryFilter)
      && (!statusFilter || loan.isActive === (statusFilter === "published"))
      && [loan.title, loan.slug, category?.name].some(value => value?.toLowerCase().includes(term));
  });

  return (
    <div className="admin-page space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="admin-page-title">Loan Management</h1>
          <p className="mt-1 text-sm text-[var(--admin-muted)]">Manage loan pages, publishing status, and verified PDFs.</p>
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
          className="admin-button admin-button-primary"
        >
          <Plus size={18} />
          Create Loan Page
        </button>
      </div>

      <section className="admin-surface" aria-label="Loan pages">
        <div className="admin-product-filters">
          <label>Search loans<input className="admin-control" type="search" value={searchQuery} onChange={event => setSearchQuery(event.target.value)} /></label>
          <label>Category<select className="admin-control" value={categoryFilter} onChange={event => setCategoryFilter(event.target.value)}>
            <option value="">All categories</option>
            {categoryFilter && !categoryById.has(categoryFilter) && <option value={categoryFilter}>Selected category</option>}
            {categories.map(category => <option key={category._id} value={category._id}>{category.name}</option>)}
          </select></label>
          <label>Status<select className="admin-control" value={statusFilter} onChange={event => setStatusFilter(event.target.value)}>
            <option value="">All statuses</option><option value="published">Published</option><option value="draft">Draft</option>
          </select></label>
          {hasFilters && <button type="button" className="admin-button admin-button-outline" onClick={clearFilters}>Clear filters</button>}
        </div>
        {loading ? <AdminLoading label="Loading loan pages" /> : loadFailed ? <div className="admin-dashboard-unavailable" role="alert">
          <span>Loan pages couldn’t load.</span><button type="button" className="admin-button admin-button-outline" onClick={() => void fetchData()}>Retry</button>
        </div> : <>
          <p role="status" className="px-4 py-2 text-sm text-[var(--admin-muted)]">{filteredLoans.length} of {loans.length} loan pages</p>
          {filteredLoans.length === 0 ? <AdminEmptyState>{hasFilters ? "No loan pages match your filters." : "No loan pages yet."}</AdminEmptyState> :
            <table role="table" className="admin-table-cards admin-data-table admin-products-table w-full text-left">
              <thead role="rowgroup"><tr role="row">
                <th role="columnheader">Loan page</th><th role="columnheader">Category</th>
                <th role="columnheader">Rate</th><th role="columnheader">Tenure</th>
                <th role="columnheader">Status</th><th role="columnheader">Actions</th>
              </tr></thead>
              <tbody role="rowgroup">{filteredLoans.map(loan => {
                const category = categoryFor(loan);
                const publicUrl = loan.isActive && category?.isActive ? "/loans/" + encodeURIComponent(category.slug) + "/" + encodeURIComponent(loan.slug) : "";
                const proofUrl = "/admin/document-verification?" + new URLSearchParams({ section: "loan-documents", subject: loan._id });
                const rate = loan.highlights?.interestRate || "—";
                const tenure = loan.highlights?.repaymentPeriod || "—";
                const status = <span className="admin-status" data-status={loan.isActive ? "published" : "draft"}>
                  {loan.isActive ? "Published" : "Draft"}
                </span>;
                return <tr key={loan._id} role="row">
                  <td role="cell" className="admin-product-name"><strong>{loan.title}</strong><span className="admin-product-mobile">{status}</span></td>
                  <td role="cell" className="admin-product-desktop">{category?.name || "Uncategorized"}</td>
                  <td role="cell" className="admin-product-desktop">{rate}</td>
                  <td role="cell" className="admin-product-desktop">{tenure}</td>
                  <td role="cell" className="admin-product-desktop">{status}{loan.isActive && category?.isActive === false && <small className="block text-[var(--admin-muted)]">Category inactive</small>}</td>
                  <td role="cell">
                    <div className="flex flex-wrap items-center gap-2">
                      <button type="button" className="admin-button admin-button-outline" aria-label={"Edit " + loan.title} onClick={() => handleEditClick(loan)}><Edit size={15} aria-hidden="true" /> Edit</button>
                      <Dropdown.Root modal={false}>
                        <Dropdown.Trigger className="admin-button admin-button-outline" aria-label={"More actions for " + loan.title}><MoreHorizontal size={18} aria-hidden="true" /></Dropdown.Trigger>
                        <Dropdown.Portal>
                          <Dropdown.Content className="admin-theme admin-menu" align="end" sideOffset={6}>
                            {publicUrl && <Dropdown.Item asChild><Link to={publicUrl}>View public page</Link></Dropdown.Item>}
                            <Dropdown.Item asChild><Link to={proofUrl}>Manage verified PDFs</Link></Dropdown.Item>
                            <Dropdown.Item onSelect={() => void handleTogglePublish(loan)}>{loan.isActive ? "Unpublish" : "Publish"}</Dropdown.Item>
                            <Dropdown.Item onSelect={() => window.requestAnimationFrame(() => handleDelete(loan._id))}>Delete loan page</Dropdown.Item>
                          </Dropdown.Content>
                        </Dropdown.Portal>
                      </Dropdown.Root>
                    </div>
                    <details className="admin-product-mobile admin-product-details">
                      <summary>Details</summary>
                      <dl>
                        <div><dt>Category</dt><dd>{category?.name || "Uncategorized"}{category?.isActive === false && " (inactive)"}</dd></div>
                        <div><dt>Rate</dt><dd>{rate}</dd></div>
                        <div><dt>Tenure</dt><dd>{tenure}</dd></div>
                      </dl>
                      {publicUrl && <Link to={publicUrl}>View public page</Link>}
                      <Link to={proofUrl}>Manage verified PDFs</Link>
                    </details>
                  </td>
                </tr>;
              })}</tbody>
            </table>}
        </>}
      </section>

      {/* Save Modal Dialog */}
      {showModal && (
        <AdminDialog title="Loan page editor" onClose={() => setShowModal(false)} dirty={editorBaseline !== editorSnapshot || Boolean(selectedFile)} busy={submitting} closeButton={false} variant="sheet" className="admin-editor-dialog">
          {closeEditor => (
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
                onClick={closeEditor}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Tabs Row */}
            <div className="admin-product-editor-tabs bg-slate-100 border-b px-6 flex gap-1 flex-shrink-0" role="group" aria-label="Loan editor sections">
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
                    aria-pressed={activeTab === tab.id}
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
            <form id="loan-page-form" onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-6">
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
                              <div key={index} className="admin-drag-target px-4 py-2 flex items-center justify-between gap-3 group hover:bg-slate-50/50"
                                data-drag-target={dropTarget === listKey + index}
                                onDragOver={event => {
                                  if (dragItem.current?.list !== listKey) return;
                                  event.preventDefault();
                                  setDropTarget(listKey + index);
                                }}
                                onDragLeave={event => { if (!event.currentTarget.contains(event.relatedTarget as Node)) setDropTarget(""); }}
                                onDrop={event => {
                                  event.preventDefault();
                                  if (dragItem.current?.list === listKey) moveListItem(listKey, dragItem.current.index, index);
                                  dragItem.current = null;
                                  setDropTarget("");
                                }}>
                                <span className="admin-drag-handle" draggable aria-hidden="true" title="Drag to reorder"
                                  onDragStart={event => {
                                    dragItem.current = { list: listKey, index };
                                    event.dataTransfer.setData("text/plain", String(index));
                                    event.dataTransfer.effectAllowed = "move";
                                  }}
                                  onDragEnd={() => { dragItem.current = null; setDropTarget(""); }}>
                                  <GripVertical size={16} />
                                </span>
                                <span className="text-slate-700 truncate">{item}</span>
                                <div className="flex items-center gap-1.5 flex-shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => moveListItem(listKey, index, index - 1)}
                                    disabled={index === 0}
                                    className="p-1 text-slate-400 hover:text-slate-600 disabled:opacity-30 rounded hover:bg-slate-100"
                                  >
                                    <ArrowUp size={14} />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => moveListItem(listKey, index, index + 1)}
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
                  <AdminSearchPreview title={formData.metaTitle || formData.title} description={formData.metaDescription}
                    url={formData.canonicalUrl || (window.location.origin + "/loans/" + (categories.find(category => category._id === formData.categoryId)?.slug || "category") + "/" + (formData.seoSlug || formData.title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "page"))} />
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
                  onClick={closeEditor}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition text-sm font-semibold"
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  form="loan-page-form"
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
          )}
        </AdminDialog>
      )}
    </div>
  );
}
