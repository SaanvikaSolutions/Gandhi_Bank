import { useAdminFilterParams } from "../../components/admin/AdminFilterState";
import * as Dropdown from "@radix-ui/react-dropdown-menu";
import { Edit, MoreHorizontal, Plus, Trash2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { AdminDialog, AdminEmptyState, AdminLoading, AdminPageHeader, useAdminConfirm } from "../../components/admin/AdminPrimitives";
import { AdminStatusFilters, useAdminRecords } from "../../components/admin/AdminRecords";
import { getCareerApplicationCounts } from "../../../services/applicationService";
import { createCareer, deleteCareer, getCareers, updateCareer } from "../../../services/careerService";

type CareerStatus = "Active" | "Inactive";
type PostingFields = { position: string; location: string; experience: string; status: CareerStatus };
type Career = PostingFields & { _id: string };
const emptyPosting: PostingFields = { position: "", location: "", experience: "", status: "Active" };

const columns = [
  { label: "Position", read: (item: Career) => item.position },
  { label: "Location", read: (item: Career) => item.location },
  { label: "Experience", read: (item: Career) => item.experience },
  { label: "Status", read: (item: Career) => item.status },
];

export function AdminCareers() {
  const [params, setParams] = useAdminFilterParams();
  const confirmAction = useAdminConfirm();
  const [careers, setCareers] = useState<Career[]>();
  const [counts, setCounts] = useState<Map<string, number>>();
  const [failure, setFailure] = useState(false);
  const [countsFailed, setCountsFailed] = useState(false);
  const [editor, setEditor] = useState<{ career?: Career }>();
  const [updating, setUpdating] = useState("");
  const status = params.get("status") === "Active" || params.get("status") === "Inactive" ? params.get("status")! : "";

  async function loadCareers() {
    setFailure(false);
    try {
      const { data } = await getCareers();
      if (!Array.isArray(data.data)) throw new Error("Invalid careers response");
      setCareers(data.data);
    } catch {
      setFailure(true);
    }
  }

  async function loadCounts() {
    setCountsFailed(false);
    try {
      const { data } = await getCareerApplicationCounts();
      setCounts(new Map(data.data.map(row => [row.careerId, row.count])));
    } catch {
      setCountsFailed(true);
    }
  }

  useEffect(() => {
    void loadCareers();
    void loadCounts();
  }, []);

  useEffect(() => {
    if (params.get("create") !== "1") return;
    setEditor({});
    const next = new URLSearchParams(params);
    next.delete("create");
    setParams(next, { replace: true });
  }, [params, setParams]);

  async function toggle(career: Career) {
    if (updating) return;
    const nextStatus = career.status === "Active" ? "Inactive" : "Active";
    setUpdating(career._id);
    try {
      await updateCareer(career._id, { status: nextStatus });
      setCareers(current => current?.map(item => item._id === career._id ? { ...item, status: nextStatus } : item));
      toast.success(nextStatus === "Active" ? "Posting activated." : "Posting deactivated.");
    } catch {
      toast.error("Could not update the posting status.");
    } finally {
      setUpdating("");
    }
  }

  function remove(career: Career) {
    confirmAction({ name: career.position, action: async () => {
      await deleteCareer(career._id);
      setCareers(current => current?.filter(item => item._id !== career._id));
      toast.success("Posting deleted.");
    } });
  }

  const all = careers ?? [];
  const choices = [
    { value: "", label: "All postings", count: all.length },
    ...["Active", "Inactive"].map(value => ({ value, label: value, count: all.filter(career => career.status === value).length })),
  ];
  const list = useAdminRecords(all.filter(career => !status || career.status === status), columns, {
    name: "job-postings", searchLabel: "Search job postings",
  });

  function filter(nextStatus: string) {
    const next = new URLSearchParams(params);
    if (nextStatus) next.set("status", nextStatus);
    else next.delete("status");
    setParams(next, { replace: true });
    list.resetPage();
  }

  return <div className="admin-page">
    <AdminPageHeader title="Career Management" description={<p>Manage job postings and open their applicant lists.</p>} actions={
      <button type="button" className="admin-button admin-button-primary" onClick={() => setEditor({})}><Plus size={17} aria-hidden="true" /> Add job posting</button>
    } />
    {failure ? <div className="admin-surface admin-dashboard-unavailable" role="alert">
      <span>Job postings could not load.</span><button type="button" className="admin-button admin-button-outline" onClick={() => void loadCareers()}>Retry</button>
    </div> : !careers ? <AdminLoading label="Loading job postings" /> : <section className="admin-surface admin-directory" aria-label="Job postings">
      <AdminStatusFilters label="Posting status" choices={choices} selected={status} onChange={filter} />
      {list.toolbar}
      {countsFailed && <div className="admin-dashboard-unavailable" role="status">
        <span>Applicant counts could not load.</span><button type="button" className="admin-button admin-button-outline" onClick={() => void loadCounts()}>Retry counts</button>
      </div>}
      {!list.rows.length ? <AdminEmptyState>{careers.length ? "No job postings match your filters." : "No job postings yet."}</AdminEmptyState> :
        <table role="table" className="admin-table-cards admin-data-table admin-career-table w-full">
          <thead role="rowgroup"><tr role="row">
            <th scope="col">Job title</th><th scope="col">Location</th><th scope="col">Experience</th><th scope="col">Status</th><th scope="col">Applicants</th><th scope="col">Actions</th>
          </tr></thead>
          <tbody role="rowgroup">{list.rows.map(career => {
            const count = counts?.get(career._id) ?? 0;
            const moreActions = <Dropdown.Root modal={false}>
              <Dropdown.Trigger className="admin-icon-button admin-record-icon" aria-label={"More actions for " + career.position} disabled={Boolean(updating)}>
                <MoreHorizontal size={20} aria-hidden="true" />
              </Dropdown.Trigger>
              <Dropdown.Portal><Dropdown.Content className="admin-theme admin-menu" align="end" sideOffset={6}>
                <Dropdown.Item onSelect={() => void toggle(career)}>{career.status === "Active" ? "Deactivate" : "Activate"}</Dropdown.Item>
                <Dropdown.Item onSelect={() => window.requestAnimationFrame(() => remove(career))}>Delete <Trash2 size={15} aria-hidden="true" /></Dropdown.Item>
              </Dropdown.Content></Dropdown.Portal>
            </Dropdown.Root>;
            return <tr role="row" key={career._id}>
              <td role="cell"><strong>{career.position}</strong><p className="admin-queue-mobile text-sm text-[var(--admin-muted)]">{career.location}</p></td>
              <td role="cell" className="admin-queue-desktop">{career.location}</td>
              <td role="cell" className="admin-queue-desktop">{career.experience}</td>
              <td role="cell" data-label="Status"><span className="admin-status" data-status={career.status === "Active" ? "live" : "draft"}>{career.status}</span></td>
              <td role="cell"><Link className="admin-category-count" to={"/admin/applicants?" + new URLSearchParams({ career: career._id })}>
                {counts ? count + (count === 1 ? " applicant" : " applicants") : "View applicants"}
                <span className="sr-only"> for {career.position}</span>
              </Link></td>
              <td role="cell">
                <div className="admin-header-actions">
                  <button type="button" className="admin-button admin-button-outline" aria-label={"Edit " + career.position} onClick={() => setEditor({ career })}><Edit size={15} aria-hidden="true" /> Edit</button>
                  <div className="admin-queue-desktop">{moreActions}</div>
                </div>
                <details className="admin-queue-mobile admin-archive-details">
                  <summary>Details<span className="sr-only"> for {career.position}</span></summary>
                  <p className="mb-2"><strong>Experience</strong><br />{career.experience || "Unavailable"}</p>
                  {moreActions}
                </details>
              </td>
            </tr>;
          })}</tbody>
        </table>}
      {list.pagination}
    </section>}
    {editor && <PostingEditor career={editor.career} close={() => setEditor(undefined)} onSaved={() => { setEditor(undefined); void loadCareers(); }} />}
  </div>;
}

function PostingEditor({ career, close, onSaved }: { career?: Career; close: () => void; onSaved: () => void }) {
  const [values, setValues] = useState<PostingFields>(career ?? emptyPosting);
  const [saving, setSaving] = useState(false);
  const baseline = career ?? emptyPosting;
  const dirty = (Object.keys(emptyPosting) as (keyof PostingFields)[]).some(field => values[field] !== baseline[field]);
  const title = career ? "Edit job posting" : "Add job posting";

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const fields = { position: values.position.trim(), location: values.location.trim(), experience: values.experience.trim(), status: values.status };
    if (!fields.position || !fields.location || !fields.experience) {
      toast.error("Enter the job title, location, and experience.");
      return;
    }
    setSaving(true);
    try {
      if (career) await updateCareer(career._id, fields);
      else await createCareer(fields);
      toast.success(career ? "Posting updated." : "Posting created.");
      onSaved();
    } catch {
      toast.error("Could not save the posting.");
    } finally {
      setSaving(false);
    }
  }

  return <AdminDialog title={title} onClose={close} dirty={dirty} busy={saving} className="admin-editor-compact">
    {closeEditor => <form className="grid gap-4 p-5" onSubmit={save}>
      <h2 className="pr-10 text-lg font-bold">{title}</h2>
      <label className="admin-field">Job title<input className="admin-control" value={values.position} onChange={event => setValues({ ...values, position: event.target.value })} required /></label>
      <label className="admin-field">Location<input className="admin-control" value={values.location} onChange={event => setValues({ ...values, location: event.target.value })} required /></label>
      <label className="admin-field">Experience<input className="admin-control" value={values.experience} onChange={event => setValues({ ...values, experience: event.target.value })} required /></label>
      <label className="admin-field">Status<select className="admin-control" value={values.status} onChange={event => setValues({ ...values, status: event.target.value as CareerStatus })}><option>Active</option><option>Inactive</option></select></label>
      <div className="admin-header-actions">
        <button type="button" className="admin-button admin-button-outline" disabled={saving} onClick={closeEditor}>Cancel</button>
        <button type="submit" className="admin-button admin-button-primary" disabled={saving}>{saving ? "Saving..." : "Save posting"}</button>
      </div>
    </form>}
  </AdminDialog>;
}
