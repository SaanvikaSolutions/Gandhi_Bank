import { useEffect, useState } from "react";
import {
  getHistories,
  createHistory,
  updateHistory,
  deleteHistory,
} from "../../../services/historyService";
import {
  Clock,
  Plus,
  Edit,
  Trash2,
  Calendar,
  X,
} from "lucide-react";

interface HistoryMilestone {
  _id: string;
  year: string;
  event: string;
  createdAt: string;
}

export function AdminHistory() {
  const [milestones, setMilestones] = useState<HistoryMilestone[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedId, setSelectedId] = useState("");
  const [formData, setFormData] = useState({
    year: "",
    event: "",
  });

  const fetchMilestones = async () => {
    try {
      const res = await getHistories();
      const data = res.data.data || [];
      // Sort chronologically by year (ascending)
      data.sort((a: HistoryMilestone, b: HistoryMilestone) => {
        const yearA = parseInt(a.year) || 0;
        const yearB = parseInt(b.year) || 0;
        return yearA - yearB;
      });
      setMilestones(data);
    } catch (error) {
      console.error("Error fetching milestones:", error);
    }
  };

  useEffect(() => {
    fetchMilestones();
  }, []);

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this milestone?")) return;

    try {
      await deleteHistory(id);
      fetchMilestones();
    } catch (error) {
      console.error("Error deleting milestone:", error);
    }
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
    if (!formData.year || !formData.event) {
      alert("Please fill in both the Year and Event paragraph.");
      return;
    }

    try {
      if (isEditing) {
        await updateHistory(selectedId, formData);
      } else {
        await createHistory(formData);
      }
      setShowModal(false);
      setFormData({ year: "", event: "" });
      fetchMilestones();
    } catch (error) {
      console.error("Error saving milestone:", error);
    }
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">
            History & Timeline Management
          </h1>
          <p className="text-slate-500 mt-1">
            Manage the historical milestones of Gandhi Urban Bank
          </p>
        </div>

        <button
          onClick={() => {
            setIsEditing(false);
            setFormData({ year: "", event: "" });
            setShowModal(true);
          }}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl transition"
        >
          <Plus size={18} />
          Add Milestone
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
        <div className="bg-white rounded-2xl shadow-sm border p-6">
          <p className="text-slate-500 text-sm">Total Milestones</p>
          <h2 className="text-3xl font-bold mt-2 text-blue-600">{milestones.length}</h2>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border p-6">
          <p className="text-slate-500 text-sm">Timeline Range</p>
          <h2 className="text-3xl font-bold mt-2 text-slate-700">
            {milestones.length > 0
              ? `${milestones[0].year} - ${milestones[milestones.length - 1].year}`
              : "No data"}
          </h2>
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
        <div className="p-5 border-b flex items-center gap-2">
          <Clock className="text-blue-600" size={22} />
          <h2 className="font-semibold text-lg">Timeline Milestones</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="text-left px-6 py-4 text-sm font-semibold text-slate-700 w-32">
                  Year
                </th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-slate-700">
                  Event / Milestone Detail
                </th>
                <th className="text-center px-6 py-4 text-sm font-semibold text-slate-700 w-32">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>
              {milestones.length > 0 ? (
                milestones.map((milestone) => (
                  <tr
                    key={milestone._id}
                    className="border-t hover:bg-slate-50 transition"
                  >
                    <td className="px-6 py-4 font-bold text-blue-600">
                      <div className="flex items-center gap-2">
                        <Calendar size={16} className="text-slate-400" />
                        {milestone.year}
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <p className="text-slate-700 whitespace-pre-line">
                        {milestone.event}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => handleEditClick(milestone)}
                          className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition"
                          title="Edit"
                        >
                          <Edit size={18} />
                        </button>

                        <button
                          onClick={() => handleDelete(milestone._id)}
                          className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition"
                          title="Delete"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={3} className="text-center py-16 text-slate-500">
                    No history milestones found. Click "Add Milestone" to create one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-brand-navy/50 flex items-center justify-center z-50">
          <div className="bg-white w-full max-w-lg rounded-2xl p-6 shadow-xl mx-4">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-slate-800">
                {isEditing ? "Edit Milestone" : "Add Milestone"}
              </h2>

              <button
                onClick={() => setShowModal(false)}
                className="p-2 rounded-lg hover:bg-gray-100 transition"
              >
                <X size={22} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-600 mb-1">
                  Year
                </label>
                <input
                  type="text"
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
                  Milestone Details (Paragraph)
                </label>
                <textarea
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
              <button
                onClick={() => setShowModal(false)}
                className="px-5 py-2 border rounded-lg hover:bg-slate-50 transition"
              >
                Cancel
              </button>

              <button
                onClick={handleSave}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
              >
                {isEditing ? "Update" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
