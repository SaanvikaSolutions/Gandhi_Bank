import { AdminText, useAdminLanguage } from "../../components/admin/AdminLanguage";
import { ServicePageContent } from "../services/DynamicServicePage";
import { useAdminFilterParams, useAdminFilterValue } from "../../components/admin/AdminFilterState";
import { AdminFilterChips, AdminRowLabel, useAdminRecords } from "../../components/admin/AdminRecords";
import * as Dropdown from "@radix-ui/react-dropdown-menu";
import { Link } from "react-router-dom";
import { AdminDialog, AdminEmptyState, AdminLoading, AdminPageHeader, useAdminConfirm, AdminTableScroll, AdminFieldLabel } from "../../components/admin/AdminPrimitives";
import { AdminSearchPreview, previewProductDescription } from "../../components/admin/AdminEditorTools";
import { GripVertical } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { getCategories } from "../../../services/serviceCategoryService";
import {
  getServicePages,
  createServicePage,
  updateServicePage,
  deleteServicePage,
} from "../../../services/servicePageService";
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

interface ServiceCategory {
  _id: string;
  name: string;
  slug: string;
  isActive: boolean;
}

interface ServicePage {
  _id: string;
  categoryId: ServiceCategory | string;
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
  createdAt: string;
}

export function Services() {
  const { t: translateLabel } = useAdminLanguage();
  const confirmAction = useAdminConfirm();
  const [pages, setPages] = useState<ServicePage[]>([]);
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [updatingPage, setUpdatingPage] = useState(false);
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
  const [showPagePreview, setShowPagePreview] = useState(false);

  useEffect(() => {
    if (previewUrl.startsWith("blob:")) return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  // Form inputs state
  const [formData, setFormData] = useState({
    categoryId: "",
    title: "",
    heroHeading: "",
    heroDescription: "",
    description: "",
    isActive: true,
    
    // Lists
    features: [] as string[],
    requirements: [] as string[],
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

  // Temp list item text inputs
  const [newFeat, setNewFeat] = useState("");
  const [newReq, setNewReq] = useState("");

  const fetchData = async () => {
    setLoading(true);
    setLoadFailed(false);
    try {
      const [categoriesRes, pagesRes] = await Promise.all([
        getCategories(true),
        getServicePages(undefined, true),
      ]);
      setCategories(categoriesRes.data.data || []);
      setPages(pagesRes.data.data || []);
    } catch (error) {
      console.error("Error loading services data:", error);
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

  // List Item actions
  const addListItem = (type: "features" | "requirements", text: string, setter: (val: string) => void) => {
    if (!text.trim()) return;
    setFormData({
      ...formData,
      [type]: [...formData[type], text.trim()],
    });
    setter("");
  };

  const removeListItem = (type: "features" | "requirements", index: number) => {
    setFormData({
      ...formData,
      [type]: formData[type].filter((_, i) => i !== index),
    });
  };

  const moveListItem = (type: "features" | "requirements", index: number, next: number) => {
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

  const handleEditClick = (page: ServicePage) => {
    setIsEditing(true);
    setSelectedId(page._id);
    setSelectedFile(null);
    setPreviewUrl(page.hero?.image || "");

    const catId = (typeof page.categoryId === "object" ? page.categoryId?._id : page.categoryId) || "";

    setFormData({
      categoryId: catId,
      title: page.title,
      heroHeading: page.hero?.heading || "",
      heroDescription: page.hero?.description || "",
      description: page.description,
      isActive: page.isActive,
      features: page.features || [],
      requirements: page.requirements || [],
      faqs: page.faqs || [],
      ctaHeading: page.cta?.heading || "Need Assistance?",
      ctaDescription: page.cta?.description || "Apply now or contact us for more information.",
      ctaButtonText: page.cta?.buttonText || "Apply Now",
      ctaButtonLink: page.cta?.buttonLink || "/contact",
      metaTitle: page.seo?.metaTitle || "",
      metaDescription: page.seo?.metaDescription || "",
      keywords: page.seo?.keywords || "",
      seoSlug: page.seo?.slug || "",
      canonicalUrl: page.seo?.canonicalUrl || "",
    });

    setActiveTab("general");
    setShowModal(true);
  };

  const handleTogglePublish = async (page: ServicePage) => {
    if (updatingPage) return;
    setUpdatingPage(true);
    try {
      const uploadData = new FormData();
      uploadData.append("isActive", String(!page.isActive));
      const { data } = await updateServicePage(page._id, uploadData);
      const isActive = data?.data?.isActive;
      if (typeof isActive !== "boolean") throw new Error("Invalid service visibility response");
      setPages(current => current.map(item => item._id === page._id ? { ...item, isActive } : item));
      toast.success(isActive ? "Service page published." : "Service page unpublished.");
    } catch (error) {
      console.error("Error toggling active state:", error);
      toast.error("Failed to update status");
    } finally {
      setUpdatingPage(false);
    }
  };

  const handleDelete = (id: string) => {
    confirmAction({ name: pages.find(record => record._id === id)?.title || "service page", action: async () => {
      await deleteServicePage(id);
      toast.success("Service page deleted successfully");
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

    setSubmitting(true);
    try {
      const payload = new FormData();
      payload.append("categoryId", formData.categoryId);
      payload.append("title", formData.title);
      payload.append("description", formData.description);
      payload.append("isActive", String(formData.isActive));

      payload.append(
        "hero",
        JSON.stringify({
          heading: formData.heroHeading || formData.title,
          description: formData.heroDescription,
        })
      );

      payload.append("features", JSON.stringify(formData.features));
      payload.append("requirements", JSON.stringify(formData.requirements));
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
        await updateServicePage(selectedId, payload);
        toast.success("Service page updated successfully");
      } else {
        await createServicePage(payload);
        toast.success("Service page created successfully");
      }

      setShowModal(false);
      fetchData();
    } catch (error: any) {
      console.error("Error saving service page:", error);
      toast.error(error.response?.data?.message || "An error occurred while saving the service page.");
    } finally {
      setSubmitting(false);
    }
  };

  const [editorBaseline, setEditorBaseline] = useState("");
  const dragItem = useRef<{ list: "features" | "requirements"; index: number } | null>(null);
  const [dropTarget, setDropTarget] = useState("");
  const editorSnapshot = JSON.stringify([formData, newFeat, newReq]);
  const editorDirty = editorBaseline !== editorSnapshot || Boolean(selectedFile);
  useLayoutEffect(() => {
    if (showModal) setEditorBaseline(editorSnapshot);
  }, [showModal]);

  const categoryById = new Map(categories.map(category => [category._id, category]));
  const categoryFor = (page: ServicePage) => categoryById.get(
    typeof page.categoryId === "object" ? page.categoryId?._id : page.categoryId,
  );
  const term = searchQuery.trim().toLowerCase();
  const hasFilters = Boolean(term || categoryFilter || statusFilter);
  const clearFilters = () => {
    setSearchQuery("");
    setCategoryFilter("");
    setStatusFilter("");
  };
  const filteredPages = pages.filter(page => {
    const category = categoryFor(page);
    return (!categoryFilter || category?._id === categoryFilter)
      && (!statusFilter || page.isActive === (statusFilter === "published"))
      && [page.title, page.slug, category?.name].some(value => value?.toLowerCase().includes(term));
  });
  const serviceList = useAdminRecords(filteredPages, [
    { label: "Service page", read: (page: ServicePage) => page.title },
    { label: "Category", read: (page: ServicePage) => categoryFor(page)?.name },
    { label: "Status", read: (page: ServicePage) => page.isActive ? "Published" : "Draft" },
  ], { name: "Service pages", pageScope: JSON.stringify([term, categoryFilter, statusFilter]) });

  return (
    <div className="admin-page">
      <AdminPageHeader title={translateLabel("Service Management")} description={<p><AdminText text={"Manage public banking service pages and their publishing status."} /></p>} actions={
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
              description: "",
              isActive: true,
              features: [],
              requirements: [],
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
          <AdminText text={"Create service page"} />
        </button>
      } />

      <section className="admin-surface" aria-label={translateLabel("Service pages")}>
        <div className="admin-product-filters">
          <label><AdminText text={"Search services"} /><input className="admin-control" type="search" value={searchQuery} onChange={event => setSearchQuery(event.target.value)} /></label>
          {(categories.length > 0 || categoryFilter) && <label><AdminText text={"Category"} /><select className="admin-control" value={categoryFilter} onChange={event => setCategoryFilter(event.target.value)}>
            <option value=""><AdminText text={"All"} /></option>
            {categoryFilter && !categoryById.has(categoryFilter) && <option value={categoryFilter}><AdminText text={"Selected category"} /></option>}
            {categories.map(category => <option key={category._id} value={category._id}>{category.name}</option>)}
          </select></label>}
          <label><AdminText text={"Status"} /><select className="admin-control" value={statusFilter} onChange={event => setStatusFilter(event.target.value)}>
            <option value=""><AdminText text={"All"} /></option><option value="published"><AdminText text={"Published"} /></option><option value="draft"><AdminText text={"Draft"} /></option>
          </select></label>
        </div>
        <AdminFilterChips filters={[
          { label: "Search services", value: searchQuery, remove: () => setSearchQuery("") },
          { label: "Category", value: categoryFilter ? categoryById.get(categoryFilter)?.name ?? translateLabel("Selected category") : "", remove: () => setCategoryFilter("") },
          { label: "Status", value: statusFilter ? translateLabel(statusFilter === "published" ? "Published" : "Draft") : "", remove: () => setStatusFilter("") },
        ]} clear={clearFilters} />
        {loading ? <AdminLoading label="Loading service pages" /> : loadFailed ? <div className="admin-dashboard-unavailable" role="alert">
          <span><AdminText text={"Service pages couldn’t load."} /></span><button type="button" className="admin-button admin-button-outline" onClick={() => void fetchData()}><AdminText text={"Retry"} /></button>
        </div> : <>
          <p role="status" className="px-4 py-2 text-sm text-[var(--admin-muted)]">{filteredPages.length} of {pages.length} service pages</p>
          {filteredPages.length === 0 ? <AdminEmptyState><AdminText text={hasFilters ? "No service pages match your filters." : "No service pages yet."} /></AdminEmptyState> :
            <AdminTableScroll label="Service pages table"><table role="table" className="admin-scroll-table admin-data-table admin-products-table w-full text-left">
              <thead role="rowgroup"><tr role="row">
                {serviceList.header("Service page")}{serviceList.header("Category")}{serviceList.header("Status")}
                <th scope="col" className="admin-table-actions"><AdminText text={"Actions"} /></th>
              </tr></thead>
              <tbody role="rowgroup">{serviceList.rows.map((page, index) => {
                const category = categoryFor(page);
                const publicUrl = page.isActive && category?.isActive ? "/services/" + encodeURIComponent(category.slug) + "/" + encodeURIComponent(page.slug) : "";
                const status = <span className="admin-status" data-status={page.isActive ? "live" : "draft"}><AdminText text={page.isActive ? "Published" : "Draft"} /></span>;
                const hiddenByCategory = page.isActive && category?.isActive === false;
                return <tr key={page._id} role="row">
                  <td role="cell" className="admin-product-name"><AdminRowLabel number={serviceList.start + index + 1}><strong>{page.title}</strong></AdminRowLabel></td>
                  <td role="cell">{category?.name || "Uncategorized"}</td>
                  <td role="cell">{status}{hiddenByCategory && <small className="admin-table-secondary"><AdminText text={"Category inactive"} /></small>}</td>
                  <td role="cell">
                    <div className="admin-header-actions">
                      <Dropdown.Root modal={false}>
                        <Dropdown.Trigger className="admin-icon-button admin-record-icon" aria-label={"More actions for " + page.title}><MoreHorizontal size={18} aria-hidden="true" /></Dropdown.Trigger>
                        <Dropdown.Portal>
                          <Dropdown.Content className="admin-theme admin-menu" align="end" sideOffset={6}>
                            {publicUrl && <Dropdown.Item asChild><Link to={publicUrl}><AdminText text={"View public page"} /></Link></Dropdown.Item>}
                            <Dropdown.Item disabled={updatingPage} onSelect={() => window.requestAnimationFrame(() => handleEditClick(page))}>
                              <AdminText text={"Edit"} /> <Edit size={15} aria-hidden="true" />
                            </Dropdown.Item>
                            <Dropdown.CheckboxItem checked={page.isActive} aria-disabled={updatingPage}
                              onSelect={event => { event.preventDefault(); void handleTogglePublish(page); }}>
                              <AdminText text={"Active"} /> <span className="admin-menu-switch" aria-hidden="true" />
                            </Dropdown.CheckboxItem>
                            <Dropdown.Item disabled={updatingPage} onSelect={() => window.requestAnimationFrame(() => handleDelete(page._id))}>
                              <AdminText text={"Delete"} /> <Trash2 size={15} aria-hidden="true" />
                            </Dropdown.Item>
                          </Dropdown.Content>
                        </Dropdown.Portal>
                      </Dropdown.Root>
                    </div>
                  </td>
                </tr>;
              })}</tbody>
            </table></AdminTableScroll>}
          {serviceList.pagination}
        </>}
      </section>

      {/* Save Modal Dialog */}
      {showModal && (
        <AdminDialog title={translateLabel("Service page editor")} onClose={() => setShowModal(false)} dirty={editorDirty} busy={submitting} closeButton={false} className="admin-editor-dialog admin-product-editor">
          {closeEditor => (
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl border h-[90vh] flex flex-col justify-between overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-slate-50 border-b flex items-center justify-between flex-shrink-0">
              <div>
                <h3 className="font-bold text-slate-800 text-lg">
                  {isEditing ? `Edit Service Page: ${formData.title}` : "Create Dynamic Service Page"}
                </h3>
                <p className="text-xs text-slate-400"><AdminText text={"Configure page headers, rich content descriptions, requirements, and CTA"} /></p>
              </div>
              <button
                type="button"
                aria-label={translateLabel("Close")}
                onClick={closeEditor}
                disabled={submitting}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Tabs Row */}
            <div className="admin-product-editor-tabs bg-slate-100 border-b px-6 flex gap-1 flex-shrink-0" role="group" aria-label={translateLabel("Service editor sections")}>
              {[
                { id: "general", label: "General & Hero", icon: ImageIcon },
                { id: "description", label: "Rich Content", icon: Info },
                { id: "lists", label: "Lists Config", icon: Layers },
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
                        ? "border-[var(--admin-gold-text)] text-[var(--admin-navy)] bg-white"
                        : "border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-200/50"
                    }`}
                  >
                    <Icon size={14} />
                    <AdminText text={tab.label} />
                  </button>
                );
              })}
            </div>

            {/* Modal Content Scroll Body */}
            <form id="service-page-form" onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* TAB 1: GENERAL & HERO */}
              {activeTab === "general" && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="service-editor-category" className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                        <AdminFieldLabel><AdminText text={"Category Reference"} /></AdminFieldLabel>
                      </label>
                      <select
                        id="service-editor-category"
                        required
                        className="admin-control"
                        value={formData.categoryId}
                        onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                      >
                        <option value=""><AdminText text={"Select Category..."} /></option>
                        {categories.map((c) => (
                          <option key={c._id} value={c._id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="service-editor-title" className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                        <AdminFieldLabel><AdminText text={"Service Title / Link Text"} /></AdminFieldLabel>
                      </label>
                      <input
                        id="service-editor-title"
                        type="text"
                        required
                        placeholder="e.g. Current Account"
                        className="admin-control"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-5">
                    <h4 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-1.5">
                      <ImageIcon size={16} className="text-blue-500" />
                      <AdminText text={"Hero Section Customization"} />
                    </h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div className="space-y-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                            <AdminText text={"Hero Heading"} />
                          </label>
                          <input
                            type="text"
                            placeholder={translateLabel("Defaults to Title if blank")}
                            className="admin-control"
                            value={formData.heroHeading}
                            onChange={(e) => setFormData({ ...formData, heroHeading: e.target.value })}
                          />
                        </div>
                        <div>
                          <label htmlFor="service-editor-hero-description" className="block text-xs font-semibold text-slate-600 mb-1.5">
                            <AdminFieldLabel><AdminText text={"Hero Sub-Description"} /></AdminFieldLabel>
                          </label>
                          <textarea id="service-editor-hero-description" aria-required="true"
                            rows={3}
                            placeholder="Brief catchy statement summarizing the service details..."
                            className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition"
                            value={formData.heroDescription}
                            onChange={(e) => setFormData({ ...formData, heroDescription: e.target.value })}
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="service-editor-banner" className="block text-xs font-semibold text-slate-600 mb-1.5">
                          <AdminFieldLabel required={!isEditing}><AdminText text={"Hero Banner Image (Cloudinary)"} /></AdminFieldLabel>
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
                                  <AdminText text={"Change Image"} />
                                  <input
                                    id="service-editor-banner"
                                    aria-required={!isEditing || undefined}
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
                              <span className="text-xs font-semibold text-blue-600 hover:text-blue-700"><AdminText text={"Click to upload banner image"} /></span>
                              <span className="text-xs text-[var(--admin-muted)] mt-1"><AdminText text={"PNG, JPG, JPEG up to 5MB"} /></span>
                              <input
                                id="service-editor-banner"
                                aria-required={!isEditing || undefined}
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
                      <div className="text-sm font-semibold text-slate-800"><AdminText text={"Status"} /></div>
                      <div className="text-xs text-slate-500 mt-0.5"><AdminText text={"Toggle to Draft or Publish this service page dynamically"} /></div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.isActive}
                        onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[var(--admin-navy)]"></div>
                    </label>
                  </div>
                </div>
              )}

              {/* TAB 2: RICH CONTENT */}
              {activeTab === "description" && (
                <div className="space-y-6">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-2">
                      <AdminFieldLabel><AdminText text={"Service Description / Details (Rich Text)"} /></AdminFieldLabel>
                    </label>
                    <DynamicEditor required
                      value={formData.description}
                      onChange={(val) => setFormData({ ...formData, description: val })}
                      placeholder="Write introduction paragraphs, fees structure, and notes inside this editor layout..."
                    />
                  </div>
                </div>
              )}

              {/* TAB 3: LISTS CONFIG */}
              {activeTab === "lists" && (
                <div className="space-y-6">
                  {/* Dynamic List helper widgets */}
                  {[
                    {
                      id: "features",
                      label: "Service Features / Benefits",
                      placeholder: "e.g. 24/7 Mobile Banking Access",
                      tempVal: newFeat,
                      tempSetter: setNewFeat,
                    },
                    {
                      id: "requirements",
                      label: "Service Requirements / Criteria",
                      placeholder: "e.g. Minimum opening deposit ₹1,000",
                      tempVal: newReq,
                      tempSetter: setNewReq,
                    },
                  ].map((listConfig) => {
                    const listKey = listConfig.id as "features" | "requirements";
                    const items = formData[listKey];
                    return (
                      <div key={listConfig.id} className="bg-slate-50/50 p-5 rounded-2xl border border-slate-100 space-y-3">
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">
                          <AdminText text={listConfig.label} /> ({items.length})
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
                            className="admin-button admin-button-primary"
                          >
                            <AdminText text={"Add Point"} />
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
                                <span className="admin-drag-handle" draggable aria-hidden="true" title={translateLabel("Drag to reorder")}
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
                          <div className="text-xs text-slate-400 italic"><AdminText text={"No items added yet."} /></div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* TAB 4: FAQS & CTA */}
              {activeTab === "faqs" && (
                <div className="space-y-6">
                  {/* FAQs list */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                        <HelpCircle size={16} className="text-blue-500" />
                        <AdminText text={"Frequently Asked Questions (FAQs)"} />
                      </h4>
                      <button
                        type="button"
                        onClick={addFAQ}
                        className="admin-button admin-button-outline"
                      >
                        <Plus size={14} /> <AdminText text={"Add FAQ Item"} />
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
                              title={translateLabel("Remove FAQ")}
                            >
                              <X size={16} />
                            </button>
                            
                            <div className="pr-8">
                              <label className="block text-xs font-semibold text-[var(--admin-muted)] mb-1">
                                <AdminFieldLabel><AdminText text={"Question #"} />{index + 1}</AdminFieldLabel>
                              </label>
                              <input aria-required="true"
                                type="text"
                                placeholder={translateLabel("Enter Question text...")}
                                className="admin-control"
                                value={faq.question}
                                onChange={(e) => updateFAQ(index, "question", e.target.value)}
                              />
                            </div>
                            
                            <div>
                              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">
                                <AdminFieldLabel><AdminText text={"Answer #"} />{index + 1}</AdminFieldLabel>
                              </label>
                              <textarea aria-required="true"
                                rows={2}
                                placeholder={translateLabel("Enter Answer text...")}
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
                        <AdminText text={"No FAQ points configured yet."} />
                      </div>
                    )}
                  </div>

                  {/* CTA */}
                  <div className="border-t border-slate-100 pt-5">
                    <h4 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-1.5">
                      <Megaphone size={16} className="text-blue-500" />
                      <AdminText text={"Call To Action (CTA) Box"} />
                    </h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                          <AdminText text={"CTA Heading"} />
                        </label>
                        <input
                          type="text"
                          className="admin-control"
                          value={formData.ctaHeading}
                          onChange={(e) => setFormData({ ...formData, ctaHeading: e.target.value })}
                        />
                      </div>
                      
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                          <AdminText text={"CTA Description"} />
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
                          <AdminText text={"CTA Button Text"} />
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
                          <AdminText text={"CTA Button Link"} />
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
                    url={formData.canonicalUrl || (window.location.origin + "/services/" + (categories.find(category => category._id === formData.categoryId)?.slug || "category") + "/" + (formData.seoSlug || formData.title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "page"))} />
                  <div className="bg-blue-50 border border-blue-100 p-4 rounded-2xl flex items-start gap-3">
                    <Info className="text-blue-500 flex-shrink-0 mt-0.5" size={18} />
                    <div className="text-xs text-blue-800 leading-relaxed">
                      <AdminText text={"Configure custom SEO metadata. Search engine crawlers and social share widgets read these headers to preview this service page layout."} />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                        <AdminText text={"Meta Title"} />
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Internet Banking Services | Gandhi Urban Bank"
                        className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition"
                        value={formData.metaTitle}
                        onChange={(e) => setFormData({ ...formData, metaTitle: e.target.value })}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                        <AdminText text={"Keywords"} />
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. internet banking, savings account, online transfer"
                        className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition"
                        value={formData.keywords}
                        onChange={(e) => setFormData({ ...formData, keywords: e.target.value })}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      <AdminText text={"Meta Description"} />
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Brief description about the page shown in Google results..."
                      className="admin-control"
                      value={formData.metaDescription}
                      onChange={(e) => setFormData({ ...formData, metaDescription: e.target.value })}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 border-t border-slate-100 pt-5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                        <AdminText text={"URL Slug Override (Leave blank for automatic)"} />
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. online-internet-banking"
                        className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition"
                        value={formData.seoSlug}
                        onChange={(e) => setFormData({ ...formData, seoSlug: e.target.value })}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                        <AdminText text={"Canonical URL"} />
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. https://gandhibank.com/services/banking-channels/internet-banking"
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
            <div className="px-4 py-4 sm:px-6 bg-slate-50 border-t flex flex-wrap items-center justify-between gap-2 flex-shrink-0">
              <span className="text-xs text-slate-400 font-medium">
                <AdminText text={"* Required Fields"} />
              </span>
              <div className="ml-auto flex flex-wrap justify-end gap-3">
                <button type="button" className="admin-button admin-button-outline" disabled={submitting} onClick={() => setShowPagePreview(true)}>
                  <AdminText text={"Preview full page"} />
                </button>
                {editorDirty && <button
                  type="button"
                  onClick={closeEditor}
                  className="admin-button admin-button-outline"
                  disabled={submitting}
                >
                  <AdminText text={"Cancel"} />
                </button>}
                <button
                  type="submit"
                  form="service-page-form"
                  className="admin-button admin-button-primary"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span><AdminText text={"Saving Layout..."} /></span>
                    </>
                  ) : (
                    <>
                      <Check size={16} />
                      <AdminText text={isEditing ? "Save changes" : "Create Service"} />
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
          )}
        </AdminDialog>
      )}
      {showModal && showPagePreview && <AdminDialog title="Full page preview" className="admin-full-page-preview"
        onClose={() => setShowPagePreview(false)}>
        <header className="admin-panel-heading pr-14"><h2><AdminText text={"Full page preview"} /></h2>
          <p className="text-sm font-normal"><AdminText text={"Preview of the current draft."} /></p>
        </header>
        <div className="admin-full-page-preview-content" tabIndex={0} aria-label={translateLabel("Full page preview")} role="region">
          <ServicePageContent preview page={{
            ...formData,
            description: previewProductDescription(formData.description),
            _id: isEditing ? selectedId : "",
            hero: { image: previewUrl, heading: formData.heroHeading || formData.title, description: formData.heroDescription },
            cta: { heading: formData.ctaHeading, description: formData.ctaDescription, buttonText: formData.ctaButtonText, buttonLink: formData.ctaButtonLink },
          }} />
        </div>
      </AdminDialog>}
    </div>
  );
}
