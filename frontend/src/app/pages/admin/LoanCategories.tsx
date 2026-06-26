import { useEffect, useState } from "react";
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../../../services/loanCategoryService";
import {
  Plus,
  Edit,
  Trash2,
  X,
  Layers,
  ArrowUpDown,
  Check,
  AlertTriangle,
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

interface LoanCategory {
  _id: string;
  name: string;
  slug: string;
  icon?: string;
  order: number;
  isActive: boolean;
  createdAt: string;
}

export function LoanCategories() {
  const [categories, setCategories] = useState<LoanCategory[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedId, setSelectedId] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    icon: "",
    order: 0,
    isActive: true,
  });

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await getCategories(true); // pass true to get all active/inactive
      setCategories(res.data.data || []);
    } catch (error: any) {
      console.error("Error fetching categories:", error);
      toast.error("Failed to load loan categories");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this loan category?")) return;

    try {
      await deleteCategory(id);
      toast.success("Category deleted successfully");
      fetchCategories();
    } catch (error: any) {
      console.error("Error deleting category:", error);
      toast.error(error.response?.data?.message || "Failed to delete category");
    }
  };

  const handleEditClick = (category: LoanCategory) => {
    setIsEditing(true);
    setSelectedId(category._id);
    setFormData({
      name: category.name,
      icon: category.icon || "",
      order: category.order,
      isActive: category.isActive,
    });
    setShowModal(true);
  };

  const handleToggleActive = async (category: LoanCategory) => {
    try {
      await updateCategory(category._id, {
        ...category,
        isActive: !category.isActive,
      });
      toast.success(`Category ${!category.isActive ? "enabled" : "disabled"} successfully`);
      fetchCategories();
    } catch (error: any) {
      console.error("Error toggling active state:", error);
      toast.error("Failed to update status");
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error("Category name is required");
      return;
    }

    setSubmitting(true);
    try {
      if (isEditing) {
        await updateCategory(selectedId, formData);
        toast.success("Category updated successfully");
      } else {
        await createCategory(formData);
        toast.success("Category added successfully");
      }
      setShowModal(false);
      setFormData({ name: "", icon: "", order: 0, isActive: true });
      fetchCategories();
    } catch (error: any) {
      console.error("Error saving category:", error);
      toast.error(error.response?.data?.message || "An error occurred while saving the category");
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
            <Layers className="text-blue-600" />
            Loan Categories
          </h1>
          <p className="text-slate-500 mt-1">
            Manage main categories, ordering, and icon styling for the public dynamic loans selector
          </p>
        </div>

        <button
          onClick={() => {
            setIsEditing(false);
            setFormData({ name: "", icon: "Briefcase", order: categories.length + 1, isActive: true });
            setShowModal(true);
          }}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl transition shadow-md shadow-blue-200 hover:shadow-lg"
        >
          <Plus size={18} />
          Add Category
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
        <div className="bg-white rounded-2xl shadow-sm border p-6 hover:shadow-md transition duration-300">
          <p className="text-slate-500 text-sm">Total Categories</p>
          <h2 className="text-3xl font-bold mt-2 text-blue-600">{categories.length}</h2>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border p-6 hover:shadow-md transition duration-300">
          <p className="text-slate-500 text-sm">Active Categories</p>
          <h2 className="text-3xl font-bold mt-2 text-green-600">
            {categories.filter((c) => c.isActive).length}
          </h2>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border p-6 hover:shadow-md transition duration-300">
          <p className="text-slate-500 text-sm">Disabled Categories</p>
          <h2 className="text-3xl font-bold mt-2 text-red-500">
            {categories.filter((c) => !c.isActive).length}
          </h2>
        </div>
      </div>

      {/* Categories Table List */}
      <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            Loading categories...
          </div>
        ) : categories.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-600 font-semibold text-sm">
                  <th className="p-4 pl-6">Display Name / Slug</th>
                  <th className="p-4">Icon Name</th>
                  <th className="p-4 text-center">Display Order</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 pr-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {categories.map((category) => (
                  <tr key={category._id} className="hover:bg-slate-50/50 transition">
                    <td className="p-4 pl-6">
                      <div className="font-semibold text-slate-800">{category.name}</div>
                      <div className="text-xs text-slate-400 font-mono mt-0.5">{category.slug}</div>
                    </td>
                    <td className="p-4">
                      <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded text-xs font-mono">
                        {category.icon || "None"}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <span className="font-medium text-slate-800 bg-slate-50 px-3 py-1 rounded-full border">
                        {category.order}
                      </span>
                    </td>
                    <td className="p-4">
                      <button
                        onClick={() => handleToggleActive(category)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition ${
                          category.isActive
                            ? "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100"
                            : "bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100"
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${category.isActive ? "bg-emerald-500" : "bg-rose-500"}`}></span>
                        {category.isActive ? "Active" : "Disabled"}
                      </button>
                    </td>
                    <td className="p-4 pr-6 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleEditClick(category)}
                          className="p-2 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                          title="Edit"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(category._id)}
                          className="p-2 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center text-slate-500">
            <Layers className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="font-semibold text-slate-700 mb-1">No Categories Found</h3>
            <p className="text-sm text-slate-400 mb-4">Add your first category to start managing loans dynamically.</p>
          </div>
        )}
      </div>

      {/* Modal dialog */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md border overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="px-6 py-4 bg-slate-50 border-b flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-lg">
                {isEditing ? "Edit Loan Category" : "Add Loan Category"}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Category Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Agricultural Loans"
                  className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Icon Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Landmark, Briefcase"
                    className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
                    value={formData.icon}
                    onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block">Lucide Icon name</span>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min={0}
                    className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
                    value={formData.order}
                    onChange={(e) => setFormData({ ...formData, order: Number(e.target.value) })}
                  />
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl flex items-center justify-between border">
                <div>
                  <div className="text-sm font-semibold text-slate-800">Status</div>
                  <div className="text-xs text-slate-500 mt-0.5">Enable or disable this category on public menus</div>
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

              <div className="pt-4 border-t flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition text-sm font-semibold"
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition text-sm font-semibold flex items-center gap-1.5 shadow-md shadow-blue-200"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Check size={16} />
                      <span>Save Category</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
