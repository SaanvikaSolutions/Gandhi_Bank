import { AdminText, useAdminLanguage } from "../../components/admin/AdminLanguage";
import * as Dropdown from "@radix-ui/react-dropdown-menu";
import { AdminDialog, AdminEmptyState, AdminLoading, AdminPageHeader, useAdminConfirm, AdminTableScroll, AdminFieldLabel } from "../../components/admin/AdminPrimitives";
import { AdminFileDrop } from "../../components/admin/AdminFileDrop";
import { AdminRowLabel, useAdminPagination } from "../../components/admin/AdminRecords";
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from "react";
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
  GripVertical,
  Eye,
  MoreHorizontal,
  Monitor,
  Smartphone,
  Info,
  Layers,
  Link as LinkIcon,
  AlignLeft,
} from "lucide-react";
import { toast } from "sonner";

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

type BannerContent = Pick<HeroBanner, "badge" | "title" | "subtitle" | "buttons" | "overlayColor" | "overlayOpacity" | "textAlignment">;

function BannerPreview({ image, phone, badge, title, subtitle, buttons, overlayColor, overlayOpacity, textAlignment }: BannerContent & {
  image: string; phone: boolean;
}) {
  const overlay = { black: "0, 0, 0", gold: "201, 162, 75", blue: "10, 35, 66" };
  const color = (overlayColor || "Blue").toLowerCase();
  const background = /^#[0-9a-f]{3,8}$/i.test(color) ? color : color === "none" ? "transparent"
    : "rgba(" + (overlay[color as keyof typeof overlay] || overlay.blue) + ", " + (overlayOpacity ?? 40) / 100 + ")";
  const align = (textAlignment || "Left").toLowerCase() as "left" | "center" | "right";
  return <div className="admin-banner-preview" data-phone={Boolean(phone)} style={{ textAlign: align }}>
      {image && <img src={image} alt="" />}
      <div className="admin-banner-shade" style={{ backgroundColor: background }} />
      <div className="admin-banner-fade" aria-hidden="true" />
      <div className="admin-banner-copy">
        {badge && <p className="admin-banner-badge">{badge}</p>}
        <p className="admin-banner-title">{title || "Banner headline"}</p>
        {subtitle && <p className="text-xs">{subtitle}</p>}
        <div className="admin-banner-buttons" style={{ justifyContent: align === "left" ? "flex-start" : align === "right" ? "flex-end" : "center" }}>
          {(buttons || []).map((button, index) => <span key={index} data-style={button.style}>{button.text}</span>)}
        </div>
      </div>
    </div>;
}

function BannerThumbnail({ banner }: { banner: HeroBanner }) {
  return <span className="admin-banner-thumbnail">{banner.desktopImage
    ? <img alt="" src={banner.desktopImage} loading="lazy" />
    : <ImageIcon size={18} aria-hidden="true" />}</span>;
}

function BannerPreviewDialog({ banner, desktop, mobile, draft, onClose }: {
  banner: BannerContent; desktop: string; mobile?: string; draft: boolean; onClose: () => void;
}) {
  const { t: translateLabel } = useAdminLanguage();
  const [phone, setPhone] = useState(false);
  return <AdminDialog title={translateLabel("Banner preview")} onClose={onClose} className="admin-banner-preview-dialog">
    <div className="grid gap-4 p-4 sm:p-6">
      <h2 className="pr-12 text-lg font-bold"><AdminText text={"Banner preview"} /></h2>
      <div className="admin-header-actions" role="group" aria-label={translateLabel("Preview device")}>
        <button type="button" aria-pressed={!phone} className="admin-button admin-button-outline admin-banner-device" onClick={() => setPhone(false)}>
          <Monitor size={16} aria-hidden="true" /> <AdminText text={"Desktop"} />
        </button>
        <button type="button" aria-pressed={phone} className="admin-button admin-button-outline admin-banner-device" onClick={() => setPhone(true)}>
          <Smartphone size={16} aria-hidden="true" /> <AdminText text={"Mobile"} />
        </button>
      </div>
      <BannerPreview image={phone ? mobile || desktop : desktop} phone={phone} {...banner} />
      {phone && !mobile && <p role="status" className="text-sm text-[var(--admin-muted)]"><AdminText text={desktop ? "Uses the desktop image on mobile." : "Add a desktop image to preview the mobile fallback."} /></p>}
      {draft && <p className="text-sm text-[var(--admin-muted)]"><AdminText text={"Preview of the current editor fields"} /></p>}
    </div>
  </AdminDialog>;
}

export function HeroBanners() {
  const { t: translateLabel } = useAdminLanguage();
  const confirmAction = useAdminConfirm();
  const [banners, setBanners] = useState<HeroBanner[]>([]);
  const bannerList = useAdminPagination(banners, "Hero banners");
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [preview, setPreview] = useState<HeroBanner | "editor">();
  const [savingOrder, setSavingOrder] = useState(false);
  const [changingVisibility, setChangingVisibility] = useState(false);
  const drag = useRef<{ source: string; pointer: number; startY: number; moved: boolean } | null>(null);
  const [dropTarget, setDropTarget] = useState<string>();
  const [submitting, setSubmitting] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedId, setSelectedId] = useState("");

  // File Upload State
  const [selectedDesktop, setSelectedDesktop] = useState<File | null>(null);
  const [desktopPreview, setDesktopPreview] = useState<string>("");
  const [selectedMobile, setSelectedMobile] = useState<File | null>(null);
  const [mobilePreview, setMobilePreview] = useState<string>("");
  const [removeMobileImage, setRemoveMobileImage] = useState(false);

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
    setLoadFailed(false);
    try {
      const res = await getHeroBanners(true); // get all active/inactive
      if (!Array.isArray(res.data.data)) throw new Error("Invalid banners");
      setBanners(res.data.data);
    } catch (error) {
      console.error("Error loading banners:", error);
      setLoadFailed(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBanners();
  }, []);

  useEffect(() => () => { if (desktopPreview.startsWith("blob:")) URL.revokeObjectURL(desktopPreview); }, [desktopPreview]);
  useEffect(() => () => { if (mobilePreview.startsWith("blob:")) URL.revokeObjectURL(mobilePreview); }, [mobilePreview]);

  function selectDesktop(file: File | null) {
    setSelectedDesktop(file);
    if (file) setDesktopPreview(URL.createObjectURL(file));
    else setDesktopPreview(banners.find(banner => banner._id === selectedId)?.desktopImage || "");
  }

  function selectMobile(file: File | null) {
    setSelectedMobile(file);
    if (file) {
      setMobilePreview(URL.createObjectURL(file));
      setRemoveMobileImage(false);
    } else {
      setMobilePreview(removeMobileImage ? "" : banners.find(banner => banner._id === selectedId)?.mobileImage || "");
    }
  }

  function resetButtonDraft() {
    setBtnText("");
    setBtnLink("");
    setBtnStyle("Primary");
    setBtnTarget(false);
  }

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
    resetButtonDraft();
  };

  const removeButton = (index: number) => {
    setFormData({
      ...formData,
      buttons: formData.buttons.filter((_, i) => i !== index),
    });
  };

  async function moveBanner(from: number, to: number) {
    if (savingOrder || changingVisibility || !banners[from] || !banners[to] || from === to) return;
    const previous = banners;
    const next = [...previous];
    const [banner] = next.splice(from, 1);
    next.splice(to, 0, banner);
    setBanners(next);
    bannerList.showIndex(to);
    setSavingOrder(true);
    try {
      const { data } = await reorderHeroBanners(next.map(banner => ({ _id: banner._id, order: banner.displayOrder ?? 0 })));
      if (!Array.isArray(data.data)) throw new Error("Invalid banner order response");
      setBanners(data.data);
      toast.success("Homepage banner order saved.");
    } catch (error: any) {
      setBanners(previous);
      bannerList.showIndex(from);
      toast.error(error.response?.data?.message || "Could not save the banner order.");
      if (!error.response || error.response.status === 409) await fetchBanners();
    } finally {
      setSavingOrder(false);
    }
  }

  function targetBanner(event: PointerEvent<HTMLButtonElement>) {
    return document.elementFromPoint(event.clientX, event.clientY)
      ?.closest<HTMLElement>(".admin-hero-table [data-banner-id]")?.dataset.bannerId;
  }

  function startDrag(event: PointerEvent<HTMLButtonElement>, id: string) {
    if (!event.isPrimary || event.button !== 0 || savingOrder || changingVisibility) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { source: id, pointer: event.pointerId, startY: event.clientY, moved: false };
  }

  function trackDrag(event: PointerEvent<HTMLButtonElement>) {
    const current = drag.current;
    if (!current || current.pointer !== event.pointerId) return;
    if (!current.moved && Math.abs(event.clientY - current.startY) < 5) return;
    current.moved = true;
    const target = targetBanner(event);
    setDropTarget(target === current.source ? undefined : target);
  }

  function finishDrag(event: PointerEvent<HTMLButtonElement>) {
    const current = drag.current;
    if (!current || current.pointer !== event.pointerId) return;
    drag.current = null;
    setDropTarget(undefined);
    if (event.type !== "pointerup" || !current.moved) return;
    const target = targetBanner(event);
    void moveBanner(banners.findIndex(banner => banner._id === current.source), banners.findIndex(banner => banner._id === target));
  }

  const handleEditClick = (banner: HeroBanner) => {
    resetButtonDraft();
    setIsEditing(true);
    setSelectedId(banner._id);
    setSelectedDesktop(null);
    setDesktopPreview(banner.desktopImage || "");
    setSelectedMobile(null);
    setMobilePreview(banner.mobileImage || "");
    setRemoveMobileImage(false);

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
    if (savingOrder || changingVisibility) return;
    setChangingVisibility(true);
    try {
      const payload = new FormData();
      payload.append("isActive", String(!banner.isActive));
      const { data } = await updateHeroBanner(banner._id, payload);
      const isActive = data?.data?.isActive;
      if (typeof isActive !== "boolean") throw new Error("Invalid banner visibility");
      setBanners(current => current.map(item => item._id === banner._id ? { ...item, isActive } : item));
      toast.success(isActive ? "Banner is visible on the homepage." : "Banner is hidden from the homepage.");
    } catch (error) {
      console.error("Error toggling active state:", error);
      toast.error("Failed to update status");
    } finally {
      setChangingVisibility(false);
    }
  };

  const handleDelete = (id: string) => {
    confirmAction({ name: banners.find(record => record._id === id)?.title || "hero banner", action: async () => {
      await deleteHeroBanner(id);
      toast.success("Hero slide deleted successfully");
      fetchBanners();
    }});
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
      if (removeMobileImage) payload.append("removeMobileImage", "true");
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

  const [editorBaseline, setEditorBaseline] = useState("");
  const editorSnapshot = JSON.stringify([formData, btnText, btnLink, btnStyle, btnTarget]);
  const editorDirty = editorBaseline !== editorSnapshot || Boolean(selectedDesktop || selectedMobile || removeMobileImage);
  useLayoutEffect(() => {
    if (showModal) setEditorBaseline(editorSnapshot);
  }, [showModal]);

  const publicBanners = banners.filter(banner => banner.isActive);
  const positions = new Map(publicBanners.map((banner, index) => [banner._id, index + 1]));
  const listBusy = savingOrder || changingVisibility;

  return (
    <div className="admin-page">
      <AdminPageHeader title={translateLabel("Hero Banners")} description={<p><AdminText text={banners.length > 1
        ? "Drag a banner by its handle to change the homepage slide order."
        : "Manage the slides on the public homepage."} /></p>} actions={
        <button
          disabled={listBusy}
          onClick={() => {
            resetButtonDraft();
            setSelectedId("");
            setIsEditing(false);
            setSelectedDesktop(null);
            setDesktopPreview("");
            setSelectedMobile(null);
            setMobilePreview("");
            setRemoveMobileImage(false);
            setFormData({
              badge: "",
              title: "",
              subtitle: "",
              overlayColor: "Blue",
              overlayOpacity: 40,
              textAlignment: "Left",
              displayOrder: Math.max(0, ...banners.map(banner => banner.displayOrder ?? 0)) + 1,
              autoSlideEnabled: true,
              autoSlideDuration: 6000,
              isActive: true,
              buttons: [],
            });
            setShowModal(true);
          }}
          className="admin-button admin-button-primary"
        >
          <Plus size={18} />
          <AdminText text={"Add banner"} />
        </button>
      } />

      {loading ? <AdminLoading label="Loading hero banners" /> : loadFailed ?
        <div className="admin-surface admin-dashboard-unavailable" role="alert">
          <span><AdminText text={"Hero banners could not load."} /></span><button type="button" className="admin-button admin-button-outline" onClick={() => void fetchBanners()}><AdminText text={"Retry"} /></button>
        </div> : <section className="admin-surface" aria-label={translateLabel("Hero banners")}>
          {banners.length ? <AdminTableScroll label="Hero banner slides"><table role="table" className="admin-scroll-table admin-data-table admin-hero-table w-full">
            <thead role="rowgroup"><tr role="row">
              <th scope="col"><AdminText text={"Banner"} /></th><th scope="col"><AdminText text={"Slide order"} /></th><th scope="col"><AdminText text={"Visibility"} /></th><th scope="col" className="admin-table-actions"><AdminText text={"Actions"} /></th>
            </tr></thead>
            <tbody role="rowgroup" aria-busy={savingOrder}>{bannerList.rows.map((banner, rowIndex) => {
              const index = bannerList.start + rowIndex;
              return <tr role="row" key={banner._id} data-banner-id={banner._id} data-drop-target={banner._id === dropTarget}>
              <td role="cell"><div className="admin-hero-banner">
                {banners.length > 1 && <button type="button" className="admin-hero-grip" aria-label={"Reorder " + banner.title}
                  aria-keyshortcuts="ArrowUp ArrowDown" title={translateLabel("Drag or use the up and down arrow keys")} data-busy={listBusy}
                  onPointerDown={event => startDrag(event, banner._id)} onPointerMove={trackDrag} onPointerUp={finishDrag}
                  onPointerCancel={finishDrag} onLostPointerCapture={finishDrag}
                  onKeyDown={event => {
                    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
                    event.preventDefault();
                    void moveBanner(index, index + (event.key === "ArrowUp" ? -1 : 1));
                    window.requestAnimationFrame(() => {
                      if (document.activeElement === document.body) {
                        document.querySelector<HTMLButtonElement>(`[data-banner-id="${CSS.escape(banner._id)}"] .admin-hero-grip`)?.focus({ preventScroll: true });
                      }
                    });
                  }}
                  onClick={event => {
                    if (event.detail === 0) toast.info("Use the up and down arrow keys to move this banner.");
                  }}>
                  <GripVertical size={20} fill="currentColor" strokeWidth={1.5} aria-hidden="true" />
                </button>}
                <BannerThumbnail banner={banner} />
                <div className="min-w-0">
                  <AdminRowLabel number={index + 1}>
                    <strong>{banner.title}</strong>
                    <small className="admin-table-secondary"><AdminText text={banner.mobileImage ? "Custom mobile image" : "Uses desktop image on mobile"} /></small>
                  </AdminRowLabel>
                </div>
              </div></td>
              <td role="cell" data-label="Slide order">
                {banner.isActive ? <span className="admin-hero-position">{positions.get(banner._id)}</span> : "—"}
              </td>
              <td role="cell" data-label="Visibility"><span className="admin-status" data-status={banner.isActive ? "live" : "draft"}>
                <AdminText text={banner.isActive ? "Visible" : "Hidden"} />
              </span></td>
              <td role="cell"><div className="admin-hero-actions">
                <Dropdown.Root modal={false}>
                  <Dropdown.Trigger type="button" className="admin-icon-button" aria-label={"More actions for " + banner.title} title={translateLabel("More actions")}>
                    <MoreHorizontal size={20} aria-hidden="true" />
                  </Dropdown.Trigger>
                  <Dropdown.Portal>
                    <Dropdown.Content className="admin-theme admin-menu" align="end" sideOffset={6}>
                      <Dropdown.Item disabled={listBusy} onSelect={() => window.requestAnimationFrame(() => handleEditClick(banner))}>
                        <AdminText text={"Edit"} /> <Edit size={15} aria-hidden="true" />
                      </Dropdown.Item>
                      <Dropdown.Item onSelect={() => window.requestAnimationFrame(() => setPreview(banner))}>
                        <AdminText text={"Preview"} /> <Eye size={15} aria-hidden="true" />
                      </Dropdown.Item>
                      <Dropdown.CheckboxItem checked={banner.isActive} aria-disabled={listBusy}
                        onSelect={event => { event.preventDefault(); void handleTogglePublish(banner); }}>
                        <AdminText text={"Show on homepage"} />
                        <span className="admin-menu-switch" aria-hidden="true" />
                      </Dropdown.CheckboxItem>
                      <Dropdown.Item disabled={listBusy} onSelect={() => window.requestAnimationFrame(() => handleDelete(banner._id))}>
                        <AdminText text={"Delete"} /> <Trash2 size={15} aria-hidden="true" />
                      </Dropdown.Item>
                    </Dropdown.Content>
                  </Dropdown.Portal>
                </Dropdown.Root>
              </div></td>
            </tr>;
            })}</tbody>
          </table></AdminTableScroll> : <AdminEmptyState><AdminText text={"No hero banners yet."} /></AdminEmptyState>}
          {bannerList.pagination}
        </section>}

      {/* Edit/Save Modal */}
      {showModal && (
        <AdminDialog title={translateLabel("Hero banner editor")} onClose={() => setShowModal(false)} dirty={editorDirty} busy={submitting} closeButton={false} className="admin-editor-dialog">
          {closeEditor => (
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl border h-[90vh] flex flex-col justify-between overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-slate-50 border-b flex items-center justify-between flex-shrink-0">
              <div>
                <h3 className="font-bold text-slate-800 text-lg">
                  <AdminText text={isEditing ? "Edit Hero slide" : "Add Hero slide"} />
                </h3>
                <p className="text-xs text-slate-400 font-medium"><AdminText text={"Configure slide headers, overlay settings, mobile banners, and dynamic CTA buttons"} /></p>
              </div>
              <button
                onClick={closeEditor}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Scroll Body */}
            <form id="hero-slide-form" onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Row 1: Badge & Title */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                    <AdminText text={"Small Badge Text"} />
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
                    <AdminFieldLabel><AdminText text={"Hero Heading / Title"} /></AdminFieldLabel>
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
                  <AdminFieldLabel><AdminText text={"Hero Subtitle / Description"} /></AdminFieldLabel>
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

              <section className="grid gap-3 sm:grid-cols-2" aria-label={translateLabel("Banner images")}>
                <div className="space-y-2">
                  <AdminFileDrop label="Desktop image" required={!isEditing} kind="image" value={selectedDesktop} onChange={selectDesktop} disabled={submitting} />
                  <p className="text-sm text-[var(--admin-muted)]">Recommended 1920 ? 680 px. Keep important content near the centre.</p>
                </div>
                <div className="space-y-2">
                  <AdminFileDrop label="Mobile image (optional)" kind="image" value={selectedMobile} onChange={selectMobile} disabled={submitting} />
                  <p className="text-sm text-[var(--admin-muted)]">Recommended 1080 ? 1350 px. The desktop image is used when no mobile image is set.</p>
                  {mobilePreview && <button type="button" className="admin-button admin-button-outline" onClick={() => {
                    setSelectedMobile(null); setMobilePreview(""); setRemoveMobileImage(true);
                  }}><AdminText text={"Use desktop image on phones"} /></button>}
                </div>
              </section>
              <button type="button" className="admin-button admin-button-outline" aria-haspopup="dialog"
                onClick={() => setPreview("editor")}><Eye size={16} aria-hidden="true" /> <AdminText text={"Preview banner"} /></button>

              {/* Slider Settings (Overlay, text alignment, autoplay) */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 border-t border-slate-100 pt-5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                    <AdminText text={"Overlay Style / Color"} />
                  </label>
                  <select
                    className="w-full p-2.5 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition text-sm"
                    value={formData.overlayColor}
                    onChange={(e) => setFormData({ ...formData, overlayColor: e.target.value })}
                  >
                    <option value="Blue"><AdminText text={"Brand Blue"} /></option>
                    <option value="Black"><AdminText text={"Dark Black"} /></option>
                    <option value="Gold"><AdminText text={"Brand Gold"} /></option>
                    <option value="None"><AdminText text={"No Color Overlay"} /></option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                    <AdminText text={"Overlay Opacity (%)"} />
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
                    <AdminText text={"Text Alignment"} />
                  </label>
                  <select
                    className="w-full p-2.5 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition text-sm"
                    value={formData.textAlignment}
                    onChange={(e) => setFormData({ ...formData, textAlignment: e.target.value as any })}
                  >
                    <option value="Left"><AdminText text={"Left Aligned"} /></option>
                    <option value="Center"><AdminText text={"Center Aligned"} /></option>
                    <option value="Right"><AdminText text={"Right Aligned"} /></option>
                  </select>
                </div>
              </div>

              {/* Autoplay durations */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 border-t border-slate-100 pt-5">
                <div className="bg-slate-50 p-4 border rounded-xl flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-slate-700 uppercase tracking-wide"><AdminText text={"Auto Slide"} /></div>
                    <div className="text-[10px] text-slate-400 mt-0.5"><AdminText text={"Autoplay slide carousel"} /></div>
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
                    <AdminText text={"Auto Slide Duration (ms)"} />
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
                    <AdminText text={"Slide Display Order"} />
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
                  <AdminText text={"Dynamic Call-To-Action (CTA) Buttons"} />
                </h4>
                
                {/* Buttons Input row */}
                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1"><AdminText text={"Button Text"} /></label>
                    <input
                      type="text"
                      placeholder="e.g. Open Account"
                      className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-sm"
                      value={btnText}
                      onChange={(e) => setBtnText(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1"><AdminText text={"Button Link / URL"} /></label>
                    <input
                      type="text"
                      placeholder="e.g. /deposits/savings-account"
                      className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-sm"
                      value={btnLink}
                      onChange={(e) => setBtnLink(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1"><AdminText text={"Button Style"} /></label>
                    <select
                      className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-sm"
                      value={btnStyle}
                      onChange={(e) => setBtnStyle(e.target.value as any)}
                    >
                      <option value="Primary"><AdminText text={"Primary (Gold background)"} /></option>
                      <option value="Secondary"><AdminText text={"Secondary (Blue background)"} /></option>
                      <option value="Outline"><AdminText text={"Outline (Border border)"} /></option>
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
                      <span><AdminText text={"Open in New Tab"} /></span>
                    </label>

                    <button
                      type="button"
                      onClick={addButton}
                      className="bg-[#0A2342] text-white hover:bg-slate-800 px-4 py-2.5 rounded-xl font-bold text-xs transition"
                    >
                      <AdminText text={"Add Button"} />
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
                          {btn.openInNewTab && <span className="text-blue-600 text-[10px] font-semibold"><AdminText text={"New Tab"} /></span>}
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
                  <div className="text-xs text-slate-400 italic"><AdminText text={"No buttons configured yet. Users can click slide image or title if no buttons, but adding buttons is highly recommended."} /></div>
                )}
              </div>

              {/* Status Switch */}
              <div className="bg-slate-50 p-4 border rounded-xl flex items-center justify-between border-t border-slate-100 pt-5">
                <div>
                  <div className="text-sm font-semibold text-slate-800"><AdminText text={"Status"} /></div>
                  <div className="text-xs text-slate-500 mt-0.5"><AdminText text={"Toggle to publish or draft this slide in home page banner list"} /></div>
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
                <AdminText text={"* Required Fields"} />
              </span>
              <div className="flex gap-3">
                {editorDirty && <button
                  type="button"
                  onClick={closeEditor}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition text-sm font-semibold"
                  disabled={submitting}
                >
                  <AdminText text={"Cancel"} />
                </button>}
                <button
                  type="submit"
                  form="hero-slide-form"
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition text-sm font-semibold flex items-center gap-1.5 shadow-md shadow-blue-200"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span><AdminText text={"Saving Slide..."} /></span>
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
          )}
        </AdminDialog>
      )}
      {preview && <BannerPreviewDialog
        banner={preview === "editor" ? formData : preview}
        desktop={preview === "editor" ? desktopPreview : preview.desktopImage}
        mobile={preview === "editor" ? mobilePreview : preview.mobileImage}
        draft={preview === "editor"}
        onClose={() => setPreview(undefined)}
      />}
    </div>
  );
}
