import { useAdminFilterParams } from "../../components/admin/AdminFilterState";
import { AdminDialog, AdminEmptyState, AdminLoading, AdminPageHeader, useAdminConfirm } from "../../components/admin/AdminPrimitives";
import { getCareers } from "../../../services/careerService";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  deleteApplication, getApplicationAttachment, getApplications, updateApplicationStatus,
} from "../../../services/applicationService";
import { AdminStatusFilters, useAdminRecords } from "../../components/admin/AdminRecords";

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

function ApplicantDetails({ applicant, close, update, busy }: {
  applicant: Applicant; close: () => void; update: (status: Status) => void; busy: boolean;
}) {
  const [resume, setResume] = useState<{ url?: string; unavailable?: boolean }>();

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

  return <AdminDialog variant="sheet" title={applicant.fullName + " application"} onClose={close} busy={busy} className="admin-applicant-sheet">
    <header className="admin-applicant-header space-y-1 pr-12">
      <h2 className="admin-page-title break-words">{applicant.fullName}</h2>
      <p>{postingTitle(applicant) ?? "Position unavailable"}</p>
      <div className="admin-header-actions text-sm">
        {applicant.email && <a href={"mailto:" + applicant.email} className="admin-directory-link">{applicant.email}</a>}
        {applicant.phone && <a href={"tel:" + applicant.phone.replace(/[^\d+]/g, "")} className="admin-directory-link">{applicant.phone}</a>}
      </div>
    </header>
    <div className="admin-applicant-layout">
      <section className="admin-applicant-resume space-y-3" aria-labelledby="applicant-resume-title">
        <h3 id="applicant-resume-title" className="font-semibold">Résumé</h3>
        {resume?.url ? <iframe src={resume.url} title={applicant.fullName + " résumé PDF"} className="admin-resume-preview" />
          : applicant.resume && /\.pdf$/i.test(applicant.resume) ? <p className="text-sm" role="status">{resume?.unavailable ? "PDF preview unavailable. Try downloading the original." : "Loading résumé preview..."}</p>
          : <p className="text-sm">{applicant.resume ? "Download the résumé to open this file format." : "No résumé attached."}</p>}
        {applicant.resume && <button type="button" className="admin-button admin-button-outline" onClick={() => void download("resume", applicant.resume!)}>Download résumé</button>}
      </section>
      <section className="admin-applicant-documents space-y-2" aria-labelledby="applicant-documents-title">
        <h3 id="applicant-documents-title" className="font-semibold">Documents</h3>
        {applicant.documents?.length ? <div className="admin-header-actions">{applicant.documents.map((name, index) => <button type="button" key={index}
          className="admin-button admin-button-outline" onClick={() => void download(index, name)}>Download document {index + 1}</button>)}</div>
          : <p className="text-sm text-[var(--admin-muted)]">No additional documents attached.</p>}
      </section>
      <section className="admin-applicant-stage space-y-3" aria-labelledby="applicant-stage-title">
        <h3 id="applicant-stage-title" className="font-semibold">Hiring stage</h3>
        <ol className="admin-stage-list">
          {stages.map(stage => <li key={stage} aria-current={applicant.status === stage ? "step" : undefined}>{stage}</li>)}
          {applicant.status === "Rejected" && <li aria-current="step">Rejected</li>}
        </ol>
      </section>
      <div className="admin-applicant-stage-control">
        <label className="admin-field">Update hiring stage<select className="admin-control" value={applicant.status} disabled={busy} onChange={event => update(event.target.value as Status)}>
          {statuses.map(status => <option key={status}>{status}</option>)}
        </select></label>
      </div>
    </div>
  </AdminDialog>;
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
    { value: "", label: "All stages", count: matching.length },
    ...statuses.map(value => ({ value, label: value, count: matching.filter(row => row.status === value).length })),
  ];
  const list = useAdminRecords(matching.filter(row => !status || row.status === status), columns, {
    name: "applicants", searchLabel: "Search applicants",
    filters: resetPage => <label className="admin-field">Job posting<select className="admin-control" value={career}
      onChange={event => { setParam("career", event.target.value); resetPage(); }}>
      <option value="">All job postings</option>
      {career && !jobs.has(career) && <option value={career}>Selected job posting</option>}
      {[...jobs].sort((left, right) => left[1].localeCompare(right[1])).map(([id, title]) => <option key={id} value={id}>{title}</option>)}
    </select></label>,
  });
  return <div className="admin-page">
    <AdminPageHeader title="Applicants" description={<p>Review job applications and update hiring stages.</p>} />
    {failure ? <div className="admin-surface p-4 space-y-2"><p role="alert">Applicants could not load.</p><button type="button" className="admin-button admin-button-outline" onClick={() => { setFailure(false); setAttempt(value => value + 1); }}>Retry</button></div>
      : !applicants ? <AdminLoading label="Loading applicants" /> : <section className="admin-surface admin-directory" aria-label="Applicant list">
        <AdminStatusFilters label="Hiring stage" choices={options} selected={status} onChange={value => { setParam("status", value); list.resetPage(); }} />
        {list.toolbar}
        {!list.rows.length ? <AdminEmptyState>{career || status || applicants.length ? "No applicants match the current filters." : "No applications yet."}</AdminEmptyState> :
          <table role="table" className="admin-table-cards w-full admin-data-table admin-applicants-table">
            <thead role="rowgroup"><tr role="row"><th scope="col">Name</th><th scope="col">Position</th><th scope="col">Applied on</th><th scope="col">Stage</th><th scope="col">Actions</th></tr></thead>
            <tbody role="rowgroup">{list.rows.map(row => {
              const position = jobs.get(postingId(row) ?? "") ?? postingTitle(row) ?? "Position unavailable";
              return <tr role="row" key={row._id}>
                <td role="cell"><strong>{row.fullName}</strong><p className="admin-queue-mobile text-sm text-[var(--admin-muted)]">{position}</p></td>
                <td role="cell" className="admin-queue-desktop">{position}</td>
                <td role="cell" data-label="Applied on">{row.createdAt && Number.isFinite(Date.parse(row.createdAt)) ? dateFormat.format(new Date(row.createdAt)) : "Unavailable"}</td>
                <td role="cell" data-label="Stage"><span className="admin-status" data-status={row.status === "Applied" ? "pending" : row.status === "Rejected" ? "failed" : row.status === "Selected" ? "completed" : undefined}>{row.status}</span></td>
                <td role="cell"><div className="admin-header-actions">
                  <button type="button" className="admin-button admin-button-outline" onClick={() => setParam("id", row._id)}>View application<span className="sr-only"> for {row.fullName}</span></button>
                  <button type="button" className="admin-button admin-button-outline" onClick={() => remove(row)}>Delete<span className="sr-only"> application for {row.fullName}</span></button>
                </div></td>
              </tr>;
            })}</tbody>
          </table>}
        {list.pagination}
      </section>}
    {selected && <ApplicantDetails key={selected._id} applicant={selected} close={() => setParam("id", "")} busy={busy} update={next => void update(selected._id, next)} />}
  </div>;
}
