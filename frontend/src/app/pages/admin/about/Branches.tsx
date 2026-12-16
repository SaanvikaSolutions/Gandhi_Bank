import { AdminText, useAdminLanguage } from "../../../components/admin/AdminLanguage";
import { AdminDialog, AdminEmptyState, AdminLoading, AdminPageHeader, AdminRecordMenu, useAdminConfirm, AdminTableScroll, AdminFieldLabel } from "../../../components/admin/AdminPrimitives";
import { useAdminRecords, AdminRowLabel } from "../../../components/admin/AdminRecords";
import React, { useState, useEffect } from 'react';
import { Copy, Plus, X } from "lucide-react";
import { 
  getBranches, 
  createBranch, 
  updateBranch, 
  deleteBranch 
} from '../../../../services/branchService'; // Adjust path based on your folder
import { toast } from "sonner";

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
  const { t: translateLabel } = useAdminLanguage();
  const confirmAction = useAdminConfirm();
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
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
  const original = branches.find(branch => branch._id === editingId) ?? initialForm;
  const dirty = (Object.keys(initialForm) as (keyof typeof initialForm)[])
    .some(key => (formData[key] ?? "") !== (original[key] ?? ""));

  useEffect(() => {
    fetchBranches();
  }, []);

  const fetchBranches = async () => {
    setLoading(true);
    setLoadFailed(false);
    try {
      const res = await getBranches();
      if (!Array.isArray(res.data)) throw new Error("Invalid branch response");
      setBranches(res.data);
    } catch {
      setLoadFailed(true);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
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
      toast.error(error.response?.data?.message || "Could not save the branch.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (branch: Branch) => {
    setFormData(branch);
    setEditingId(branch._id || null);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    confirmAction({ name: branches.find(record => record._id === id)?.name || "branch", action: async () => {
      await deleteBranch(id);
      toast.success("Branch deleted");
      fetchBranches();
    }});
  };

  const columns = [
    { label: "Name", read: (item: Branch) => item.name },
    { label: "City", read: (item: Branch) => item.city },
    { label: "IFSC", read: (item: Branch) => item.ifsc },
    { label: "MICR", read: (item: Branch) => item.micr },
    { label: "Contact", read: (item: Branch) => item.phone },
    { label: "Email", read: (item: Branch) => item.mail },
    { label: "Address", read: (item: Branch) => item.address },
    { label: "Working days", read: (item: Branch) => item.workingDays },
    { label: "Timings", read: (item: Branch) => item.timings },
  ];
  const list = useAdminRecords(branches, columns, { name: "branches", filter: columns[1], searchLabel: "Search branches" });

  return (
    <div className="admin-page">
      <AdminPageHeader title={translateLabel("Branch Management")} description={<p><AdminText text={"Manage branch locations, banking codes, and contact details."} /></p>} actions={
        <button type="button" className="admin-button admin-button-primary" onClick={() => { setFormData(initialForm); setEditingId(null); setIsModalOpen(true); }}>
          <Plus size={17} aria-hidden="true" /> <AdminText text={"Add branch"} />
        </button>
      } />
      <section className="admin-surface admin-directory" aria-label={translateLabel("Branch records")}>
        {list.toolbar}
        {loading ? <AdminLoading label="Loading branches" /> : loadFailed ?
          <div className="admin-dashboard-unavailable" role="alert"><span><AdminText text={"Branches could not load."} /></span>
            <button type="button" className="admin-button admin-button-outline" onClick={() => void fetchBranches()}><AdminText text={"Retry"} /></button>
          </div> : list.rows.length ? <AdminTableScroll label="Branch table">
            <table className="admin-data-table admin-branch-table w-full">
              <thead>
                <tr>
                  {list.header("Name", undefined, "Branch name")}
                  {list.header("City")}
                  {list.header("IFSC", undefined, "IFSC code")}
                  {list.header("MICR", undefined, "MICR code")}
                  {list.header("Contact", undefined, "Contact number")}
                  {list.header("Email")}
                  {list.header("Address")}
                  {list.header("Working days")}
                  {list.header("Timings")}
                  <th scope="col" className="admin-table-actions"><AdminText text={"Actions"} /></th>
                </tr>
              </thead>
              <tbody>{list.rows.map((branch, rowIndex) => <tr key={branch._id ?? branch.ifsc}>
                <th scope="row"><AdminRowLabel number={list.start + rowIndex + 1}>{branch.name}</AdminRowLabel></th>
                <td>{branch.city || "—"}</td>
                <td><BranchCode label="IFSC" value={branch.ifsc} /></td>
                <td><BranchCode label="MICR" value={branch.micr} /></td>
                <td className="admin-branch-phone">{branch.phone
                  ? <a className="admin-directory-link" href={"tel:" + branch.phone}>{branch.phone}</a> : "—"}</td>
                <td className="admin-branch-email">{branch.mail
                  ? <a className="admin-directory-link" href={"mailto:" + branch.mail}>{branch.mail}</a> : "—"}</td>
                <td className="admin-branch-address">{branch.address || "—"}</td>
                <td>{branch.workingDays || "—"}</td>
                <td>{branch.timings || "—"}</td>
                <td className="admin-table-actions">{branch._id && <AdminRecordMenu name={branch.name} onEdit={() => handleEdit(branch)} onDelete={() => handleDelete(branch._id!)} />}</td>
              </tr>)}</tbody>
            </table>
          </AdminTableScroll> : <AdminEmptyState><AdminText text={branches.length ? "No branches match your filters." : "No branches yet."} /></AdminEmptyState>}
        {list.pagination}
      </section>
      {/* Add/Edit Modal */}
      {isModalOpen && (
        <AdminDialog title={translateLabel("Branch editor")} dirty={dirty} busy={submitting} onClose={() => setIsModalOpen(false)} closeButton={false} className="admin-editor-compact">
          {closeEditor => <div className="admin-surface max-h-[calc(100dvh-2rem)] w-full max-w-2xl overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-xl font-bold text-slate-800"><AdminText text={editingId ? 'Edit Branch' : 'Add New Branch'} /></h2>
              <button aria-label={translateLabel("Close")} onClick={closeEditor} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1"><AdminFieldLabel><AdminText text={"Branch Name"} /></AdminFieldLabel></label>
                <input required type="text" className="w-full p-2 border rounded-lg" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} placeholder="e.g. Head Office" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1"><AdminFieldLabel><AdminText text={"Address"} /></AdminFieldLabel></label>
                <textarea required rows={2} className="w-full p-2 border rounded-lg" value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} placeholder={translateLabel("Full address...")} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1"><AdminFieldLabel><AdminText text={"City"} /></AdminFieldLabel></label>
                <input required type="text" className="w-full p-2 border rounded-lg" value={formData.city} onChange={(e) => setFormData({...formData, city: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1"><AdminFieldLabel><AdminText text={"Phone Number"} /></AdminFieldLabel></label>
                <input required type="text" className="w-full p-2 border rounded-lg" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1"><AdminFieldLabel><AdminText text={"Email Address"} /></AdminFieldLabel></label>
                <input required type="email" className="w-full p-2 border rounded-lg" value={formData.mail} onChange={(e) => setFormData({...formData, mail: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="branch-working-days"><AdminText text={"Working days"} /></label>
                <input id="branch-working-days" type="text" className="w-full p-2 border rounded-lg" value={formData.workingDays ?? ""}
                  onChange={event => setFormData({ ...formData, workingDays: event.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1"><AdminFieldLabel><AdminText text={"Timings"} /></AdminFieldLabel></label>
                <input required type="text" className="w-full p-2 border rounded-lg" value={formData.timings} onChange={(e) => setFormData({...formData, timings: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1"><AdminFieldLabel><AdminText text={"IFSC Code"} /></AdminFieldLabel></label>
                <input required type="text" className="w-full p-2 border rounded-lg" value={formData.ifsc} onChange={(e) => setFormData({...formData, ifsc: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1"><AdminFieldLabel><AdminText text={"MICR Code"} /></AdminFieldLabel></label>
                <input required type="text" className="w-full p-2 border rounded-lg" value={formData.micr} onChange={(e) => setFormData({...formData, micr: e.target.value})} />
              </div>

              <div className="md:col-span-2 flex justify-end gap-3 mt-4 pt-4 border-t">
                {dirty && <button disabled={submitting} type="button" onClick={closeEditor} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg"><AdminText text={"Cancel"} /></button>}
                <button type="submit" disabled={submitting} className="admin-button admin-button-primary">
                  <AdminText text={editingId ? 'Update Branch' : 'Save Branch'} />
                </button>
              </div>
            </form>
          </div>}
        </AdminDialog>
      )}
    </div>
  );
}

function BranchCode({ label, value }: { label: string; value?: string }) {
  async function copy() {
    try {
      if (!value) return;
      await navigator.clipboard.writeText(value);
      toast.success(label + " copied.");
    } catch {
      toast.error("Could not copy " + label + ".");
    }
  }
  return <span className="admin-branch-code">
    <code>{value || "—"}</code>
    {value && <button type="button" className="admin-icon-button" aria-label={"Copy " + label + " " + value} title={"Copy " + label}
      onClick={() => void copy()}><Copy size={15} aria-hidden="true" /></button>}
  </span>;
}
