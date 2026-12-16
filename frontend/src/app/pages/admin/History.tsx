import { AdminText, useAdminLanguage } from "../../components/admin/AdminLanguage";
import { AdminDialog, AdminEmptyState, AdminLoading, AdminPageHeader, AdminRecordMenu, useAdminConfirm, AdminFieldLabel } from "../../components/admin/AdminPrimitives";
import { useAdminRecords } from "../../components/admin/AdminRecords";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import {
  getHistories,
  createHistory,
  updateHistory,
  deleteHistory,
} from "../../../services/historyService";
import {
  Plus,
  X,
} from "lucide-react";

interface HistoryMilestone {
  _id: string;
  year: string;
  event: string;
  createdAt: string;
}

export function AdminHistory() {
  const { t: translateLabel } = useAdminLanguage();
  const confirmAction = useAdminConfirm();
  const [milestones, setMilestones] = useState<HistoryMilestone[]>([]);
  const [fetching, setFetching] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedId, setSelectedId] = useState("");
  const [formData, setFormData] = useState({
    year: "",
    event: "",
  });
  const original = isEditing ? milestones.find(item => item._id === selectedId) : undefined;
  const dirty = formData.year !== (original?.year ?? "") || formData.event !== (original?.event ?? "");

  const fetchMilestones = async () => {
    setFetching(true);
    setLoadFailed(false);
    try {
      const res = await getHistories();
      const data = res.data.data;
      if (!Array.isArray(data)) throw new Error("Invalid timeline response");
      // Sort chronologically by year (ascending)
      data.sort((a: HistoryMilestone, b: HistoryMilestone) => {
        const yearA = parseInt(a.year) || 0;
        const yearB = parseInt(b.year) || 0;
        return yearA - yearB;
      });
      setMilestones(data);
    } catch {
      setLoadFailed(true);
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    fetchMilestones();
  }, []);

  const handleDelete = (id: string) => {
    confirmAction({ name: String(milestones.find(record => record._id === id)?.year ?? "milestone"), action: async () => {
      await deleteHistory(id);
      toast.success("Record deleted.");
      fetchMilestones();
    }});
  };

  const handleEditClick = (milestone: HistoryMilestone) => {
    setIsEditing(true);
    setSelectedId(milestone._id);
    setFormData({
      year: milestone.year,
      event: milestone.event,
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (saving) return;
    if (!formData.year.trim() || !formData.event.trim()) {
      toast.error("Please fill in both the Year and Event paragraph.");
      return;
    }

    setSaving(true);
    try {
      if (isEditing) {
        await updateHistory(selectedId, formData);
      } else {
        await createHistory(formData);
      }
      toast.success(translateLabel(isEditing ? "Milestone updated." : "Milestone added."));
      setShowModal(false);
      setFormData({ year: "", event: "" });
      fetchMilestones();
    } catch {
      toast.error("Could not save the milestone.");
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    { label: "Year", read: (item: (typeof milestones)[number]) => item.year },
    { label: "Milestone", read: (item: (typeof milestones)[number]) => item.event },
  ];
  const list = useAdminRecords(milestones, columns, {
    name: "history", searchLabel: "Search by year or milestone",
    sortChoices: [{ label: "Oldest first", value: "" }, { label: "Newest first", value: "Year:desc" }],
  });

  return (
    <div className="admin-page">
      <AdminPageHeader title={translateLabel("History and Timeline")} description={<p><AdminText text={"Manage the milestones on the bank's public timeline."} /></p>} actions={<>
        <Link to="/history" className="admin-button admin-button-outline"><AdminText text={"View public timeline"} /></Link>
        <button type="button" className="admin-button admin-button-primary" onClick={() => {
          setIsEditing(false);
          setFormData({ year: "", event: "" });
          setShowModal(true);
        }}><Plus size={17} aria-hidden="true" /> <AdminText text={"Add milestone"} /></button>
      </>} />
      <section className="admin-surface admin-directory" aria-label={translateLabel("Milestones")}>
        {list.toolbar}
        {fetching ? <AdminLoading label="Loading milestones" /> : loadFailed ?
          <div className="admin-dashboard-unavailable" role="alert"><span><AdminText text={"Milestones could not load."} /></span>
            <button type="button" className="admin-button admin-button-outline" onClick={() => void fetchMilestones()}><AdminText text={"Retry"} /></button>
          </div> : list.rows.length ? <ol className="admin-history-list">
            {list.rows.map(milestone => <li className="admin-history-entry" key={milestone._id}>
              <strong className="admin-history-year">{milestone.year}</strong>
              <div className="admin-history-event">
                {milestone.event.length > 180 ? <details className="admin-history-details">
                  <summary>
                    <span className="admin-history-teaser">{milestone.event.slice(0, 180).trimEnd()}&hellip;</span>
                    <span className="admin-history-more"><AdminText text={"Read more"} /></span><span className="admin-history-less"><AdminText text={"Read less"} /></span>
                  </summary>
                  <p>{milestone.event}</p>
                </details> : <p>{milestone.event}</p>}
              </div>
              <AdminRecordMenu name={"milestone " + milestone.year} onEdit={() => handleEditClick(milestone)} onDelete={() => handleDelete(milestone._id)} />
            </li>)}
          </ol> : <AdminEmptyState><AdminText text={milestones.length ? "No milestones match your search." : "No milestones yet."} /></AdminEmptyState>}
        {list.pagination}
      </section>
      {/* Modal */}
      {showModal && (
        <AdminDialog title={translateLabel("Milestone editor")} dirty={dirty} busy={saving} onClose={() => setShowModal(false)} closeButton={false} className="admin-editor-compact">
          {closeEditor => <div className="bg-white w-full max-w-lg rounded-2xl p-6 shadow-xl mx-4">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-slate-800">
                <AdminText text={isEditing ? "Edit Milestone" : "Add Milestone"} />
              </h2>

              <button
                aria-label={translateLabel("Close")} onClick={closeEditor}
                className="p-2 rounded-lg hover:bg-gray-100 transition"
              >
                <X size={22} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-600 mb-1">
                  <AdminFieldLabel><AdminText text={"Year"} /></AdminFieldLabel>
                </label>
                <input
                  type="text"
                  aria-required="true"
                  placeholder="e.g. 1928"
                  value={formData.year}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      year: e.target.value,
                    })
                  }
                  className="w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-600 mb-1">
                  <AdminFieldLabel><AdminText text={"Milestone Details (Paragraph)"} /></AdminFieldLabel>
                </label>
                <textarea
                  aria-required="true"
                  placeholder="Enter the historical events, milestones, or achievements for this year..."
                  value={formData.event}
                  rows={5}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      event: e.target.value,
                    })
                  }
                  className="w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              {dirty && <button disabled={saving}
                onClick={closeEditor}
                className="px-5 py-2 border rounded-lg hover:bg-slate-50 transition"
              >
                <AdminText text={"Cancel"} />
              </button>}

              <button
                onClick={handleSave}
                disabled={saving}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
              >
                {isEditing ? "Update" : "Save"}
              </button>
            </div>
          </div>}
        </AdminDialog>
      )}
    </div>
  );
}
