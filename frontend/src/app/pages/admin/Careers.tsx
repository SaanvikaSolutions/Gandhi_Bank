import { useEffect, useState } from "react";
import {
  getCareers,
  createCareer,
  updateCareer,
  deleteCareer,
} from "../../../services/careerService";
import {
  Briefcase,
  Plus,
  Edit,
  Trash2,
  MapPin,
  Clock,
  X,
} from "lucide-react";

interface Career {
  _id: string;
  position: string;
  location: string;
  experience: string;
  status: "Active" | "Inactive";
}

export function AdminCareers() {
  const [careers, setCareers] = useState<Career[]>([]);


  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedCareerId, setSelectedCareerId] = useState("");

  const [formData, setFormData] = useState({
    position: "",
    location: "",
    experience: "",
    status: "Active",
  });

  const fetchCareers = async () => {
    try {
      const res = await getCareers();

      setCareers(res.data.data || []);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchCareers();
  }, []);

  const handleDeleteCareer = async (id: string) => {
    if (!window.confirm("Delete this career?")) return;

    try {
      await deleteCareer(id);
      fetchCareers();
    } catch (error) {
      console.error(error);
    }
  };

  const activeCount = careers.filter(
    (item) => item.status === "Active"
  ).length;

  const inactiveCount = careers.filter(
    (item) => item.status === "Inactive"
  ).length;

  const handleEdit = (career: Career) => {
    setIsEditing(true);
    setSelectedCareerId(career._id);

    setFormData({
      position: career.position,
      location: career.location,
      experience: career.experience,
      status: career.status,
    });

    setShowModal(true);
  };

  const handleCreateCareer = async () => {
    try {
      await createCareer(formData);

      setShowModal(false);

      setFormData({
        position: "",
        location: "",
        experience: "",
        status: "Active",
      });

      fetchCareers();
    } catch (error) {
      console.error(error);
    }
  };

  const handleUpdateCareer = async () => {
    try {
      await updateCareer(
        selectedCareerId,
        formData
      );

      setShowModal(false);
      setIsEditing(false);

      fetchCareers();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">
            Career Management
          </h1>

          <p className="text-slate-500 mt-1">
            Manage all bank career openings
          </p>
        </div>

        <button
          onClick={() => {
            setIsEditing(false);

            setFormData({
              position: "",
              location: "",
              experience: "",
              status: "Active",
            });

            setShowModal(true);
          }}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl"
        >
          <Plus size={18} />
          Add Career
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
        <div className="bg-white rounded-2xl shadow-sm border p-6">
          <p className="text-slate-500 text-sm">
            Total Careers
          </p>

          <h2 className="text-3xl font-bold mt-2">
            {careers.length}
          </h2>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border p-6">
          <p className="text-slate-500 text-sm">
            Active Careers
          </p>

          <h2 className="text-3xl font-bold text-green-600 mt-2">
            {activeCount}
          </h2>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border p-6">
          <p className="text-slate-500 text-sm">
            Inactive Careers
          </p>

          <h2 className="text-3xl font-bold text-red-600 mt-2">
            {inactiveCount}
          </h2>
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
        <div className="p-5 border-b flex items-center gap-2">
          <Briefcase
            className="text-blue-600"
            size={22}
          />
          <h2 className="font-semibold text-lg">
            Career Openings
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="text-left px-6 py-4 text-sm font-semibold text-slate-700">
                  Position
                </th>

                <th className="text-left px-6 py-4 text-sm font-semibold text-slate-700">
                  Location
                </th>

                <th className="text-left px-6 py-4 text-sm font-semibold text-slate-700">
                  Experience
                </th>

                <th className="text-left px-6 py-4 text-sm font-semibold text-slate-700">
                  Status
                </th>

                <th className="text-center px-6 py-4 text-sm font-semibold text-slate-700">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>
              {careers.length > 0 ? (
                careers.map((career) => (
                  <tr
                    key={career._id}
                    className="border-t hover:bg-slate-50 transition"
                  >
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-800">
                        {career.position}
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-slate-600">
                        <MapPin size={16} />
                        {career.location}
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-slate-600">
                        <Clock size={16} />
                        {career.experience}
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${career.status === "Active"
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                          }`}
                      >
                        {career.status}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => handleEdit(career)}
                          className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100"
                        >
                          <Edit size={18} />
                        </button>

                        <button
                          onClick={() => handleDeleteCareer(career._id)}
                          className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={5}
                    className="text-center py-16 text-slate-500"
                  >
                    No careers available
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      {showModal && (
        <div className="fixed inset-0 bg-brand-navy/50 flex items-center justify-center z-50">
          <div className="bg-white w-full max-w-lg rounded-2xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">
                {isEditing ? "Edit Career" : "Add Career"}
              </h2>

              <button
                onClick={() => setShowModal(false)}
                className="p-2 rounded-lg hover:bg-gray-100 transition"
              >
                <X size={22} />
              </button>
            </div>
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Position"
                value={formData.position}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    position: e.target.value,
                  })
                }
                className="w-full border rounded-lg px-4 py-3"
              />

              <input
                type="text"
                placeholder="Location"
                value={formData.location}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    location: e.target.value,
                  })
                }
                className="w-full border rounded-lg px-4 py-3"
              />

              <input
                type="text"
                placeholder="Experience"
                value={formData.experience}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    experience: e.target.value,
                  })
                }
                className="w-full border rounded-lg px-4 py-3"
              />

              <select
                value={formData.status}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    status: e.target.value,
                  })
                }
                className="w-full border rounded-lg px-4 py-3"
              >
                <option value="Active">
                  Active
                </option>
                <option value="Inactive">
                  Inactive
                </option>
              </select>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setShowModal(false)}
                className="px-5 py-2 border rounded-lg"
              >
                Cancel
              </button>

              <button
                onClick={() =>
                  isEditing
                    ? handleUpdateCareer()
                    : handleCreateCareer()
                }
                className="px-5 py-2 bg-blue-600 text-white rounded-lg"
              >
                {isEditing
                  ? "Update Career"
                  : "Save Career"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}