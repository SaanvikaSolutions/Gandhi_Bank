import { useAdminFilterValue } from "./AdminFilterState";
import { useEffect, useState, type FormEvent } from "react";
import * as Dropdown from "@radix-ui/react-dropdown-menu";
import { ExternalLink, MoreHorizontal, Plus, ShieldCheck, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { AdminDialog, AdminEmptyState, AdminLoading, AdminPageHeader, useAdminConfirm, AdminTableScroll, AdminFieldLabel } from "./AdminPrimitives";
import { AdminFileDrop } from "./AdminFileDrop";
import { useAdminRecords, AdminRowLabel } from "./AdminRecords";
import { documentError, getAdminDocuments, type DocumentCategory, type DocumentVersion } from "../../../services/documentProofService";

interface ArchiveReport {
  _id: string;
  year?: string;
  title: string;
  description?: string;
  category?: string;
  published?: string;
  fileName?: string;
  fileUrl?: string;
  pdf?: string;
  fileSize?: string;
  size?: string;
  createdAt?: string;
}

export interface ArchiveConfig {
  category: Extract<DocumentCategory, "annual-reports" | "auditors-reports" | "download-forms">;
  title: string;
  publicPath: string;
  load: () => Promise<{ data: { data: ArchiveReport[] } }>;
  upload: (data: FormData) => Promise<unknown>;
  remove: (id: string) => Promise<unknown>;
}

const yearColumn = { label: "Financial year", read: (item: ArchiveReport) => item.year };
const categoryColumn = { label: "Category", read: (item: ArchiveReport) => item.category };
const downloadCategories = ["Forms", "Interest Rates", "Reports", "Policies", "Circulars"];
const proofLabels = { draft: "Draft", pending: "In progress", confirmed: "Published", failed: "Failed" };
const proofColumns = [
  { label: "Issue date", read: (item: DocumentVersion) => item.issueDate },
  { label: "Title", read: (item: DocumentVersion) => item.title },
  { label: "Version", read: (item: DocumentVersion) => item.version },
  { label: "Proof status", read: (item: DocumentVersion) => proofLabels[item.status] },
];
const reportYear = (report: ArchiveReport) => Number(report.year?.match(/\d{4}/)?.[0] ?? 0);
const uploaded = (report: ArchiveReport) => Date.parse(report.createdAt ?? "") || 0;

function PdfLink({ href, title }: { href?: string; title: string }) {
  if (!href) return null;
  return <a href={href} target="_blank" rel="noopener noreferrer" className="admin-button admin-button-outline">
    View PDF <ExternalLink size={14} aria-hidden="true" /><span className="sr-only"> for {title} (opens in a new tab)</span>
  </a>;
}

function ArchiveUpload({ config, onClose, onUploaded }: { config: ArchiveConfig; onClose: () => void; onUploaded: () => void }) {
  const downloads = config.category === "download-forms";
  const auditor = config.category === "auditors-reports";
  const [file, setFile] = useState<File | null>(null);
  const [fieldsDirty, setFieldsDirty] = useState(false);
  const dirty = fieldsDirty || Boolean(file);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (!file) {
      setFailure("Choose a PDF before uploading.");
      return;
    }
    const form = new FormData(event.currentTarget);
    const fields = downloads ? ["title", "category"] : ["year", "title", auditor ? "published" : "description"];
    for (const field of fields) {
      const value = String(form.get(field) ?? "").trim();
      if (!value) {
        setFailure("Complete all required document details.");
        return;
      }
      form.set(field, value);
    }
    form.set("file", file);
    setBusy(true);
    setFailure("");
    try {
      await config.upload(form);
      toast.success("PDF added to the public archive.");
      onUploaded();
    } catch (error) {
      setFailure(documentError(error, "The PDF couldn’t be uploaded. Try again."));
    } finally {
      setBusy(false);
    }
  }

  return <AdminDialog title="Upload to public archive" className="admin-upload-dialog" busy={busy} dirty={dirty} onClose={onClose}>
    {closeEditor => <>
    <header className="admin-upload-dialog-heading">
      <h2 className="admin-page-title">Upload to public archive</h2>
      <p className="mt-1 text-sm text-[var(--admin-muted)]">The PDF will appear on the public {config.title} page after upload.</p>
    </header>
    <form className="admin-upload-dialog-form" onSubmit={save} onChange={event => {
      const form = new FormData(event.currentTarget);
      setFieldsDirty(["title", "year", "published", "description"].some(field => Boolean(form.get(field)))
        || (downloads && form.get("category") !== downloadCategories[0]));
    }}>
      <div className="admin-upload-dialog-fields">
        <fieldset className="grid min-w-0 gap-3" disabled={busy}>
          {!downloads && <label className="admin-field"><AdminFieldLabel>Financial year</AdminFieldLabel><input className="admin-control" name="year" placeholder="e.g. 2025–26" required /></label>}
          <label className="admin-field"><AdminFieldLabel>{downloads ? "File title" : "Report title"}</AdminFieldLabel><input className="admin-control" name="title" required /></label>
          {downloads ? <label className="admin-field"><AdminFieldLabel>Category</AdminFieldLabel><select className="admin-control" name="category" required>
            {downloadCategories.map(category => <option key={category}>{category}</option>)}
          </select></label> : auditor
            ? <label className="admin-field"><AdminFieldLabel>Publication date</AdminFieldLabel><input className="admin-control" name="published" placeholder="e.g. 31 May 2025" required /></label>
            : <label className="admin-field"><AdminFieldLabel>Description</AdminFieldLabel><textarea className="admin-control" name="description" rows={3} required /></label>}
          <AdminFileDrop label="Select PDF file" required value={file} disabled={busy} onChange={setFile} />
        </fieldset>
      </div>
      <footer className="admin-upload-dialog-footer">
        {failure && <p role="alert" className="w-full text-sm text-red-900">{failure}</p>}
        <div className="admin-header-actions">
          {dirty && <button type="button" className="admin-button admin-button-outline" disabled={busy} onClick={closeEditor}>Cancel</button>}
          <button type="submit" className="admin-button admin-button-primary" disabled={busy}>{busy ? "Uploading…" : downloads ? "Upload PDF" : "Upload report"}</button>
        </div>
      </footer>
    </form>
    </>}
  </AdminDialog>;
}

export function AdminDocumentArchive({ config }: { config: ArchiveConfig }) {
  const downloads = config.category === "download-forms";
  const auditor = config.category === "auditors-reports";
  const section = "/admin/document-verification?section=" + config.category;
  const groupColumn = downloads ? categoryColumn : yearColumn;
  const archiveColumns = [
    groupColumn,
    { label: "Title", read: (item: ArchiveReport) => item.title },
    ...(downloads ? [{ label: "Filename", read: (item: ArchiveReport) => item.fileName }] :
      auditor ? [{ label: "Publication date", read: (item: ArchiveReport) => item.published }] :
        [{ label: "Description", read: (item: ArchiveReport) => item.description }]),
  ];
  const confirm = useAdminConfirm();
  const [view, setView] = useAdminFilterValue("archive-view", "archive", ["archive", "proofs"] as const);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [archive, setArchive] = useState<ArchiveReport[]>();
  const [proofs, setProofs] = useState<DocumentVersion[]>();
  const [archiveError, setArchiveError] = useState(false);
  const [proofError, setProofError] = useState(false);
  const [archiveAttempt, setArchiveAttempt] = useState(0);
  const [proofAttempt, setProofAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    void config.load().then(({ data }) => {
      if (!Array.isArray(data?.data)) throw new Error("Unexpected archive response");
      if (active) {
        setArchive(data.data);
        setArchiveError(false);
      }
    }).catch(() => { if (active) setArchiveError(true); });
    return () => { active = false; };
  }, [archiveAttempt, config]);

  useEffect(() => {
    const controller = new AbortController();
    void getAdminDocuments(config.category, controller.signal).then(result => {
      if (!controller.signal.aborted) {
        setProofs(result.data);
        setProofError(false);
      }
    }).catch(() => { if (!controller.signal.aborted) setProofError(true); });
    return () => controller.abort();
  }, [proofAttempt, config]);

  const archiveReports = [...(archive ?? [])].sort((left, right) =>
    (downloads ? 0 : reportYear(right) - reportYear(left)) || uploaded(right) - uploaded(left));
  const proofReports = [...(proofs ?? [])].sort((left, right) => right.issueDate.localeCompare(left.issueDate) || right.version - left.version);
  const latestPublic = archiveReports[0]?._id;
  const latestVerified = proofReports.find(report => report.status === "confirmed")?._id;
  const archiveList = useAdminRecords(archiveReports, archiveColumns, { name: config.category, filter: groupColumn });
  const proofList = useAdminRecords(proofReports, proofColumns, { name: config.category + "-proofs", filter: proofColumns[3] });

  function remove(report: ArchiveReport) {
    const group = groupColumn.read(report);
    confirm({ name: group ? `${report.title} (${group})` : report.title, action: async () => {
      await config.remove(report._id);
      setArchive(current => current?.filter(item => item._id !== report._id));
      toast.success("PDF removed from the public archive.");
    } });
  }

  const proofsSelected = view === "proofs";
  const failure = proofsSelected ? proofError : archiveError;
  const loaded = proofsSelected ? proofs : archive;
  const list = proofsSelected ? proofList : archiveList;

  return <div className="admin-page">
    <AdminPageHeader title={config.title} description={<p>Manage public PDFs and track blockchain proofs.</p>} actions={<>
      <button type="button" className="admin-button admin-button-primary" onClick={() => setUploadOpen(true)}><Plus size={17} aria-hidden="true" /> Upload to public archive</button>
      <Link to={section + "&create=1"} className="admin-button admin-button-outline"><ShieldCheck size={17} aria-hidden="true" /> Publish with blockchain verification</Link>
    </>} />
    <div className="admin-header-actions mb-3" role="group" aria-label={config.title + " views"}>
      <button type="button" className={"admin-button " + (proofsSelected ? "admin-button-outline" : "admin-button-primary")} aria-pressed={!proofsSelected} onClick={() => setView("archive")}>Public archive</button>
      <button type="button" className={"admin-button " + (proofsSelected ? "admin-button-primary" : "admin-button-outline")} aria-pressed={proofsSelected} onClick={() => setView("proofs")}>Blockchain proofs</button>
      <Link to={config.publicPath} className="admin-button admin-button-outline" target="_blank" rel="noopener noreferrer">
        View public page <ExternalLink size={14} aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span>
      </Link>
    </div>

    {failure && <div className="admin-surface admin-dashboard-unavailable mb-3" role="status">
      <span>{proofsSelected ? "Blockchain proofs" : "The public archive"} couldn’t load.</span>
      <button type="button" className="admin-button admin-button-outline" onClick={() => {
        if (proofsSelected) { setProofError(false); setProofAttempt(value => value + 1); }
        else { setArchiveError(false); setArchiveAttempt(value => value + 1); }
      }}>Retry</button>
    </div>}

    {!loaded ? (!failure && <AdminLoading label="Loading PDFs" />) : <>
      {list.toolbar}
      <section className="admin-surface" aria-label={proofsSelected ? "Blockchain proofs" : "Public archive"}>
        {list.rows.length === 0 ? <AdminEmptyState>
          {loaded.length ? "No PDFs match the current filters." : proofsSelected ? "No proofs have been registered yet." : "No PDFs have been uploaded to the public archive."}
        </AdminEmptyState> : proofsSelected ? <AdminTableScroll label="Blockchain proof records"><table role="table" className="admin-scroll-table admin-data-table admin-archive-table w-full">
          <thead role="rowgroup"><tr role="row"><th scope="col">Issue date</th><th scope="col">Title</th><th scope="col">Proof status</th><th scope="col">Actions</th></tr></thead>
          <tbody role="rowgroup">{proofList.rows.map((report, rowIndex) => <tr role="row" key={report._id} data-latest={report._id === latestVerified}>
            <td role="cell" data-label="Issue date"><AdminRowLabel number={proofList.start + rowIndex + 1}><time dateTime={report.issueDate}>{report.issueDate}</time></AdminRowLabel></td>
            <td role="cell" data-label="Report"><strong>{report.title}</strong><p className="text-sm text-[var(--admin-muted)]">Version {report.version}</p></td>
            <td role="cell" data-label="Proof status"><div className="admin-header-actions">
              <span className="admin-status" data-status={report.status}>{proofLabels[report.status]}</span>
              {report._id === latestVerified && <span className="admin-status" data-status="confirmed">Latest published proof</span>}
            </div></td>
            <td role="cell" data-label="Actions"><div className="admin-header-actions">
              <PdfLink href={report.fileUrl} title={report.title} />
              <Link className="admin-button admin-button-outline" to={section + "&version=" + encodeURIComponent(report._id)}>View proof</Link>
            </div></td>
          </tr>)}</tbody>
        </table></AdminTableScroll> : <AdminTableScroll label="Public archive records"><table role="table" className="admin-scroll-table admin-data-table admin-archive-table w-full">
          <thead role="rowgroup"><tr role="row"><th scope="col">{groupColumn.label}</th><th scope="col">Title</th><th scope="col">Status</th>
            {(downloads || auditor) && <th scope="col">{downloads ? "File size" : "Publication date"}</th>}
            <th scope="col">Actions</th></tr></thead>
          <tbody role="rowgroup">{archiveList.rows.map((report, rowIndex) => <tr role="row" key={report._id} data-latest={report._id === latestPublic}>
            <td role="cell" data-label={groupColumn.label}><AdminRowLabel number={archiveList.start + rowIndex + 1}><strong>{groupColumn.read(report) || "Unspecified"}</strong></AdminRowLabel></td>
            <td role="cell" data-label={downloads ? "File" : "Report"}><strong className="break-words">{report.title}</strong>
              {downloads && report.fileName && report.fileName !== report.title && <p className="break-all text-sm text-[var(--admin-muted)]">{report.fileName}</p>}</td>
            <td role="cell" data-label="Status"><span className="admin-status" data-status="confirmed">
              {report._id === latestPublic ? (downloads ? "Latest archive upload" : "Latest public archive report") : "Public archive"}
            </span></td>
            {(downloads || auditor) && <td role="cell">{(downloads ? report.fileSize || report.size : report.published) || "Unavailable"}</td>}
            <td role="cell" data-label="Actions">
              <div className="admin-header-actions">
                <PdfLink href={report.fileUrl || report.pdf} title={report.title} />
                <Dropdown.Root modal={false}>
                  <Dropdown.Trigger asChild><button type="button" className="admin-button admin-button-outline" aria-label={"More actions for " + report.title}>
                    <MoreHorizontal size={17} aria-hidden="true" />
                  </button></Dropdown.Trigger>
                  <Dropdown.Portal><Dropdown.Content className="admin-theme admin-menu" align="end" sideOffset={5}>
                    <Dropdown.Item onSelect={() => window.requestAnimationFrame(() => remove(report))}>
                      {downloads ? "Delete file" : "Delete report"} <Trash2 size={15} aria-hidden="true" />
                    </Dropdown.Item>
                  </Dropdown.Content></Dropdown.Portal>
                </Dropdown.Root>
              </div>
              {(report.description || (!downloads && (report.fileSize || report.size))) && <details className="admin-archive-details mt-1">
                <summary>Details<span className="sr-only"> for {report.title}</span></summary>
                {report.description && <p className="mt-1 break-words">{report.description}</p>}
                {!downloads && (report.fileSize || report.size) && <p className="mt-1">File size {report.fileSize || report.size}</p>}
              </details>}
            </td>
          </tr>)}</tbody>
        </table></AdminTableScroll>}
      </section>
      {list.pagination}
    </>}

    {uploadOpen && <ArchiveUpload config={config} onClose={() => setUploadOpen(false)} onUploaded={() => {
      setUploadOpen(false);
      setView("archive");
      setArchiveAttempt(value => value + 1);
    }} />}
  </div>;
}
