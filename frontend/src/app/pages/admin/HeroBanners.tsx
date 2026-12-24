import { useEffect, useState } from "react";
import {
  getHeroBanners,
  createHeroBanner,
  updateHeroBanner,
  deleteHeroBanner,
  reorderHeroBanners,
} from "../../../services/heroBannerService";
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
  Link as LinkIcon,
  AlignLeft,
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

interface ButtonConfig {
  text: string;
  link: string;
  style: "Primary" | "Secondary" | "Outline";
  openInNewTab: boolean;
}

interface HeroBanner {
  _id: string;
  badge?: string;
  title: string;
  subtitle: string;
  desktopImage: string;
  mobileImage?: string;
  overlayColor: string;
  overlayOpacity: number;
  textAlignment: "Left" | "Center" | "Right";
  buttons: ButtonConfig[];
  displayOrder: number;
  autoSlideEnabled: boolean;
  autoSlideDuration: number;
  isActive: boolean;
  createdAt: string;
}

export function HeroBanners() {
  const [banners, setBanners] = useState<HeroBanner[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedId, setSelectedId] = useState("");

  // File Upload State
  const [selectedDesktop, setSelectedDesktop] = useState<File | null>(null);
  const [desktopPreview, setDesktopPreview] = useState<string>("");
  const [selectedMobile, setSelectedMobile] = useState<File | null>(null);
  const [mobilePreview, setMobilePreview] = useState<string>("");

  // Form Inputs State
  const [formData, setFormData] = useState({
    badge: "",
    title: "",
    subtitle: "",
    overlayColor: "Blue", // Blue, Black, Gold, Custom
    overlayOpacity: 40,
    textAlignment: "Left" as "Left" | "Center" | "Right",
    displayOrder: 0,
    autoSlideEnabled: true,
    autoSlideDuration: 6000,
    isActive: true,
    buttons: [] as ButtonConfig[],
  });

  // Temp button builder input
  const [btnText, setBtnText] = useState("");
  const [btnLink, setBtnLink] = useState("");
  const [btnStyle, setBtnStyle] = useState<"Primary" | "Secondary" | "Outline">("Primary");
  const [btnTarget, setBtnTarget] = useState(false);

  const fetchBanners = async () => {
    setLoading(true);
    try {
      const res = await getHeroBanners(true); // get all active/inactive
      setBanners(res.data.data || []);
    } catch (error) {
      console.error("Error loading banners:", error);
      toast.error("Failed to load hero slides");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBanners();
  }, []);

  const handleDesktopChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedDesktop(file);
      setDesktopPreview(URL.createObjectURL(file));
    }
  };

  const handleMobileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedMobile(file);
      setMobilePreview(URL.createObjectURL(file));
    }
  };

  // Button builder management
  const addButton = () => {
    if (!btnText.trim() || !btnLink.trim()) {
      toast.error("Button text and link are required");
      return;
    }
    const newBtn: ButtonConfig = {
      text: btnText.trim(),
      link: btnLink.trim(),
      style: btnStyle,
      openInNewTab: btnTarget,
    };
    setFormData({
      ...formData,
      buttons: [...formData.buttons, newBtn],
    });
    setBtnText("");
    setBtnLink("");
    setBtnStyle("Primary");
    setBtnTarget(false);
  };

  const removeButton = (index: number) => {
    setFormData({
      ...formData,
      buttons: formData.buttons.filter((_, i) => i !== index),
    });
  };

  const moveBanner = async (index: number, direction: "up" | "down") => {
    const list = [...banners];
    let targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= list.length) return;

    // Swap ordering value in array
    const tempOrder = list[index].displayOrder;
    list[index].displayOrder = list[targetIndex].displayOrder;
    list[targetIndex].displayOrder = tempOrder;

    // Call bulk reorder API
    const reorderPayload = list.map((b) => ({ _id: b._id, displayOrder: b.displayOrder }));
    setLoading(true);
    try {
      await reorderHeroBanners(reorderPayload);
      toast.success("Slides order updated");
      fetchBanners();
    } catch (error) {
      console.error("Reorder error:", error);
      toast.error("Failed to save reorder");
      setLoading(false);
    }
  };

  const handleEditClick = (banner: HeroBanner) => {
    setIsEditing(true);
    setSelectedId(banner._id);
    setSelectedDesktop(null);
    setDesktopPreview(banner.desktopImage || "");
    setSelectedMobile(null);
    setMobilePreview(banner.mobileImage || "");

    setFormData({
      badge: banner.badge || "",
      title: banner.title,
      subtitle: banner.subtitle,
      overlayColor: banner.overlayColor || "Blue",
      overlayOpacity: banner.overlayOpacity !== undefined ? banner.overlayOpacity : 40,
      textAlignment: banner.textAlignment || "Left",
      displayOrder: banner.displayOrder || 0,
      autoSlideEnabled: banner.autoSlideEnabled !== undefined ? banner.autoSlideEnabled : true,
      autoSlideDuration: banner.autoSlideDuration || 6000,
      isActive: banner.isActive,
      buttons: banner.buttons || [],
    });

    setShowModal(true);
  };

  const handleTogglePublish = async (banner: HeroBanner) => {
    try {
      const payload = new FormData();
      payload.append("isActive", String(!banner.isActive));
      await updateHeroBanner(banner._id, payload);
      toast.success(`Hero slide ${!banner.isActive ? "enabled" : "disabled"} successfully`);
      fetchBanners();
    } catch (error) {
      console.error("Error toggling active state:", error);
      toast.error("Failed to update status");
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this Hero Slide banner? This will remove it from the home carousel layout.")) return;

    try {
      await deleteHeroBanner(id);
      toast.success("Hero slide deleted successfully");
      fetchBanners();
    } catch (error) {
      console.error("Error deleting slide:", error);
      toast.error("Failed to delete hero slide");
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.subtitle) {
      toast.error("Title and description are required");
      return;
    }
    if (!isEditing && !selectedDesktop) {
      toast.error("Desktop hero image is required");
      return;
    }

    setSubmitting(true);
    try {
      const payload = new FormData();
      payload.append("badge", formData.badge);
      payload.append("title", formData.title);
      payload.append("subtitle", formData.subtitle);
      payload.append("overlayColor", formData.overlayColor);
      payload.append("overlayOpacity", String(formData.overlayOpacity));
      payload.append("textAlignment", formData.textAlignment);
      payload.append("displayOrder", String(formData.displayOrder));
      payload.append("autoSlideEnabled", String(formData.autoSlideEnabled));
      payload.append("autoSlideDuration", String(formData.autoSlideDuration));
      payload.append("isActive", String(formData.isActive));
      payload.append("buttons", JSON.stringify(formData.buttons));

      if (selectedDesktop) {
        payload.append("desktopImage", selectedDesktop);
      }
      if (selectedMobile) {
        payload.append("mobileImage", selectedMobile);
      }

      if (isEditing) {
        await updateHeroBanner(selectedId, payload);
        toast.success("Hero slide updated successfully");
      } else {
        await createHeroBanner(payload);
        toast.success("Hero slide created successfully");
      }

      setShowModal(false);
      fetchBanners();
    } catch (error: any) {
      console.error("Error saving hero banner:", error);
      toast.error(error.response?.data?.message || "An error occurred while saving the hero slide.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 flex items-center gap-2">
            <ImageIcon className="text-blue-600" />
            Home Hero Banners
          </h1>
          <p className="text-slate-500 mt-1">
            Manage your dynamic bank landing carousel slides. Custom headings, buttons, alignments, and autoplay durations
          </p>
        </div>

        <button
          onClick={() => {
            setIsEditing(false);
            setSelectedDesktop(null);
            setDesktopPreview("");
            setSelectedMobile(null);
            setMobilePreview("");
            setFormData({
              badge: "",
              title: "",
              subtitle: "",
              overlayColor: "Blue",
              overlayOpacity: 40,
              textAlignment: "Left",
              displayOrder: banners.length + 1,
              autoSlideEnabled: true,
              autoSlideDuration: 6000,
              isActive: true,
              buttons: [],
            });
            setShowModal(true);
          }}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl transition shadow-md shadow-blue-200 hover:shadow-lg"
        >
          <Plus size={18} />
          Add Slide
        </button>
      </div>

      {/* Slides listing */}
      {loading ? (
        <div className="p-12 text-center text-slate-500 bg-white border rounded-2xl shadow-sm">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          Loading hero banners...
        </div>
      ) : banners.length > 0 ? (
        <div className="space-y-4">
          {banners.map((banner, index) => {
            return (
              <div
                key={banner._id}
                className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col md:flex-row justify-between hover:shadow-md transition duration-300"
              >
                {/* Image display */}
                <div className="relative w-full md:w-64 h-36 bg-slate-900 overflow-hidden flex-shrink-0">
                  <img
                    src={banner.desktopImage}
                    alt={banner.title}
                    className="w-full h-full object-cover opacity-85"
                  />
                  {banner.badge && (
                    <div className="absolute top-2 left-2 bg-brand-navy/90 text-white px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider border border-white/20">
                      {banner.badge}
                    </div>
                  )}
                  <div className="absolute bottom-2 left-2 bg-black/50 text-white text-[10px] px-2 py-0.5 rounded font-medium">
                    Order: {banner.displayOrder}
                  </div>
                </div>

                {/* Info and content */}
                <div className="flex-1 p-5 flex flex-col justify-between min-w-0">
                  <div>
                    <h3 className="text-base font-bold text-slate-800 truncate mb-1">{banner.title}</h3>
                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-2">{banner.subtitle}</p>
                    
                    {/* Metrics info */}
                    <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] text-slate-400 font-medium">
                      <div>Alignment: <strong className="text-slate-600">{banner.textAlignment}</strong></div>
                      <div>Overlay: <strong className="text-slate-600">{banner.overlayColor} ({banner.overlayOpacity}%)</strong></div>
                      <div>Buttons: <strong className="text-slate-600">{banner.buttons?.length || 0}</strong></div>
                      {banner.mobileImage && <div className="text-blue-600 font-semibold">Has Mobile Banner</div>}
                    </div>
                  </div>
                </div>

                {/* Operations and Ordering */}
                <div className="p-5 border-t md:border-t-0 md:border-l border-slate-50 flex md:flex-col items-center justify-between md:justify-center gap-3 bg-slate-50/30 w-full md:w-36 flex-shrink-0">
                  <div className="flex gap-1">
                    <button
                      onClick={() => moveBanner(index, "up")}
                      disabled={index === 0}
                      className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 disabled:opacity-20 rounded-lg transition"
                      title="Move Up"
                    >
                      <ArrowUp size={16} />
                    </button>
                    <button
                      onClick={() => moveBanner(index, "down")}
                      disabled={index === banners.length - 1}
                      className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 disabled:opacity-20 rounded-lg transition"
                      title="Move Down"
                    >
                      <ArrowDown size={16} />
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleTogglePublish(banner)}
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border transition ${
                        banner.isActive
                          ? "bg-emerald-50 border-emerald-250 text-emerald-700 hover:bg-emerald-100"
                          : "bg-rose-50 border-rose-250 text-rose-700 hover:bg-rose-100"
                      }`}
                    >
                      {banner.isActive ? "Active" : "Disabled"}
                    </button>

                    <button
                      onClick={() => handleEditClick(banner)}
                      className="p-1.5 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded transition"
                      title="Edit"
                    >
                      <Edit size={14} />
                    </button>
                    <button
                      onClick={() => handleDelete(banner._id)}
                      className="p-1.5 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded transition"
                      title="Delete"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-16 text-center text-slate-500 bg-white border border-dashed rounded-2xl shadow-sm">
          <ImageIcon className="w-16 h-16 text-slate-200 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-700 mb-1">No Hero Slides Added</h3>
          <p className="text-sm text-slate-400 mb-6">Create dynamic homepage slides to present announcements, rates, and actions dynamically.</p>
        </div>
      )}

      {/* Edit/Save Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl border h-[90vh] flex flex-col justify-between overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-slate-50 border-b flex items-center justify-between flex-shrink-0">
              <div>
                <h3 className="font-bold text-slate-800 text-lg">
                  {isEditing ? "Edit Hero slide" : "Add Hero slide"}
                </h3>
                <p className="text-xs text-slate-400 font-medium">Configure slide headers, overlay settings, mobile banners, and dynamic CTA buttons</p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Scroll Body */}
            <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Row 1: Badge & Title */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                    Small Badge Text
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. SAVINGS or HOME LOANS"
                    className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition text-sm"
                    value={formData.badge}
                    onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                    Hero Heading / Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Build Your Dream Home"
                    className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition text-sm"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  />
                </div>
              </div>

              {/* Subheading / Description */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  Hero Subtitle / Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="e.g. Fixed Deposits with industry-leading returns. Safe. Secure. Trusted since 1928."
                  className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition text-sm"
                  value={formData.subtitle}
                  onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                />
              </div>

              {/* Image Upload Row (Desktop & Mobile) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 border-t border-slate-100 pt-5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                    Desktop Hero Image <span className="text-red-500">*</span>
                  </label>
                  <div className="border-2 border-dashed border-slate-200 rounded-2xl p-4 text-center hover:bg-slate-50 transition relative group h-40 flex flex-col justify-center items-center">
                    {desktopPreview ? (
                      <>
                        <img
                          src={desktopPreview}
                          alt="Desktop Preview"
                          className="w-full h-full object-cover rounded-xl"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center rounded-xl transition">
                          <label className="cursor-pointer bg-white text-slate-700 px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-gray-100 shadow">
                            Change Image
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={handleDesktopChange}
                            />
                          </label>
                        </div>
                      </>
                    ) : (
                      <label className="cursor-pointer flex flex-col items-center">
                        <ImageIcon className="w-8 h-8 text-slate-300 mb-2" />
                        <span className="text-xs font-semibold text-blue-600">Upload Desktop image</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleDesktopChange}
                        />
                      </label>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                    Mobile Hero Image (Optional)
                  </label>
                  <div className="border-2 border-dashed border-slate-200 rounded-2xl p-4 text-center hover:bg-slate-50 transition relative group h-40 flex flex-col justify-center items-center">
                    {mobilePreview ? (
                      <>
                        <img
                          src={mobilePreview}
                          alt="Mobile Preview"
                          className="w-full h-full object-cover rounded-xl"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center rounded-xl transition">
                          <label className="cursor-pointer bg-white text-slate-700 px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-gray-100 shadow">
                            Change Image
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={handleMobileChange}
                            />
                          </label>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedMobile(null);
                            setMobilePreview("");
                          }}
                          className="absolute top-2 right-2 bg-red-650 text-white rounded-full p-1 shadow hover:bg-red-700 transition"
                          title="Remove mobile image"
                        >
                          <X size={12} />
                        </button>
                      </>
                    ) : (
                      <label className="cursor-pointer flex flex-col items-center">
                        <ImageIcon className="w-8 h-8 text-slate-300 mb-2" />
                        <span className="text-xs font-semibold text-blue-600">Upload Mobile image (Falls back to Desktop)</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleMobileChange}
                        />
                      </label>
                    )}
                  </div>
                </div>
              </div>

              {/* Slider Settings (Overlay, text alignment, autoplay) */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 border-t border-slate-100 pt-5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                    Overlay Style / Color
                  </label>
                  <select
                    className="w-full p-2.5 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition text-sm"
                    value={formData.overlayColor}
                    onChange={(e) => setFormData({ ...formData, overlayColor: e.target.value })}
                  >
                    <option value="Blue">Brand Blue</option>
                    <option value="Black">Dark Black</option>
                    <option value="Gold">Brand Gold</option>
                    <option value="None">No Color Overlay</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                    Overlay Opacity (%)
                  </label>
                  <div className="flex items-center gap-3 py-1">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      className="flex-1 accent-blue-600"
                      value={formData.overlayOpacity}
                      onChange={(e) => setFormData({ ...formData, overlayOpacity: Number(e.target.value) })}
                    />
                    <span className="text-sm font-semibold text-slate-700 w-10 text-right">{formData.overlayOpacity}%</span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                    Text Alignment
                  </label>
                  <select
                    className="w-full p-2.5 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition text-sm"
                    value={formData.textAlignment}
                    onChange={(e) => setFormData({ ...formData, textAlignment: e.target.value as any })}
                  >
                    <option value="Left">Left Aligned</option>
                    <option value="Center">Center Aligned</option>
                    <option value="Right">Right Aligned</option>
                  </select>
                </div>
              </div>

              {/* Autoplay durations */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 border-t border-slate-100 pt-5">
                <div className="bg-slate-50 p-4 border rounded-xl flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-slate-700 uppercase tracking-wide">Auto Slide</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">Autoplay slide carousel</div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.autoSlideEnabled}
                      onChange={(e) => setFormData({ ...formData, autoSlideEnabled: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                    Auto Slide Duration (ms)
                  </label>
                  <input
                    type="number"
                    min={1000}
                    disabled={!formData.autoSlideEnabled}
                    className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition text-sm disabled:opacity-50"
                    value={formData.autoSlideDuration}
                    onChange={(e) => setFormData({ ...formData, autoSlideDuration: Number(e.target.value) })}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                    Slide Display Order
                  </label>
                  <input
                    type="number"
                    min={0}
                    className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition text-sm"
                    value={formData.displayOrder}
                    onChange={(e) => setFormData({ ...formData, displayOrder: Number(e.target.value) })}
                  />
                </div>
              </div>

              {/* Dynamic Button Builder */}
              <div className="border-t border-slate-100 pt-5 space-y-4">
                <h4 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                  <LinkIcon size={16} className="text-blue-500" />
                  Dynamic Call-To-Action (CTA) Buttons
                </h4>
                
                {/* Buttons Input row */}
                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1">Button Text</label>
                    <input
                      type="text"
                      placeholder="e.g. Open Account"
                      className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-sm"
                      value={btnText}
                      onChange={(e) => setBtnText(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1">Button Link / URL</label>
                    <input
                      type="text"
                      placeholder="e.g. /deposits/savings-account"
                      className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-sm"
                      value={btnLink}
                      onChange={(e) => setBtnLink(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1">Button Style</label>
                    <select
                      className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-sm"
                      value={btnStyle}
                      onChange={(e) => setBtnStyle(e.target.value as any)}
                    >
                      <option value="Primary">Primary (Gold background)</option>
                      <option value="Secondary">Secondary (Blue background)</option>
                      <option value="Outline">Outline (Border border)</option>
                    </select>
                  </div>

                  <div className="flex gap-3 justify-between items-center">
                    <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 select-none cursor-pointer">
                      <input
                        type="checkbox"
                        className="rounded border-slate-300 accent-blue-600 w-4 h-4"
                        checked={btnTarget}
                        onChange={(e) => setBtnTarget(e.target.checked)}
                      />
                      <span>Open in New Tab</span>
                    </label>

                    <button
                      type="button"
                      onClick={addButton}
                      className="bg-brand-navy text-white hover:bg-slate-800 px-4 py-2.5 rounded-xl font-bold text-xs transition"
                    >
                      Add Button
                    </button>
                  </div>
                </div>

                {/* Configured Buttons listing */}
                {formData.buttons.length > 0 ? (
                  <div className="bg-white border rounded-xl divide-y text-sm">
                    {formData.buttons.map((btn, index) => (
                      <div key={index} className="px-4 py-3 flex items-center justify-between gap-3 group hover:bg-slate-50/50">
                        <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
                          <span className="text-slate-800 font-bold">{btn.text}</span>
                          <span className="text-slate-400 font-mono">{btn.link}</span>
                          <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-[10px] uppercase">{btn.style}</span>
                          {btn.openInNewTab && <span className="text-blue-600 text-[10px] font-semibold">New Tab</span>}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeButton(index)}
                          className="p-1 text-red-400 hover:text-red-600 hover:bg-red-50 rounded"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-xs text-slate-400 italic">No buttons configured yet. Users can click slide image or title if no buttons, but adding buttons is highly recommended.</div>
                )}
              </div>

              {/* Status Switch */}
              <div className="bg-slate-50 p-4 border rounded-xl flex items-center justify-between border-t border-slate-100 pt-5">
                <div>
                  <div className="text-sm font-semibold text-slate-800">Status</div>
                  <div className="text-xs text-slate-500 mt-0.5">Toggle to publish or draft this slide in home page banner list</div>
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
                      <span>Saving Slide...</span>
                    </>
                  ) : (
                    <>
                      <Check size={16} />
                      <span>{isEditing ? "Save Changes" : "Create Slide"}</span>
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
