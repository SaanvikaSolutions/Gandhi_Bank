import { useAdminFilterParams } from "../../components/admin/AdminFilterState";
import { AdminDialog, AdminEmptyState, AdminLoading, AdminPageHeader, useAdminConfirm, AdminTableScroll } from "../../components/admin/AdminPrimitives";
import { getCareers } from "../../../services/careerService";
import { useEffect, useRef, useState } from "react";
import { Download, FileText, Mail, Phone } from "lucide-react";
import { toast } from "sonner";
import {
  deleteApplication, getApplicationAttachment, getApplications, updateApplicationStatus,
} from "../../../services/applicationService";
import { AdminListFilter, useAdminRecords, AdminRowLabel } from "../../components/admin/AdminRecords";
import { useAdminBulkStatus } from "../../components/admin/AdminBulkStatus";

const stages = ["Applied", "Shortlisted", "Interview", "Selected"] as const;
const statuses = [...stages, "Rejected"] as const;
type Status = typeof statuses[number];
type Applicant = {
  _id: string; fullName: string; email: string; phone: string; careerId?: { _id?: string; position?: string } | string | null;
  status: Status; createdAt: string; resume?: string; documents?: string[];
};
type Posting = { _id: string; position: string };

function postingId(applicant: Applicant) {
  return typeof applicant.careerId === "string" ? applicant.careerId : applicant.careerId?._id;
}

function postingTitle(applicant: Applicant) {
  return typeof applicant.careerId === "object" ? applicant.careerId?.position : undefined;
}

const dateFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" });
const columns = [
  { label: "Name", read: (row: Applicant) => row.fullName },
  { label: "Email", read: (row: Applicant) => row.email },
  { label: "Phone", read: (row: Applicant) => row.phone },
  { label: "Position", read: postingTitle },
  { label: "Applied on", read: (row: Applicant) => row.createdAt },
  { label: "Status", read: (row: Applicant) => row.status },
];

function ApplicantDetails({ applicant, position, close, update, busy }: {
  applicant: Applicant; position?: string; close: () => void; update: (status: Status) => void; busy: boolean;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const [resume, setResume] = useState<{ url?: string; unavailable?: boolean }>();
  const [stageDraft, setStageDraft] = useState<Status | null>(null);
  const stage = stageDraft ?? applicant.status;
  const stageChanged = applicant.status !== "Rejected" && stage !== applicant.status;
  const received = Date.parse(applicant.createdAt);
  const initials = applicant.fullName.trim().split(/\s+/).slice(0, 2)
    .map(word => Array.from(word)[0] ?? "").join("").toUpperCase();
  const pdfResume = Boolean(applicant.resume && /\.pdf$/i.test(applicant.resume));
  const files = [
    ...(applicant.resume ? [{ id: "resume" as const, name: applicant.resume, label: "Résumé" }] : []),
    ...(applicant.documents ?? []).map((name, id) => ({ id, name, label: `Document ${id + 1}` })),
  ];

  useEffect(() => {
    if (!applicant.resume || !/\.pdf$/i.test(applicant.resume)) return;
    const controller = new AbortController();
    let objectUrl: string | undefined;
    void getApplicationAttachment(applicant._id, "resume", controller.signal).then(async ({ data }) => {
      if (await data.slice(0, 5).text() !== "%PDF-") throw new Error("PDF preview unavailable");
      if (controller.signal.aborted) return;
      objectUrl = URL.createObjectURL(data.slice(0, data.size, "application/pdf"));
      setResume({ url: objectUrl });
    }).catch(() => { if (!controller.signal.aborted) setResume({ unavailable: true }); });
    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [applicant._id, applicant.resume]);

  async function download(attachment: "resume" | number, name: string) {
    try {
      const { data } = await getApplicationAttachment(applicant._id, attachment);
      const url = URL.createObjectURL(data.slice(0, data.size, "application/octet-stream"));
      const link = document.createElement("a");
      link.href = url;
      link.download = name;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      toast.error("This attachment couldn’t be downloaded.");
    }
  }

  return <AdminDialog title={applicant.fullName + " application"} onClose={close} busy={busy} dirty={stageChanged}
    initialFocus={heading} className="admin-applicant-dialog">
    <header className="admin-applicant-header">
      <span className="admin-applicant-avatar" aria-hidden="true">{initials}</span>
      <div className="admin-applicant-identity">
        <div className="admin-applicant-name">
          <h2 ref={heading} tabIndex={-1}>{applicant.fullName}</h2>
          <span className="admin-status" data-status={applicantStageTone(applicant.status)}>{applicant.status}</span>
        </div>
        <p className="admin-applicant-meta">{position ?? "Position unavailable"}
          {Number.isFinite(received) && <span>Applied <time dateTime={applicant.createdAt}>{dateFormat.format(received)}</time></span>}
        </p>
        {(applicant.email || applicant.phone) && <div className="admin-applicant-contact">
          {applicant.email && <a href={"mailto:" + applicant.email} className="admin-directory-link"><Mail size={16} aria-hidden="true" />{applicant.email}</a>}
          {applicant.phone && <a href={"tel:" + applicant.phone.replace(/[^\d+]/g, "")} className="admin-directory-link"><Phone size={16} aria-hidden="true" />{applicant.phone}</a>}
        </div>}
      </div>
    </header>
    <div className="admin-applicant-layout">
      <section className="admin-applicant-section" aria-labelledby="applicant-stage-title">
        <h3 id="applicant-stage-title">Hiring stage</h3>
        {applicant.status === "Rejected" ? (
          <p className="text-sm text-[var(--admin-muted)]">This hiring decision is final.</p>
        ) : <>
          <ol className="admin-stage-list">
            {stages.map(step => <li key={step} aria-current={applicant.status === step ? "step" : undefined}>{step}</li>)}
          </ol>
          <form className="admin-applicant-stage-control" onSubmit={event => {
            event.preventDefault();
            if (stageChanged && !busy) update(stage);
          }}>
            <label className="admin-field">Change hiring stage
              <select className="admin-control" value={stage} disabled={busy} onChange={event => setStageDraft(event.target.value as Status)}>
                {statuses.map(status => <option key={status}>{status}</option>)}
              </select>
            </label>
            <button type="submit" className="admin-button admin-button-primary" disabled={busy || !stageChanged}>
              {busy ? "Saving…" : "Save stage"}
            </button>
            {stageChanged && stage === "Rejected" && <p className="admin-applicant-stage-note">Saving this stage makes the rejection final.</p>}
          </form>
        </>}
      </section>
      <section className="admin-applicant-section" aria-labelledby="applicant-attachments-title">
        <h3 id="applicant-attachments-title">Attachments</h3>
        {files.length ? <ul className="admin-applicant-files">{files.map(file => <li key={file.id}>
          <span><FileText size={18} aria-hidden="true" />{file.label}</span>
          <button type="button" className="admin-button admin-button-outline" onClick={() => void download(file.id, file.name)}>
            <Download size={16} aria-hidden="true" /> Download<span className="sr-only"> {file.label}</span>
          </button>
        </li>)}</ul> : <p className="admin-applicant-empty"><FileText size={18} aria-hidden="true" /> No résumé or documents attached.</p>}
        {pdfResume && <details className="admin-applicant-preview">
          <summary>Preview résumé</summary>
          {resume?.url ? <iframe loading="lazy" src={resume.url} title={applicant.fullName + " résumé PDF"} className="admin-resume-preview" />
            : <p role="status">{resume?.unavailable ? "PDF preview unavailable. Try downloading the original." : "Loading résumé preview…"}</p>}
        </details>}
      </section>
    </div>
  </AdminDialog>;
}

function applicantStageTone(status: Status) {
  return status === "Applied" ? "pending" : status === "Rejected" ? "failed" : status === "Selected" ? "completed" : undefined;
}

export function Applicants() {
  const [applicants, setApplicants] = useState<Applicant[]>();
  const [params, setParams] = useAdminFilterParams();
  const [openings, setOpenings] = useState<Posting[]>([]);
  const [failure, setFailure] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const confirmAction = useAdminConfirm();
  const status = statuses.find(value => value === params.get("status")) ?? "";
  const career = params.get("career") ?? "";
  const selected = applicants?.find(applicant => applicant._id === params.get("id"));

  useEffect(() => {
    let active = true;
    void getApplications().then(({ data }) => {
      const result = data.data ?? data;
      if (!Array.isArray(result)) throw new Error("Invalid response");
      if (active) setApplicants(result);
    }).catch(() => { if (active) setFailure(true); });
    return () => { active = false; };
  }, [attempt]);

  useEffect(() => {
    let active = true;
    void getCareers().then(({ data }) => {
      if (active && Array.isArray(data.data)) setOpenings(data.data);
    }).catch(() => { /* Existing applications can supply their posting names. */ });
    return () => { active = false; };
  }, []);

  function setParam(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  }

  async function update(id: string, next: Status) {
    if (busy) return;
    setBusy(true);
    try {
      await updateApplicationStatus(id, next);
      setApplicants(current => current?.map(applicant => applicant._id === id ? { ...applicant, status: next } : applicant));
      toast.success("Application moved to " + next + ".");
      window.dispatchEvent(new Event("admin-queues-updated"));
    } catch {
      toast.error("Couldn’t update the application.");
    } finally {
      setBusy(false);
    }
  }

  function remove(applicant: Applicant) {
    confirmAction({ name: applicant.fullName + "’s application", action: async () => {
      await deleteApplication(applicant._id);
      setApplicants(current => current?.filter(row => row._id !== applicant._id));
      toast.success("Application deleted.");
      window.dispatchEvent(new Event("admin-queues-updated"));
    } });
  }

  const jobs = new Map(openings.map(posting => [posting._id, posting.position]));
  for (const row of applicants ?? []) {
    const id = postingId(row);
    const title = postingTitle(row);
    if (id && title && !jobs.has(id)) jobs.set(id, title);
  }
  const matching = (applicants ?? []).filter(row => !career || postingId(row) === career);
  const options = [
    { value: "", label: "All" },
    ...statuses.map(value => ({ value, label: value })),
  ];
  const list = useAdminRecords(matching.filter(row => !status || row.status === status), columns, {
    name: "applicants", searchLabel: "Search applicants",
    filters: resetPage => <>
      <AdminListFilter label="Hiring stage" choices={options} selected={status} onChange={value => { setParam("status", value); resetPage(); }} />
      <AdminListFilter label="Job posting" selected={career} onChange={value => { setParam("career", value); resetPage(); }}
        choices={[
          { value: "", label: "All" },
          ...(career && !jobs.has(career) ? [{ value: career, label: "Selected job posting" }] : []),
          ...[...jobs].sort((left, right) => left[1].localeCompare(right[1])).map(([value, label]) => ({ value, label })),
        ]} />
    </>,
  });
  const bulk = useAdminBulkStatus({
    rows: list.rows.filter(row => row.status !== "Rejected"), rowName: "eligible applicants", statuses, update: updateApplicationStatus,
    onUpdated: (ids, next) => setApplicants(current => current?.map(row => ids.has(row._id) ? { ...row, status: next } : row)),
  });
  return <div className="admin-page">
    <AdminPageHeader title="Applicants" description={<p>Review job applications and update hiring stages.</p>} />
    {failure ? <div className="admin-surface p-4 space-y-2"><p role="alert">Applicants could not load.</p><button type="button" className="admin-button admin-button-outline" onClick={() => { setFailure(false); setAttempt(value => value + 1); }}>Retry</button></div>
      : !applicants ? <AdminLoading label="Loading applicants" /> : <section className="admin-surface admin-directory admin-applicants-directory" aria-label="Applicant list">
        {list.toolbar}
        {bulk.toolbar}
        {!list.rows.length ? <AdminEmptyState>{career || status || applicants.length ? "No applicants match the current filters." : "No applications yet."}</AdminEmptyState> :
          <AdminTableScroll label="Applicants table"><table role="table" className="admin-scroll-table w-full admin-data-table admin-applicants-table">
            <thead role="rowgroup"><tr role="row"><th scope="col" className="admin-selection-cell">{bulk.selectAll}</th><th scope="col">Name</th><th scope="col">Position</th><th scope="col">Applied on</th><th scope="col">Stage</th><th scope="col">Actions</th></tr></thead>
            <tbody role="rowgroup">{list.rows.map((row, rowIndex) => {
              const position = jobs.get(postingId(row) ?? "") ?? postingTitle(row) ?? "Position unavailable";
              return <tr role="row" key={row._id}>
                <td role="cell" className="admin-selection-cell">{row.status !== "Rejected" && bulk.checkbox(row._id, row.fullName)}</td>
                <td role="cell"><AdminRowLabel number={list.start + rowIndex + 1}><strong>{row.fullName}</strong></AdminRowLabel></td>
                <td role="cell">{position}</td>
                <td role="cell" data-label="Applied on">{row.createdAt && Number.isFinite(Date.parse(row.createdAt)) ? dateFormat.format(new Date(row.createdAt)) : "Unavailable"}</td>
                <td role="cell" data-label="Stage"><span className="admin-status" data-status={applicantStageTone(row.status)}>{row.status}</span></td>
                <td role="cell"><div className="admin-header-actions">
                  <button type="button" className="admin-button admin-button-outline" disabled={bulk.busy} onClick={() => setParam("id", row._id)}>View application<span className="sr-only"> for {row.fullName}</span></button>
                  <button type="button" className="admin-button admin-button-outline" disabled={bulk.busy} onClick={() => remove(row)}>Delete<span className="sr-only"> application for {row.fullName}</span></button>
                </div></td>
              </tr>;
            })}</tbody>
          </table></AdminTableScroll>}
        {list.pagination}
      </section>}
    {selected && <ApplicantDetails key={selected._id} applicant={selected} position={jobs.get(postingId(selected) ?? "") ?? postingTitle(selected)}
      close={() => setParam("id", "")} busy={busy} update={next => void update(selected._id, next)} />}
  </div>;
}
