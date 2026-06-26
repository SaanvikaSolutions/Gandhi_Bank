import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Pencil, 
  Trash2, 
  X, 
  MapPin, 
  Building2, 
  Loader2 
} from 'lucide-react';
import { 
  getBranches, 
  createBranch, 
  updateBranch, 
  deleteBranch 
} from '../../../../services/branchService'; // Adjust path based on your folder
import toast from 'react-hot-toast';

interface Branch {
  _id?: string;
  name: string;
  address: string;
  phone: string;
  mail: string;
  workingDays: string;
  timings: string;
  city: string;
  ifsc: string;
  micr: string;
}

export function AdminBranches() {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const initialForm = {
    name: '',
    address: '',
    phone: '',
    mail: '',
    workingDays: 'Monday - Saturday',
    timings: '10:00 AM - 4:00 PM',
    city: '',
    ifsc: '',
    micr: ''
  };

  const [formData, setFormData] = useState<Branch>(initialForm);

  useEffect(() => {
    fetchBranches();
  }, []);

  const fetchBranches = async () => {
    try {
      const res = await getBranches();
      setBranches(res.data);
    } catch (error) {
      toast.error("Failed to load branches");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateBranch(editingId, formData);
        toast.success("Branch updated successfully");
      } else {
        await createBranch(formData);
        toast.success("Branch created successfully");
      }
      setIsModalOpen(false);
      setEditingId(null);
      setFormData(initialForm);
      fetchBranches();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Something went wrong");
    }
  };

  const handleEdit = (branch: Branch) => {
    setFormData(branch);
    setEditingId(branch._id || null);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this branch?")) {
      try {
        await deleteBranch(id);
        toast.success("Branch deleted");
        fetchBranches();
      } catch (error) {
        toast.error("Delete failed");
      }
    }
  };

  const filteredBranches = branches.filter(b => 
    b.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    b.city.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6">
      {/* Header Area */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Branch Management</h1>
          <p className="text-slate-500 text-sm">Manage Gandhi Bank branch locations and details</p>
        </div>
        <button 
          onClick={() => { setFormData(initialForm); setEditingId(null); setIsModalOpen(true); }}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-all shadow-lg shadow-blue-200"
        >
          <Plus size={20} />
          Add New Branch
        </button>
      </div>

      {/* Search & Filter */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Search by branch name or city..." 
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="px-6 py-4 text-sm font-semibold text-slate-600">Branch Details</th>
              <th className="px-6 py-4 text-sm font-semibold text-slate-600">City</th>
              <th className="px-6 py-4 text-sm font-semibold text-slate-600">IFSC / MICR</th>
              <th className="px-6 py-4 text-sm font-semibold text-slate-600">Contact</th>
              <th className="px-6 py-4 text-sm font-semibold text-slate-600 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {loading ? (
              <tr>
                <td colSpan={5} className="text-center py-20">
                  <Loader2 className="w-8 h-8 animate-spin mx-auto text-blue-600" />
                </td>
              </tr>
            ) : filteredBranches.map((branch) => (
              <tr key={branch._id} className="hover:bg-slate-50/50 transition-colors">
                <td className="px-6 py-4">
                  <div className="font-semibold text-slate-800">{branch.name}</div>
                  <div className="text-xs text-slate-500 max-w-xs truncate">{branch.address}</div>
                </td>
                <td className="px-6 py-4 text-sm text-slate-600">{branch.city}</td>
                <td className="px-6 py-4">
                  <div className="text-xs font-mono text-blue-600 font-bold">{branch.ifsc}</div>
                  <div className="text-xs text-slate-400">{branch.micr}</div>
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm text-slate-600">{branch.phone}</div>
                  <div className="text-xs text-slate-400">{branch.mail}</div>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-2">
                    <button onClick={() => handleEdit(branch)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg">
                      <Pencil size={18} />
                    </button>
                    <button onClick={() => handleDelete(branch._id!)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-xl font-bold text-slate-800">{editingId ? 'Edit Branch' : 'Add New Branch'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">Branch Name</label>
                <input required type="text" className="w-full p-2 border rounded-lg" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} placeholder="e.g. Head Office" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">Address</label>
                <textarea required rows={2} className="w-full p-2 border rounded-lg" value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} placeholder="Full address..." />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">City</label>
                <input required type="text" className="w-full p-2 border rounded-lg" value={formData.city} onChange={(e) => setFormData({...formData, city: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
                <input required type="text" className="w-full p-2 border rounded-lg" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                <input required type="email" className="w-full p-2 border rounded-lg" value={formData.mail} onChange={(e) => setFormData({...formData, mail: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Timings</label>
                <input required type="text" className="w-full p-2 border rounded-lg" value={formData.timings} onChange={(e) => setFormData({...formData, timings: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">IFSC Code</label>
                <input required type="text" className="w-full p-2 border rounded-lg" value={formData.ifsc} onChange={(e) => setFormData({...formData, ifsc: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">MICR Code</label>
                <input required type="text" className="w-full p-2 border rounded-lg" value={formData.micr} onChange={(e) => setFormData({...formData, micr: e.target.value})} />
              </div>

              <div className="md:col-span-2 flex justify-end gap-3 mt-4 pt-4 border-t">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Cancel</button>
                <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                  {editingId ? 'Update Branch' : 'Save Branch'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}