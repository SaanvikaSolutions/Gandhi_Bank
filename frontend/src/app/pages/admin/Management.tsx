import { AdminText, useAdminLanguage } from "../../components/admin/AdminLanguage";
import { AdminDialog, AdminEmptyState, AdminLoading, AdminPageHeader, AdminRecordMenu, useAdminConfirm, AdminTableScroll, AdminFieldLabel } from "../../components/admin/AdminPrimitives";
import { Link } from "react-router-dom";
import { useAdminRecords, AdminRowLabel } from "../../components/admin/AdminRecords";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import {
  getMembers,
  createMember,
  updateMember,
  deleteMember,
} from "../../../services/managementService";
import {
  Plus,
  User,
  X,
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
  const { t: translateLabel } = useAdminLanguage();
  const confirmAction = useAdminConfirm();
  const [members, setMembers] = useState<ManagementMember[]>([]);
  const [fetching, setFetching] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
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
  const original = isEditing ? members.find(item => item._id === selectedId) : undefined;
  const dirty = Boolean(selectedFile) || formData.name !== (original?.name ?? "")
    || formData.position !== (original?.position ?? "") || formData.experience !== (original?.experience ?? "");

  const fetchMembers = async () => {
    setFetching(true);
    setLoadFailed(false);
    try {
      const res = await getMembers();
      if (!Array.isArray(res.data.data)) throw new Error("Invalid management response");
      setMembers(res.data.data);
    } catch {
      setLoadFailed(true);
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  useEffect(() => () => { if (previewUrl.startsWith("blob:")) URL.revokeObjectURL(previewUrl); }, [previewUrl]);

  const handleDelete = (id: string) => {
    confirmAction({ name: members.find(record => record._id === id)?.name || "management member", action: async () => {
      await deleteMember(id);
      toast.success("Record deleted.");
      fetchMembers();
    }});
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
      toast.error("Please fill in Name, Position, and Experience.");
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
      toast.success(translateLabel(isEditing ? "Team member updated." : "Team member added."));

      setShowModal(false);
      setFormData({ name: "", position: "", experience: "" });
      setSelectedFile(null);
      setPreviewUrl("");
      fetchMembers();
    } catch (error: any) {
      console.error("Error saving member:", error);
      toast.error(error.response?.data?.message || "An error occurred while saving the management member.");
    } finally {
      setLoading(false);
    }
  };

  const columns = [{ label: "Name", read: (member: ManagementMember) => member.name }];
  const list = useAdminRecords(members, columns, {
    name: "management", searchLabel: "Search by name", export: false,
    filter: { label: "Role", read: (member: ManagementMember) => member.position },
  });

  return (
    <div className="admin-page">
      <AdminPageHeader title={translateLabel("Management Team")} description={<p><AdminText text={"Manage the names, roles, and portraits shown on the public leadership page."} /></p>} actions={<>
        <Link to="/management" className="admin-button admin-button-outline"><AdminText text={"View public leadership page"} /></Link>
        <button type="button" className="admin-button admin-button-primary" onClick={() => {
          setIsEditing(false);
          setSelectedId("");
          setSelectedFile(null);
          setPreviewUrl("");
          setFormData({ name: "", position: "", experience: "" });
          setShowModal(true);
        }}><Plus size={17} aria-hidden="true" /> <AdminText text={"Add team member"} /></button>
      </>} />
      <section className="admin-surface admin-directory" aria-label={translateLabel("Management team")}>
        {list.toolbar}
        {fetching ? <AdminLoading label="Loading team members" /> : loadFailed ?
          <div className="admin-dashboard-unavailable" role="alert"><span><AdminText text={"Team members could not load."} /></span>
            <button type="button" className="admin-button admin-button-outline" onClick={() => void fetchMembers()}><AdminText text={"Retry"} /></button>
          </div> : list.rows.length ? <AdminTableScroll label="Management team table"><table role="table" className="admin-scroll-table admin-data-table admin-management-table w-full">
            <thead role="rowgroup"><tr role="row">{list.header("Name", undefined, "Member")}<th scope="col"><AdminText text={"Role"} /></th><th scope="col"><AdminText text={"Experience"} /></th><th scope="col" className="admin-table-actions"><AdminText text={"Actions"} /></th></tr></thead>
            <tbody role="rowgroup">{list.rows.map((member, rowIndex) => <tr role="row" key={member._id}>
              <td role="cell"><AdminRowLabel number={list.start + rowIndex + 1}>
                <div className="flex items-center gap-3">
                  <MemberPortrait src={member.img} name={member.name} memberId={member._id} />
                  <div className="min-w-0"><strong>{member.name}</strong></div>
                </div>
              </AdminRowLabel></td>
              <td role="cell">{member.position}</td>
              <td role="cell">{member.experience}</td>
              <td role="cell" className="admin-table-actions">
                <div className="admin-management-actions">
                  <AdminRecordMenu name={member.name} onEdit={() => handleEditClick(member)} onDelete={() => handleDelete(member._id)} />
                </div>
              </td>
            </tr>)}</tbody>
          </table></AdminTableScroll> : <AdminEmptyState><AdminText text={members.length ? "No team members match your filters." : "No team members yet."} /></AdminEmptyState>}
        {list.pagination}
      </section>
      {/* Modal */}
      {showModal && (
        <AdminDialog title={translateLabel("Management editor")} dirty={dirty} busy={loading} onClose={() => setShowModal(false)} closeButton={false} className="admin-editor-compact">
          {closeEditor => <div className="bg-white w-full max-w-lg rounded-2xl p-6 shadow-xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-slate-800">
                <AdminText text={isEditing ? "Edit Team Member" : "Add Team Member"} />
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
              <div>
                <label className="block text-sm font-semibold text-slate-600 mb-1">
                  <AdminFieldLabel><AdminText text={"Full Name"} /></AdminFieldLabel>
                </label>
                <input
                  aria-required="true"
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
                  <AdminFieldLabel><AdminText text={"Position / Role"} /></AdminFieldLabel>
                </label>
                <input
                  aria-required="true"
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
                  <AdminFieldLabel><AdminText text={"Experience Detail"} /></AdminFieldLabel>
                </label>
                <input
                  aria-required="true"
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

              <div className="grid gap-2">
                <p className="text-sm font-semibold"><AdminText text={"Portrait crop preview"} /></p>
                <div className="flex flex-wrap items-center gap-4">
                  <MemberPortrait src={previewUrl} name={formData.name} memberId={selectedId} preview />
                  <label className="admin-field min-w-0">
                    <AdminText text={previewUrl ? "Replace portrait" : "Choose portrait"} />
                    <input className="admin-control" type="file" accept="image/*" onChange={handleFileChange} disabled={loading} />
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
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition flex items-center gap-2"
                disabled={loading}
              >
                {loading ? "Saving..." : isEditing ? "Update" : "Save"}
              </button>
            </div>
          </div>}
        </AdminDialog>
      )}
    </div>
  );
}

function MemberPortrait({ src, name, memberId, preview = false }: {
  src?: string; name: string; memberId?: string; preview?: boolean;
}) {
  const [failed, setFailed] = useState<string>();
  const words = name?.normalize().match(/\S+/g) ?? [];
  const names = words.length > 1 ? [...words.slice(0, 1), ...words.slice(-1)] : words;
  const initials = names.map(word => Array.from(word)[0] ?? "").join("").toUpperCase();
  const showPhoto = Boolean(src && src !== failed);
  const showInitials = !showPhoto && Boolean(initials);
  const hash = Array.from(memberId || words.join(" ").toLowerCase())
    .reduce((value, character) => Math.imul(value ^ (character.codePointAt(0) ?? 0), 16777619), 2166136261);
  const colorHash = Math.imul(hash ^ (hash >>> 16), 0x85ebca6b);
  const hue = ((colorHash ^ (colorHash >>> 16)) >>> 0) / 2 ** 32 * 360;

  return <span className="admin-member-portrait" data-preview={preview} data-initials={showInitials}
    style={showInitials ? { backgroundColor: `hsl(${hue}, 62%, 88%)`, color: `hsl(${hue}, 58%, 24%)` } : undefined}>
    {showPhoto ? <img src={src} alt={preview ? "Portrait crop" : ""} onError={() => setFailed(src)} />
      : showInitials ? <span aria-hidden="true">{initials}</span>
        : <User size={preview ? 32 : 22} aria-label={preview ? "No portrait available" : undefined} aria-hidden={!preview} />}
  </span>;
}
