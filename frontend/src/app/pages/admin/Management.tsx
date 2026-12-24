import { useEffect, useState } from "react";
import {
  getMembers,
  createMember,
  updateMember,
  deleteMember,
} from "../../../services/managementService";
import {
  Users,
  Plus,
  Edit,
  Trash2,
  Briefcase,
  User,
  X,
  Image,
} from "lucide-react";

interface ManagementMember {
  _id: string;
  name: string;
  position: string;
  experience: string;
  img?: string;
  createdAt: string;
}

export function AdminManagement() {
  const [members, setMembers] = useState<ManagementMember[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedId, setSelectedId] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    position: "",
    experience: "",
  });

  const fetchMembers = async () => {
    try {
      const res = await getMembers();
      setMembers(res.data.data || []);
    } catch (error) {
      console.error("Error fetching management members:", error);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this management member?")) return;

    try {
      await deleteMember(id);
      fetchMembers();
    } catch (error) {
      console.error("Error deleting member:", error);
    }
  };

  const handleEditClick = (member: ManagementMember) => {
    setIsEditing(true);
    setSelectedId(member._id);
    setFormData({
      name: member.name,
      position: member.position,
      experience: member.experience,
    });
    setSelectedFile(null);
    setPreviewUrl(member.img || "");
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
    if (!formData.name || !formData.position || !formData.experience) {
      alert("Please fill in Name, Position, and Experience.");
      return;
    }

    setLoading(true);

    try {
      const uploadData = new FormData();
      uploadData.append("name", formData.name);
      uploadData.append("position", formData.position);
      uploadData.append("experience", formData.experience);
      if (selectedFile) {
        uploadData.append("image", selectedFile);
      }

      if (isEditing) {
        await updateMember(selectedId, uploadData);
      } else {
        await createMember(uploadData);
      }

      setShowModal(false);
      setFormData({ name: "", position: "", experience: "" });
      setSelectedFile(null);
      setPreviewUrl("");
      fetchMembers();
    } catch (error: any) {
      console.error("Error saving member:", error);
      alert(error.response?.data?.message || "An error occurred while saving the management member.");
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
            Management Team Management
          </h1>
          <p className="text-slate-500 mt-1">
            Manage members, positions, and photos on the leadership board
          </p>
        </div>

        <button
          onClick={() => {
            setIsEditing(false);
            setFormData({ name: "", position: "", experience: "" });
            setSelectedFile(null);
            setPreviewUrl("");
            setShowModal(true);
          }}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl transition"
        >
          <Plus size={18} />
          Add Team Member
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
        <div className="bg-white rounded-2xl shadow-sm border p-6">
          <p className="text-slate-500 text-sm">Total Members</p>
          <h2 className="text-3xl font-bold mt-2 text-blue-600">{members.length}</h2>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border p-6">
          <p className="text-slate-500 text-sm">Active Positions</p>
          <h2 className="text-3xl font-bold mt-2 text-slate-700">
            {members.length > 0 ? new Set(members.map(m => m.position)).size : 0} Unique Roles
          </h2>
        </div>
      </div>

      {/* Grid Display */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {members.length > 0 ? (
          members.map((member) => (
            <div
              key={member._id}
              className="bg-white rounded-2xl shadow-sm border overflow-hidden flex flex-col justify-between"
            >
              <div>
                {/* Header Profile Photo */}
                <div className="bg-brand-navy p-6 text-white text-center relative">
                  <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 overflow-hidden border-2 border-white/40">
                    {member.img ? (
                      <img
                        src={member.img}
                        alt={member.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User className="w-12 h-12 text-white/70" />
                    )}
                  </div>
                  <h3 className="text-lg font-bold truncate">{member.name}</h3>
                  <span className="text-xs text-blue-300 font-semibold uppercase tracking-wider block mt-1">
                    {member.position}
                  </span>
                </div>

                {/* Details */}
                <div className="p-6">
                  <div className="flex items-center gap-2 text-slate-600 mb-2">
                    <Briefcase size={18} className="text-slate-400" />
                    <span className="text-sm font-semibold">{member.experience}</span>
                  </div>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="bg-slate-50 px-6 py-4 border-t flex justify-end gap-2">
                <button
                  onClick={() => handleEditClick(member)}
                  className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition"
                  title="Edit Member"
                >
                  <Edit size={16} />
                </button>
                <button
                  onClick={() => handleDelete(member._id)}
                  className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition"
                  title="Delete Member"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full bg-white rounded-2xl shadow-sm border p-12 text-center text-slate-500">
            No management members found. Click "Add Team Member" to create one.
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-brand-navy/50 flex items-center justify-center z-50">
          <div className="bg-white w-full max-w-lg rounded-2xl p-6 shadow-xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-slate-800">
                {isEditing ? "Edit Team Member" : "Add Team Member"}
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
              <div>
                <label className="block text-sm font-semibold text-slate-600 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Mrs. Sunita Sharma"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      name: e.target.value,
                    })
                  }
                  className="w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-600 mb-1">
                  Position / Role
                </label>
                <input
                  type="text"
                  placeholder="e.g. Managing Director"
                  value={formData.position}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      position: e.target.value,
                    })
                  }
                  className="w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-600 mb-1">
                  Experience Detail
                </label>
                <input
                  type="text"
                  placeholder="e.g. 20+ years in cooperative banking"
                  value={formData.experience}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      experience: e.target.value,
                    })
                  }
                  className="w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={loading}
                />
              </div>

              {/* File Upload / Image Preview */}
              <div>
                <label className="block text-sm font-semibold text-slate-600 mb-1">
                  Profile Photo (Cloudinary Upload)
                </label>
                <div className="mt-1 flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden">
                    {previewUrl ? (
                      <img
                        src={previewUrl}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Image size={24} className="text-slate-400" />
                    )}
                  </div>
                  <label className="cursor-pointer bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium transition">
                    Choose Photo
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
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition flex items-center gap-2"
                disabled={loading}
              >
                {loading ? "Saving..." : isEditing ? "Update" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
