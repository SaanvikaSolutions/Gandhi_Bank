import { AdminText, useAdminLanguage } from "../../components/admin/AdminLanguage";
import { AdminFilterChips, AdminListFilter } from "../../components/admin/AdminRecords";
import { useAdminFilterValue } from "../../components/admin/AdminFilterState";
import { AdminDialog, AdminEmptyState, AdminLoading, AdminPageHeader, AdminRecordMenu, useAdminConfirm, AdminFieldLabel } from "../../components/admin/AdminPrimitives";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import {
  getMedia,
  createMedia,
  updateMedia,
  deleteMedia,
} from "../../../services/mediaService";
import {
  Image as ImageIcon,
  Plus,
  Eye,
  X,
  Upload,
} from "lucide-react";

interface MediaItem {
  _id: string;
  type: "photo" | "video" | "security";
  title?: string;
  description?: string;
  videoUrl?: string;
  imageUrl: string;
  createdAt: string;
}

type TabType = "photo" | "video" | "security";

const sections = [
  { type: "photo", label: "Photos", singular: "photo" },
  { type: "video", label: "Videos", singular: "video" },
  { type: "security", label: "Ombudsman Banners", singular: "banner" },
] as const;
const mediaTypes = [{ value: "" as const, label: "All" }, ...sections.map(({ type, label }) => ({ value: type, label }))];

function mediaTitle(item: MediaItem) {
  return item.title || "Untitled " + (sections.find(section => section.type === item.type)?.singular ?? "media item");
}

function videoSource(value?: string) {
  try {
    const url = new URL(value ?? "");
    if (url.protocol !== "https:" && url.protocol !== "http:") return undefined;
    const parts = url.pathname.split("/").filter(Boolean);
    const isYouTube = ["youtube.com", "www.youtube.com", "m.youtube.com", "youtube-nocookie.com", "www.youtube-nocookie.com"].includes(url.hostname);
    const id = url.hostname === "youtu.be" ? parts[0]
      : isYouTube ? url.searchParams.get("v") || (["embed", "shorts", "live"].includes(parts[0]) ? parts[1] : "") : "";
    if (id && /^[A-Za-z0-9_-]{11}$/.test(id)) {
      return { href: url.href, embed: "https://www.youtube-nocookie.com/embed/" + id };
    }
    const vimeo = ["vimeo.com", "www.vimeo.com", "player.vimeo.com"].includes(url.hostname) && parts[parts.length - 1];
    if (vimeo && /^\d+$/.test(vimeo)) return { href: url.href, embed: "https://player.vimeo.com/video/" + vimeo };
    return { href: url.href, direct: /\.(mp4|webm|ogg)$/i.test(url.pathname) };
  } catch {
    return undefined;
  }
}

function MediaPreview({ item, close }: { item: MediaItem; close: () => void }) {
  const title = mediaTitle(item);
  const source = item.type === "video" ? videoSource(item.videoUrl) : undefined;
  return <AdminDialog title={title} onClose={close} className="admin-media-preview">
    <div className="grid gap-3 p-4">
      <h2 className="pr-12 text-lg font-bold">{title}</h2>
      {source?.embed ? <iframe className="admin-media-player" src={source.embed} title={title} allowFullScreen
        allow="encrypted-media; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" /> :
        source?.direct ? <video className="admin-media-player" src={source.href} poster={item.imageUrl} controls playsInline preload="metadata" aria-label={title} /> :
        <img className="admin-image-lightbox" src={item.imageUrl} alt={title} />}
      {item.description && <p className="text-sm">{item.description}</p>}
      {source && <a className="admin-button admin-button-outline justify-self-start" href={source.href} target="_blank" rel="noopener noreferrer"><AdminText text={"Open video in a new tab"} /></a>}
      {item.type === "video" && !source && <p className="text-sm"><AdminText text={"A video link is unavailable."} /></p>}
    </div>
  </AdminDialog>;
}

export function AdminMedia() {
  const { t: translateLabel } = useAdminLanguage();
  const confirmAction = useAdminConfirm();
  const [mediaType, setMediaType] = useAdminFilterValue<TabType | "">("media-type", "", mediaTypes.map(choice => choice.value));
  const [items, setItems] = useState<MediaItem[]>([]);
  const [search, setSearch] = useAdminFilterValue<string>("media-search", "");
  const [fetching, setFetching] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [lightbox, setLightbox] = useState<MediaItem>();
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editorType, setEditorType] = useState<TabType>("photo");
  const [selectedId, setSelectedId] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [loading, setLoading] = useState(false);

  // Form Fields
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    videoUrl: "",
  });
  const original = isEditing ? items.find(item => item._id === selectedId) : undefined;
  const dirty = Boolean(selectedFile) || editorType !== (original?.type ?? (mediaType || "photo"))
    || formData.title !== (original?.title ?? "") || formData.description !== (original?.description ?? "")
    || formData.videoUrl !== (original?.videoUrl ?? "");

  const fetchMediaItems = async () => {
    setFetching(true);
    setLoadFailed(false);
    try {
      const res = await getMedia();
      if (!Array.isArray(res.data.data)) throw new Error("Invalid media response");
      setItems(res.data.data);
    } catch {
      setLoadFailed(true);
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => { void fetchMediaItems(); }, []);
  useEffect(() => () => { if (previewUrl.startsWith("blob:")) URL.revokeObjectURL(previewUrl); }, [previewUrl]);

  const handleDelete = (id: string) => {
    confirmAction({ name: items.find(record => record._id === id)?.title || "media item", action: async () => {
      await deleteMedia(id);
      toast.success("Record deleted.");
      await fetchMediaItems();
    }});
  };

  const handleEditClick = (item: MediaItem) => {
    setIsEditing(true);
    setEditorType(item.type);
    setSelectedId(item._id);
    setFormData({
      title: item.title || "",
      description: item.description || "",
      videoUrl: item.videoUrl || "",
    });
    setSelectedFile(null);
    setPreviewUrl(item.imageUrl);
    setShowModal(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSave = async () => {
    if (editorType === "video") {
      if (!formData.title || !formData.description || !formData.videoUrl) {
        toast.error("Please fill in Title, Description, and Video URL.");
        return;
      }
    }

    if (!isEditing && !selectedFile) {
      toast.error("Please select an image file to upload.");
      return;
    }

    setLoading(true);

    try {
      const uploadData = new FormData();
      uploadData.append("type", editorType);
      
      uploadData.append("title", formData.title.trim());
      if (editorType === "video") {
        uploadData.append("description", formData.description);
        uploadData.append("videoUrl", formData.videoUrl);
      }

      if (selectedFile) {
        uploadData.append("image", selectedFile);
      }

      if (isEditing) {
        await updateMedia(selectedId, uploadData);
      } else {
        await createMedia(uploadData);
      }
      toast.success(translateLabel(isEditing ? "Media item updated." : "Media item added."));

      setShowModal(false);
      setFormData({ title: "", description: "", videoUrl: "" });
      setSelectedFile(null);
      setPreviewUrl("");
      await fetchMediaItems();
    } catch (error: any) {
      console.error("Error saving media:", error);
      toast.error(error.response?.data?.message || "An error occurred while saving the media item.");
    } finally {
      setLoading(false);
    }
  };

  const section = sections.find(item => item.type === mediaType);
  const term = search.trim().toLowerCase();
  const visible = items.filter(item => (!mediaType || item.type === mediaType) &&
    mediaTitle(item).toLowerCase().includes(term));

  return (
    <div className="admin-page">
      <AdminPageHeader title={translateLabel("Media Management")} description={<p><AdminText text={"Manage gallery photos, videos, and Ombudsman banners."} /></p>} actions={
        <button type="button" className="admin-button admin-button-primary" onClick={() => {
          setIsEditing(false);
          setEditorType(mediaType || "photo");
          setSelectedId("");
          setSelectedFile(null);
          setPreviewUrl("");
          setFormData({ title: "", description: "", videoUrl: "" });
          setShowModal(true);
        }}><Plus size={17} aria-hidden="true" /> <AdminText text={"Add"} /> {section?.singular ?? "media"}</button>
      } />
      <div className="admin-surface admin-list-controls">
        <label className="admin-field admin-media-search"><AdminText text={"Search by title"} />
          <input type="search" className="admin-control" value={search} onChange={event => setSearch(event.target.value)} />
        </label>
        <AdminListFilter label="Media type" selected={mediaType} onChange={setMediaType} choices={mediaTypes} />
      </div>
      <AdminFilterChips filters={[
        { label: "Search by title", value: search, remove: () => setSearch("") },
        { label: "Media type", value: mediaType ? translateLabel(mediaTypes.find(choice => choice.value === mediaType)?.label ?? "") : "", remove: () => setMediaType("") },
      ]} clear={() => { setSearch(""); setMediaType(""); }} />
      {fetching ? <AdminLoading label="Loading media" /> : loadFailed ?
        <div className="admin-surface admin-dashboard-unavailable" role="alert">
          <span><AdminText text={"Media could not load."} /></span><button type="button" className="admin-button admin-button-outline" onClick={() => void fetchMediaItems()}><AdminText text={"Retry"} /></button>
        </div> : visible.length === 0 ? <div className="admin-surface">
          <AdminEmptyState><AdminText text={term ? "No items match your search." : "No items in this section yet."} /></AdminEmptyState>
        </div> : <div className="admin-media-grid" data-type={mediaType}>
          {visible.map(item => {
            const title = mediaTitle(item);
            return <article key={item._id} className="admin-surface admin-media-card">
              <img className="admin-media-thumb" src={item.imageUrl} alt="" loading="lazy" />
              <div className="admin-media-card-content">
                <h2 className="break-words text-sm font-semibold">{title}</h2>
                {item.type === "video" && item.description && <p className="line-clamp-2 text-sm text-[var(--admin-muted)]">{item.description}</p>}
                <div className="admin-record-actions">
                  <AdminRecordMenu name={title} onEdit={() => handleEditClick(item)} onDelete={() => handleDelete(item._id)} />
                  <button type="button" className="admin-icon-button admin-record-icon" aria-label={"Preview " + title}
                    title={translateLabel("Preview")} aria-haspopup="dialog" onClick={() => setLightbox(item)}><Eye size={19} aria-hidden="true" /></button>
                </div>
              </div>
            </article>;
          })}
        </div>}
      {lightbox && <MediaPreview item={lightbox} close={() => setLightbox(undefined)} />}
      {showModal && (
        <AdminDialog title={translateLabel("Media editor")} dirty={dirty} busy={loading} onClose={() => setShowModal(false)} closeButton={false} className="admin-editor-compact">
          {closeEditor => <div className="bg-white w-full max-w-lg rounded-2xl p-6 shadow-xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-slate-800">
                <AdminText text={isEditing ? "Edit Media" : "Add Media"} />
              </h2>

              <button
                aria-label={translateLabel("Close")} onClick={closeEditor}
                className="p-2 rounded-lg hover:bg-gray-100 transition"
                disabled={loading}
              >
                <X size={22} />
              </button>
            </div>

            <div className="space-y-4">
              {!isEditing && !mediaType && <label className="admin-field"><AdminText text={"Media type"} />
                <select className="admin-control" value={editorType} disabled={loading}
                  onChange={event => setEditorType(event.target.value as TabType)}>
                  {sections.map(({ type, label }) => <option key={type} value={type}><AdminText text={label} /></option>)}
                </select>
              </label>}
              {editorType !== "video" && <label className="admin-field"><AdminText text={"Title (optional)"} />
                <input className="admin-control" value={formData.title} onChange={event => setFormData({ ...formData, title: event.target.value })} disabled={loading} />
              </label>}
              {editorType === "video" && (
                <>
                  <div>
                    <label className="block text-sm font-semibold text-slate-600 mb-1">
                      <AdminFieldLabel><AdminText text={"Video Title"} /></AdminFieldLabel>
                    </label>
                    <input
                      aria-required="true"
                      type="text"
                      placeholder="e.g. Annual General Meeting"
                      value={formData.title}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          title: e.target.value,
                        })
                      }
                      className="w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      disabled={loading}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-600 mb-1">
                      <AdminFieldLabel><AdminText text={"Video Description"} /></AdminFieldLabel>
                    </label>
                    <textarea
                      aria-required="true"
                      placeholder={translateLabel("Describe the video...")}
                      value={formData.description}
                      rows={3}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          description: e.target.value,
                        })
                      }
                      className="w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                      disabled={loading}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-600 mb-1">
                      <AdminFieldLabel><AdminText text={"Video URL / Link"} /></AdminFieldLabel>
                    </label>
                    <input
                      aria-required="true"
                      type="text"
                      placeholder="e.g. https://www.youtube.com/watch?v=..."
                      value={formData.videoUrl}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          videoUrl: e.target.value,
                        })
                      }
                      className="w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      disabled={loading}
                    />
                  </div>
                </>
              )}

              {/* Image File Selector */}
              <div>
                <label className="block text-sm font-semibold text-slate-600 mb-1">
                  <AdminFieldLabel required={!isEditing}><AdminText text={editorType === "video" ? "Video Thumbnail" : "Upload Image"} /> (Cloudinary)</AdminFieldLabel>
                </label>
                <div className="mt-1 flex items-center gap-4">
                  <div className="w-24 h-16 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden">
                    {previewUrl ? (
                      <img
                        src={previewUrl}
                        alt={translateLabel("Preview")}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ImageIcon size={24} className="text-slate-400" />
                    )}
                  </div>
                  <label className="cursor-pointer bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium transition">
                    <AdminText text={"Select File"} />
                    <input
                      type="file" aria-required={!isEditing || undefined}
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                      disabled={loading}
                    />
                  </label>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              {dirty && <button
                onClick={closeEditor}
                className="px-5 py-2 border rounded-lg hover:bg-slate-50 transition"
                disabled={loading}
              >
                <AdminText text={"Cancel"} />
              </button>}

              <button
                onClick={handleSave}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
                disabled={loading}
              >
                {loading ? "Uploading..." : isEditing ? "Update" : "Save"}
              </button>
            </div>
          </div>}
        </AdminDialog>
      )}
    </div>
  );
}
