import { useEffect, useState } from "react";
import {
  getMedia,
  createMedia,
  updateMedia,
  deleteMedia,
} from "../../../services/mediaService";
import {
  Image as ImageIcon,
  Video as VideoIcon,
  ShieldCheck,
  Plus,
  Edit,
  Trash2,
  X,
  Link as LinkIcon,
  Upload,
  BookOpen,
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

export function AdminMedia() {
  const [activeTab, setActiveTab] = useState<TabType>("photo");
  const [items, setItems] = useState<MediaItem[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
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

  const fetchMediaItems = async (type: TabType) => {
    try {
      const res = await getMedia(type);
      setItems(res.data.data || []);
    } catch (error) {
      console.error("Error fetching media items:", error);
    }
  };

  useEffect(() => {
    fetchMediaItems(activeTab);
  }, [activeTab]);

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this media item?")) return;

    try {
      await deleteMedia(id);
      fetchMediaItems(activeTab);
    } catch (error) {
      console.error("Error deleting media item:", error);
    }
  };

  const handleEditClick = (item: MediaItem) => {
    setIsEditing(true);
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
    if (activeTab === "video") {
      if (!formData.title || !formData.description || !formData.videoUrl) {
        alert("Please fill in Title, Description, and Video URL.");
        return;
      }
    }

    if (!isEditing && !selectedFile) {
      alert("Please select an image file to upload.");
      return;
    }

    setLoading(true);

    try {
      const uploadData = new FormData();
      uploadData.append("type", activeTab);
      
      if (activeTab === "video") {
        uploadData.append("title", formData.title);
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

      setShowModal(false);
      setFormData({ title: "", description: "", videoUrl: "" });
      setSelectedFile(null);
      setPreviewUrl("");
      fetchMediaItems(activeTab);
    } catch (error: any) {
      console.error("Error saving media:", error);
      alert(error.response?.data?.message || "An error occurred while saving the media item.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">
            Media Management
          </h1>
          <p className="text-slate-500 mt-1">
            Manage photo gallery, videos, and security awareness banners
          </p>
        </div>

        <button
          onClick={() => {
            setIsEditing(false);
            setFormData({ title: "", description: "", videoUrl: "" });
            setSelectedFile(null);
            setPreviewUrl("");
            setShowModal(true);
          }}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl transition shadow-sm"
        >
          <Plus size={18} />
          Add Item
        </button>
      </div>

      {/* Tab Selectors */}
      <div className="flex border-b border-slate-200 mb-8 overflow-x-auto gap-2">
        <button
          onClick={() => setActiveTab("photo")}
          className={`flex items-center gap-2 px-6 py-3 border-b-2 font-semibold text-sm transition whitespace-nowrap ${
            activeTab === "photo"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <ImageIcon size={18} />
          Photo Gallery
        </button>

        <button
          onClick={() => setActiveTab("video")}
          className={`flex items-center gap-2 px-6 py-3 border-b-2 font-semibold text-sm transition whitespace-nowrap ${
            activeTab === "video"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <VideoIcon size={18} />
          Video Gallery
        </button>

        <button
          onClick={() => setActiveTab("security")}
          className={`flex items-center gap-2 px-6 py-3 border-b-2 font-semibold text-sm transition whitespace-nowrap ${
            activeTab === "security"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <ShieldCheck size={18} />
          Ombudsman Banners
        </button>
      </div>

      {/* Stats */}
      <div className="bg-white rounded-2xl shadow-sm border p-6 mb-8 flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <span className="text-slate-500 text-sm">Total items in this section</span>
          <h2 className="text-3xl font-bold mt-1 text-slate-800">{items.length}</h2>
        </div>
        <div className="flex items-center gap-2 text-slate-500 text-sm self-end">
          <BookOpen size={16} />
          <span>Updates immediately reflect on the public page</span>
        </div>
      </div>

      {/* Grid List */}
      {activeTab === "video" ? (
        // Render Video Cards
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.length > 0 ? (
            items.map((item) => (
              <div
                key={item._id}
                className="bg-white rounded-2xl shadow-sm border overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-48 bg-slate-100 overflow-hidden">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3 bg-brand-navy/90 text-white rounded-full p-2">
                      <VideoIcon size={16} />
                    </div>
                  </div>

                  <div className="p-6">
                    <h3 className="text-lg font-bold text-slate-800 truncate mb-1">
                      {item.title}
                    </h3>
                    <p className="text-slate-500 text-sm line-clamp-2 mb-3">
                      {item.description}
                    </p>
                    <div className="flex items-center gap-2 text-blue-600 text-xs truncate">
                      <LinkIcon size={14} />
                      <a href={item.videoUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">
                        {item.videoUrl}
                      </a>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-50 px-6 py-4 border-t flex justify-end gap-2">
                  <button
                    onClick={() => handleEditClick(item)}
                    className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition"
                    title="Edit Video"
                  >
                    <Edit size={16} />
                  </button>
                  <button
                    onClick={() => handleDelete(item._id)}
                    className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition"
                    title="Delete Video"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full bg-white rounded-2xl shadow-sm border p-12 text-center text-slate-500">
              No videos found in this gallery. Click "Add Item" to add one.
            </div>
          )}
        </div>
      ) : (
        // Render Photo / Banner Grids
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {items.length > 0 ? (
            items.map((item) => (
              <div
                key={item._id}
                className="group relative bg-white rounded-2xl shadow-sm border overflow-hidden aspect-video"
              >
                <img
                  src={item.imageUrl}
                  alt="Gallery"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />

                {/* Overlaid delete controls */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
                  <button
                    onClick={() => handleDelete(item._id)}
                    className="p-3 bg-red-600 text-white rounded-full hover:bg-red-700 transition shadow-lg"
                    title="Delete Image"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full bg-white rounded-2xl shadow-sm border p-12 text-center text-slate-500">
              No photos found in this section. Click "Add Item" to upload one.
            </div>
          )}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-brand-navy/50 flex items-center justify-center z-50">
          <div className="bg-white w-full max-w-lg rounded-2xl p-6 shadow-xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-slate-800">
                {isEditing ? "Edit Media" : "Add Media"}
              </h2>

              <button
                onClick={() => setShowModal(false)}
                className="p-2 rounded-lg hover:bg-gray-100 transition"
                disabled={loading}
              >
                <X size={22} />
              </button>
            </div>

            <div className="space-y-4">
              {activeTab === "video" && (
                <>
                  <div>
                    <label className="block text-sm font-semibold text-slate-600 mb-1">
                      Video Title
                    </label>
                    <input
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
                      Video Description
                    </label>
                    <textarea
                      placeholder="Describe the video..."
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
                      Video URL / Link
                    </label>
                    <input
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
                  {activeTab === "video" ? "Video Thumbnail" : "Upload Image"} (Cloudinary)
                </label>
                <div className="mt-1 flex items-center gap-4">
                  <div className="w-24 h-16 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden">
                    {previewUrl ? (
                      <img
                        src={previewUrl}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ImageIcon size={24} className="text-slate-400" />
                    )}
                  </div>
                  <label className="cursor-pointer bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium transition">
                    Select File
                    <input
                      type="file"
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
              <button
                onClick={() => setShowModal(false)}
                className="px-5 py-2 border rounded-lg hover:bg-slate-50 transition"
                disabled={loading}
              >
                Cancel
              </button>

              <button
                onClick={handleSave}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
                disabled={loading}
              >
                {loading ? "Uploading..." : isEditing ? "Update" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
