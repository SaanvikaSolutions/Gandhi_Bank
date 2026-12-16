import { AdminText, useAdminLanguage } from "../../components/admin/AdminLanguage";
import { useAdminFilterParams } from "../../components/admin/AdminFilterState";
import * as Dropdown from "@radix-ui/react-dropdown-menu";
import { Edit, MoreHorizontal, Plus, Trash2 } from "lucide-react";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { AdminDialog, AdminEmptyState, AdminLoading, AdminPageHeader, useAdminConfirm, AdminTableScroll, AdminFieldLabel } from "../../components/admin/AdminPrimitives";
import { AdminListFilter, useAdminRecords, AdminRowLabel } from "../../components/admin/AdminRecords";
import { Switch } from "../../components/ui/switch";
import { getCareerApplicationCounts } from "../../../services/applicationService";
import { createCareer, deleteCareer, getCareers, updateCareer } from "../../../services/careerService";

type CareerStatus = "Active" | "Inactive";
const statusLabels: Record<CareerStatus, string> = { Active: "Active", Inactive: "Inactive" };
type PostingFields = { position: string; location: string; experience: string; description: string; status: CareerStatus };
type Career = Omit<PostingFields, "description"> & { _id: string; description?: string };
const emptyPosting: PostingFields = { position: "", location: "", experience: "", description: "", status: "Active" };
const postingFields = [
  { name: "position", label: "Job title", example: "e.g. Customer Service Officer", error: "Enter a job title." },
  { name: "location", label: "Location", example: "e.g. Head Office, Vijayawada", error: "Enter a location." },
  { name: "experience", label: "Experience", example: "e.g. 2–4 years or Freshers welcome", error: "Enter the experience required." },
] as const;

const columns = [
  { label: "Position", read: (item: Career) => item.position },
  { label: "Location", read: (item: Career) => item.location },
  { label: "Experience", read: (item: Career) => item.experience },
  { label: "Status", read: (item: Career) => statusLabels[item.status] },
];

export function AdminCareers() {
  const { t: translateLabel } = useAdminLanguage();
  const [params, setParams] = useAdminFilterParams();
  const confirmAction = useAdminConfirm();
  const [careers, setCareers] = useState<Career[]>();
  const [counts, setCounts] = useState<Map<string, number>>();
  const [failure, setFailure] = useState(false);
  const [countsFailed, setCountsFailed] = useState(false);
  const [editor, setEditor] = useState<{ career?: Career }>();
  const [updating, setUpdating] = useState("");
  const statusParam = params.get("status");
  const status = statusParam === "Active" || statusParam === "Inactive" ? statusParam : "";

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
    { value: "", label: "All" },
    ...Object.entries(statusLabels).map(([value, label]) => ({ value, label })),
  ];
  const list = useAdminRecords(all.filter(career => !status || career.status === status), columns, {
    name: "job-postings", searchLabel: "Search job postings",
    activeFilters: [{ label: "Posting status", value: status ? translateLabel(statusLabels[status]) : "", remove: () => filter("") }],
    clearExtraFilters: () => filter(""),
    filters: resetPage => <AdminListFilter label="Posting status" choices={choices} selected={status} onChange={value => { filter(value); resetPage(); }} />,
  });

  function filter(nextStatus: string) {
    const next = new URLSearchParams(params);
    if (nextStatus) next.set("status", nextStatus);
    else next.delete("status");
    setParams(next, { replace: true });
  }

  return <div className="admin-page">
    <AdminPageHeader title={translateLabel("Career Management")} description={<p><AdminText text={"Manage job postings and open their applicant lists."} /></p>} actions={
      <button type="button" className="admin-button admin-button-primary" onClick={() => setEditor({})}><Plus size={17} aria-hidden="true" /> <AdminText text={"Add job posting"} /></button>
    } />
    {failure ? <div className="admin-surface admin-dashboard-unavailable" role="alert">
      <span><AdminText text={"Job postings could not load."} /></span><button type="button" className="admin-button admin-button-outline" onClick={() => void loadCareers()}><AdminText text={"Retry"} /></button>
    </div> : !careers ? <AdminLoading label="Loading job postings" /> : <section className="admin-surface admin-directory" aria-label={translateLabel("Job postings")}>
      {list.toolbar}
      {countsFailed && <div className="admin-dashboard-unavailable" role="status">
        <span><AdminText text={"Applicant counts could not load."} /></span><button type="button" className="admin-button admin-button-outline" onClick={() => void loadCounts()}><AdminText text={"Retry counts"} /></button>
      </div>}
      {!list.rows.length ? <AdminEmptyState><AdminText text={careers.length ? "No job postings match your filters." : "No job postings yet."} /></AdminEmptyState> :
        <AdminTableScroll label="Job postings table"><table role="table" className="admin-scroll-table admin-data-table admin-career-table w-full">
          <thead role="rowgroup"><tr role="row">
            {list.header("Position", undefined, "Job title")}{list.header("Location")}{list.header("Experience")}{list.header("Status")}<th scope="col"><AdminText text={"Applicants"} /></th><th scope="col" className="admin-table-actions"><AdminText text={"Actions"} /></th>
          </tr></thead>
          <tbody role="rowgroup">{list.rows.map((career, rowIndex) => {
            const count = counts?.get(career._id) ?? 0;
            const moreActions = <Dropdown.Root modal={false}>
              <Dropdown.Trigger className="admin-icon-button admin-record-icon" aria-label={"More actions for " + career.position}
                disabled={Boolean(updating) && updating !== career._id}>
                <MoreHorizontal size={20} aria-hidden="true" />
              </Dropdown.Trigger>
              <Dropdown.Portal><Dropdown.Content className="admin-theme admin-menu" align="end" sideOffset={6}>
                <Dropdown.Item disabled={Boolean(updating)} onSelect={() => window.requestAnimationFrame(() => setEditor({ career }))}>
                  <AdminText text={"Edit"} /> <Edit size={15} aria-hidden="true" />
                </Dropdown.Item>
                <Dropdown.CheckboxItem checked={career.status === "Active"} aria-disabled={Boolean(updating)}
                  onSelect={event => { event.preventDefault(); void toggle(career); }}>
                  <AdminText text={"Active"} /> <span className="admin-menu-switch" aria-hidden="true" />
                </Dropdown.CheckboxItem>
                <Dropdown.Item disabled={Boolean(updating)} onSelect={() => window.requestAnimationFrame(() => remove(career))}>
                  <AdminText text={"Delete"} /> <Trash2 size={15} aria-hidden="true" />
                </Dropdown.Item>
              </Dropdown.Content></Dropdown.Portal>
            </Dropdown.Root>;
            return <tr role="row" key={career._id}>
              <td role="cell"><AdminRowLabel number={list.start + rowIndex + 1}><strong>{career.position}</strong></AdminRowLabel></td>
              <td role="cell">{career.location}</td>
              <td role="cell">{career.experience}</td>
              <td role="cell" data-label="Status"><span className="admin-status" data-status={career.status === "Active" ? "live" : "draft"}>{translateLabel(statusLabels[career.status])}</span></td>
              <td role="cell"><Link className="admin-category-count" to={"/admin/applicants?" + new URLSearchParams({ career: career._id })}>
                {counts ? count + (count === 1 ? " applicant" : " applicants") : "View applicants"}
                <span className="sr-only"> for {career.position}</span>
              </Link></td>
              <td role="cell" className="admin-table-actions">
                {moreActions}
              </td>
            </tr>;
          })}</tbody>
        </table></AdminTableScroll>}
      {list.pagination}
    </section>}
    {editor && <PostingEditor career={editor.career} close={() => setEditor(undefined)} onSaved={() => { setEditor(undefined); void loadCareers(); }} />}
  </div>;
}

function PostingEditor({ career, close, onSaved }: { career?: Career; close: () => void; onSaved: () => void }) {
  const { t: translateLabel } = useAdminLanguage();
  const baseline = career ? { ...career, description: career.description ?? "" } : emptyPosting;
  const [values, setValues] = useState<PostingFields>(baseline);
  const [saving, setSaving] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const titleField = useRef<HTMLInputElement>(null);
  const id = useId();
  const dirty = (Object.keys(emptyPosting) as (keyof PostingFields)[]).some(field => values[field] !== baseline[field]);
  const title = career ? "Edit job posting" : "Add job posting";

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setAttempted(true);
    const fields = {
      position: values.position.trim(),
      location: values.location.trim(),
      experience: values.experience.trim(),
      description: values.description.trim(),
      status: values.status,
    };
    const missing = postingFields.find(({ name }) => !fields[name]);
    if (missing) {
      const field = event.currentTarget.elements.namedItem(missing.name);
      if (field instanceof HTMLInputElement) field.focus();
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

  const visible = values.status === "Active";
  return <AdminDialog title={title} onClose={close} dirty={dirty} busy={saving} initialFocus={titleField} className="admin-upload-dialog">
    {closeEditor => <form className="admin-upload-dialog-form" onSubmit={save} noValidate>
      <header className="admin-upload-dialog-heading"><h2 className="text-xl font-bold"><AdminText text={title} /></h2></header>
      <div className="admin-upload-dialog-fields">
        <fieldset className="admin-posting-fields" disabled={saving}>
          {postingFields.map(({ name, label, example, error }) => {
            const invalid = attempted && !values[name].trim();
            const fieldId = id + "-" + name;
            return <div className="admin-field" key={name}>
              <label htmlFor={fieldId}><AdminFieldLabel>{label}</AdminFieldLabel></label>
              <input id={fieldId} name={name} ref={name === "position" ? titleField : undefined} className="admin-control"
                value={values[name]} placeholder={example} required aria-invalid={invalid || undefined}
                aria-describedby={invalid ? fieldId + "-error" : undefined}
                onChange={event => setValues({ ...values, [name]: event.target.value })} />
              {invalid && <span id={fieldId + "-error"} className="admin-settings-error">{error}</span>}
            </div>;
          })}
          <div className="admin-field admin-posting-description">
            <label htmlFor={id + "-description"}><AdminText text={"Job description"} /> <span className="admin-form-hint"><AdminText text={"(optional)"} /></span></label>
            <textarea id={id + "-description"} name="description" className="admin-control" rows={4}
              placeholder={translateLabel("Summarize the role, key responsibilities, and qualifications.")}
              value={values.description} onChange={event => setValues({ ...values, description: event.target.value })} />
          </div>
          <div className="admin-form-visibility">
            <div>
              <label htmlFor={id + "-visible"}><AdminText text={"Show on the careers page"} /></label>
              <p id={id + "-visibility-hint"} className="admin-form-hint">
                <AdminText text={visible ? "Visible on the public website." : "Hidden from the public website."} />
              </p>
            </div>
            <Switch id={id + "-visible"} className="admin-form-switch" checked={visible} aria-describedby={id + "-visibility-hint"}
              onCheckedChange={checked => setValues({ ...values, status: checked ? "Active" : "Inactive" })} />
          </div>
        </fieldset>
      </div>
      <footer className="admin-upload-dialog-footer">
        <div className="admin-header-actions">
          {dirty && <button type="button" className="admin-button admin-button-outline" disabled={saving} onClick={closeEditor}><AdminText text={"Cancel"} /></button>}
          <button type="submit" className="admin-button admin-button-primary" disabled={saving}><AdminText text={saving ? "Saving…" : "Save posting"} /></button>
        </div>
      </footer>
    </form>}
  </AdminDialog>;
}
