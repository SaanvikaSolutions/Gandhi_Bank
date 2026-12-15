import { AdminText, useAdminLanguage } from "../../components/admin/AdminLanguage";
import { useAdminFilterParams } from "../../components/admin/AdminFilterState";
import { AdminDialog, AdminEmptyState, AdminLoading, AdminPageHeader, useAdminConfirm, AdminRecordMenu, AdminTableScroll } from "../../components/admin/AdminPrimitives";
import { getCareers } from "../../../services/careerService";
import { useEffect, useRef, useState } from "react";
import { Check, Download, FileText, Mail, Phone, X } from "lucide-react";
import { toast } from "sonner";
import {
  deleteApplication, getApplicationAttachment, getApplications, updateApplicationStatus,
} from "../../../services/applicationService";
import { AdminListFilter, useAdminRecords, AdminRowLabel, openAdminRecordRow } from "../../components/admin/AdminRecords";
import { useAdminBulkStatus } from "../../components/admin/AdminBulkStatus";
import { activityDateFormat } from "../../components/admin/AdminWorkflow";

const stages = ["Applied", "Shortlisted", "Interview", "Selected"] as const;
const statuses = [...stages, "Rejected"] as const;
type Status = typeof statuses[number];
type Applicant = {
  _id: string; fullName: string; email: string; phone: string; careerId?: { _id?: string; position?: string } | string | null;
  status: Status; createdAt: string; resume?: string; documents?: string[];
  stageHistory?: { from: Status; to: Status; actor: string; at: string }[];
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

function HiringStageTrack({ status }: { status: Status }) {
  const { t } = useAdminLanguage();
  const currentIndex = status === "Rejected" ? -1 : stages.indexOf(status);
  const steps = status === "Rejected" ? [...stages.slice(0, -1), "Rejected"] : stages;

  return <ol className="admin-stage-list" aria-label={t("Hiring progression")}>
    {steps.map((step, index) => {
      const current = step === status;
      const earlier = index < currentIndex;
      return <li key={step} data-earlier={earlier} data-rejected={step === "Rejected"} aria-current={current ? "step" : undefined}>
        <span className="admin-stage-node" aria-hidden="true">
          {step === "Rejected" ? <X size={16} /> : earlier ? <Check size={16} /> : current ? <span /> : undefined}
        </span>
        <span>{t(step)}</span>
      </li>;
    })}
  </ol>;
}

function ApplicantDetails({ applicant, position, close, update, busy }: {
  applicant: Applicant; position?: string; close: () => void; update: (status: Status) => void; busy: boolean;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const [resume, setResume] = useState<{ url?: string; unavailable?: boolean }>();
  const { t } = useAdminLanguage();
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
          <span className="admin-status" data-status={applicantStageTone(applicant.status)}>{t(applicant.status)}</span>
        </div>
        <p className="admin-applicant-meta">{position ?? "Position unavailable"}
          {Number.isFinite(received) && <span><AdminText text={"Applied"} /> <time dateTime={applicant.createdAt}>{dateFormat.format(received)}</time></span>}
        </p>
        {(applicant.email || applicant.phone) && <div className="admin-applicant-contact">
          {applicant.email && <a href={"mailto:" + applicant.email} className="admin-directory-link"><Mail size={16} aria-hidden="true" />{applicant.email}</a>}
          {applicant.phone && <a href={"tel:" + applicant.phone.replace(/[^\d+]/g, "")} className="admin-directory-link"><Phone size={16} aria-hidden="true" />{applicant.phone}</a>}
        </div>}
      </div>
    </header>
    <div className="admin-applicant-layout">
      <section className="admin-applicant-section" aria-labelledby="applicant-stage-title">
        <h3 id="applicant-stage-title"><AdminText text={"Hiring stage"} /></h3>
        <HiringStageTrack status={applicant.status} />
        {applicant.status === "Rejected" && <p className="admin-applicant-stage-note"><AdminText text={"This hiring decision is final."} /></p>}
        {applicant.status !== "Rejected" && (
          <form className="admin-applicant-stage-control" onSubmit={event => {
            event.preventDefault();
            if (stageChanged && !busy) update(stage);
          }}>
            <label className="admin-field"><AdminText text={"Change hiring stage"} />
              <select className="admin-control" value={stage} disabled={busy} onChange={event => setStageDraft(event.target.value as Status)}>
                {statuses.map(status => <option key={status} value={status}>{t(status)}</option>)}
              </select>
            </label>
            <button type="submit" className="admin-button admin-button-primary" disabled={busy || !stageChanged}>
              {t(busy ? "Saving…" : "Save stage")}
            </button>
            {stageChanged && stage === "Rejected" && <p className="admin-applicant-stage-note"><AdminText text={"Saving this stage makes the rejection final."} /></p>}
          </form>
        )}
      </section>
      <section className="admin-applicant-section admin-work-history" aria-labelledby="applicant-history-title">
        <h3 id="applicant-history-title"><AdminText text={"Hiring history"} /></h3>
        <ol className="admin-recent-list">
          {(applicant.stageHistory ?? []).slice().reverse().map((entry, index) => <li key={entry.at + index}>
            <span><strong>{t(entry.from)} → {t(entry.to)}</strong><small>{entry.actor}</small></span>
            <time dateTime={entry.at}>{activityDateFormat.format(new Date(entry.at))}</time>
          </li>)}
          {Number.isFinite(Date.parse(applicant.createdAt)) && <li>
            <strong><AdminText text={"Application received"} /></strong>
            <time dateTime={applicant.createdAt}>{activityDateFormat.format(new Date(applicant.createdAt))}</time>
          </li>}
        </ol>
      </section>
      <section className="admin-applicant-section" aria-labelledby="applicant-attachments-title">
        <h3 id="applicant-attachments-title"><AdminText text={"Attachments"} /></h3>
        {files.length ? <ul className="admin-applicant-files">{files.map(file => <li key={file.id}>
          <span><FileText size={18} aria-hidden="true" />{file.label}</span>
          <button type="button" className="admin-button admin-button-outline" onClick={() => void download(file.id, file.name)}>
            <Download size={16} aria-hidden="true" /> <AdminText text={"Download"} /><span className="sr-only"> {file.label}</span>
          </button>
        </li>)}</ul> : <p className="admin-applicant-empty"><FileText size={18} aria-hidden="true" /> <AdminText text={"No résumé or documents attached."} /></p>}
        {pdfResume && <details className="admin-applicant-preview">
          <summary><AdminText text={"Preview résumé"} /></summary>
          {resume?.url ? <iframe loading="lazy" src={resume.url} title={applicant.fullName + " résumé PDF"} className="admin-resume-preview" />
            : <p role="status"><AdminText text={resume?.unavailable ? "PDF preview unavailable. Try downloading the original." : "Loading résumé preview…"} /></p>}
        </details>}
      </section>
    </div>
  </AdminDialog>;
}

function applicantStageTone(status: Status) {
  return status === "Applied" ? "pending" : status === "Rejected" ? "failed" : status === "Selected" ? "completed" : undefined;
}

export function Applicants() {
  const { t } = useAdminLanguage();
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
      const { data } = await updateApplicationStatus(id, next);
      const updated = data.data as Applicant;
      setApplicants(current => current?.map(applicant => applicant._id === id
        ? { ...applicant, status: updated.status, stageHistory: updated.stageHistory } : applicant));
      toast.success(t("Application moved to {stage}.").replace("{stage}", t(next)));
      window.dispatchEvent(new Event("admin-queues-updated"));
    } catch {
      toast.error(t("Couldn’t update the application."));
    } finally {
      setBusy(false);
    }
  }

  function remove(applicant: Applicant) {
    confirmAction({ name: applicant.fullName + "’s application", action: async () => {
      await deleteApplication(applicant._id);
      setApplicants(current => current?.filter(row => row._id !== applicant._id));
      toast.success(t("Application deleted."));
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
    activeFilters: [
      { label: "Hiring stage", value: t(status), remove: () => setParam("status", "") },
      { label: "Job posting", value: career ? jobs.get(career) ?? t("Selected job posting") : "", remove: () => setParam("career", "") },
    ],
    clearExtraFilters: () => {
      const next = new URLSearchParams(params);
      next.delete("status");
      next.delete("career");
      setParams(next, { replace: true });
    },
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
    rows: list.rows.filter(row => row.status !== "Rejected"), rowName: "eligible applicants", statuses,
    confirmRejection: true,
    update: (id, next) => updateApplicationStatus(id, next).then(({ data }) => data.data as Applicant),
    onUpdated: updates => setApplicants(current => current?.map(row => {
      const updated = updates.get(row._id);
      return updated ? { ...row, status: updated.status, stageHistory: updated.stageHistory } : row;
    })),
  });
  return <div className="admin-page admin-queue-page">
    <AdminPageHeader title={t("Applicants")} description={<p><AdminText text={"Review job applications and update hiring stages."} /></p>} />
    {failure ? <div className="admin-surface p-4 space-y-2"><p role="alert"><AdminText text={"Applicants could not load."} /></p><button type="button" className="admin-button admin-button-outline" onClick={() => { setFailure(false); setAttempt(value => value + 1); }}><AdminText text={"Retry"} /></button></div>
      : !applicants ? <AdminLoading label="Loading applicants" /> : <section className="admin-surface admin-directory admin-applicants-directory" aria-label={t("Applicant list")}>
        {list.toolbar}
        {bulk.toolbar}
        {!list.rows.length ? <AdminEmptyState><AdminText text={career || status || applicants.length ? "No applicants match the current filters." : "No applications yet."} /></AdminEmptyState> :
          <AdminTableScroll label="Applicants table"><table role="table" className="admin-scroll-table w-full admin-data-table admin-applicants-table">
            <thead role="rowgroup"><tr role="row"><th scope="col" className="admin-selection-cell">{bulk.selectAll}</th>{list.header("Name")}{list.header("Position")}{list.header("Applied on")}{list.header("Status", undefined, "Stage")}<th scope="col" className="admin-queue-actions"><AdminText text={"Actions"} /></th></tr></thead>
            <tbody role="rowgroup">{list.rows.map((row, rowIndex) => {
              const position = jobs.get(postingId(row) ?? "") ?? postingTitle(row) ?? "Position unavailable";
              const open = () => setParam("id", row._id);
              return <tr role="row" key={row._id} className="admin-openable-row" onClick={event => openAdminRecordRow(event, open)}>
                <td role="cell" className="admin-selection-cell">{row.status !== "Rejected" && bulk.checkbox(row._id, row.fullName)}</td>
                <td role="cell"><AdminRowLabel number={list.start + rowIndex + 1}><button type="button" className="admin-record-open" onClick={open}>{row.fullName}</button></AdminRowLabel></td>
                <td role="cell">{position}</td>
                <td role="cell" data-label="Applied on">{row.createdAt && Number.isFinite(Date.parse(row.createdAt)) ? dateFormat.format(new Date(row.createdAt)) : "Unavailable"}</td>
                <td role="cell" data-label="Stage"><span className="admin-status" data-status={applicantStageTone(row.status)}>{t(row.status)}</span></td>
                <td role="cell" className="admin-queue-actions">
                  <AdminRecordMenu name={row.fullName} onView={open} onDelete={() => remove(row)}
                    deleteLabel="Delete application" disabled={bulk.busy} />
                </td>
              </tr>;
            })}</tbody>
          </table></AdminTableScroll>}
        {list.pagination}
      </section>}
    {selected && <ApplicantDetails key={selected._id} applicant={selected} position={jobs.get(postingId(selected) ?? "") ?? postingTitle(selected)}
      close={() => setParam("id", "")} busy={busy} update={next => void update(selected._id, next)} />}
  </div>;
}
