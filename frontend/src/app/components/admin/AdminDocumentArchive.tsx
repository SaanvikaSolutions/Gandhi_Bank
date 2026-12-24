import { AdminText, useAdminLanguage } from "./AdminLanguage";
import { useAdminFilterValue } from "./AdminFilterState";
import { useEffect, useState, type FormEvent } from "react";
import * as Dropdown from "@radix-ui/react-dropdown-menu";
import { Edit, ExternalLink, FileUp, MoreHorizontal, Plus, ShieldCheck, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { AdminDialog, AdminEmptyState, AdminLoading, AdminPageHeader, AdminRowActions, useAdminConfirm, AdminTableScroll, AdminFieldLabel } from "./AdminPrimitives";
import { AdminFileDrop } from "./AdminFileDrop";
import { useAdminRecords, AdminRowLabel } from "./AdminRecords";
import { documentError, getAdminDocuments, type DocumentCategory, type DocumentVersion } from "../../../services/documentProofService";
import { publicNoticeCategory } from "../../../services/downloadService";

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
  update: (id: string, data: FormData) => Promise<unknown>;
  remove: (id: string) => Promise<unknown>;
}

const yearColumn = { label: "Financial year", read: (item: ArchiveReport) => item.year };
const categoryColumn = { label: "Category", read: (item: ArchiveReport) => item.category };
const downloadCategories = ["Forms", "Interest Rates", "Reports", "Policies", "Circulars", publicNoticeCategory];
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
  return <Dropdown.Item asChild><a href={href} target="_blank" rel="noopener noreferrer">
    <AdminText text={"View PDF"} /> <ExternalLink size={14} aria-hidden="true" /><span className="sr-only"> for {title} <AdminText text={"(opens in a new tab)"} /></span>
  </a></Dropdown.Item>;
}

type ArchiveEdit = { mode: "upload" } | { mode: "details" | "replace"; report: ArchiveReport };

function ArchiveEditor({ config, editor, onClose, onSaved }: {
  config: ArchiveConfig; editor: ArchiveEdit; onClose: () => void; onSaved: () => void;
}) {
  const { t } = useAdminLanguage();
  const downloads = config.category === "download-forms";
  const auditor = config.category === "auditors-reports";
  const report = editor.mode === "upload" ? undefined : editor.report;
  const needsFile = editor.mode !== "details";
  const showFields = editor.mode !== "replace";
  const title = editor.mode === "details" ? "Edit details" : editor.mode === "replace" ? "Replace file" : "Upload to public archive";
  const submitLabel = editor.mode === "details" ? "Save changes" : editor.mode === "replace" ? "Replace PDF" : downloads ? "Upload PDF" : "Upload report";
  const [file, setFile] = useState<File | null>(null);
  const [fieldsDirty, setFieldsDirty] = useState(false);
  const dirty = fieldsDirty || Boolean(file);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const fields: ("title" | "category" | "year" | "published" | "description")[] = downloads
    ? ["title", "category"] : ["year", "title", auditor ? "published" : "description"];
  const initial = (field: typeof fields[number]) => report?.[field] ?? (field === "category" && !report ? downloadCategories[0] : "");
  const categoryOptions = initial("category") && !downloadCategories.includes(initial("category"))
    ? [initial("category"), ...downloadCategories] : downloadCategories;

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !dirty) return;
    if (needsFile && !file) {
      setFailure("Choose a PDF before uploading.");
      return;
    }
    const current = new FormData(event.currentTarget);
    const payload = new FormData();
    if (showFields) {
      for (const field of fields) {
        const value = String(current.get(field) ?? "").trim();
        if (report && value === initial(field).trim()) continue;
        if (!value) {
          setFailure("Complete all required document details.");
          return;
        }
        payload.set(field, value);
      }
    }
    if (file && needsFile) payload.set("file", file);
    setBusy(true);
    setFailure("");
    try {
      if (report) await config.update(report._id, payload);
      else await config.upload(payload);
      toast.success(t(editor.mode === "details" ? "Archive details updated." : editor.mode === "replace" ? "Archive PDF replaced." : "PDF added to the public archive."));
      onSaved();
    } catch (error) {
      setFailure(documentError(error, report ? "The archive record could not be updated. Try again." : "The PDF couldn’t be uploaded. Try again."));
    } finally {
      setBusy(false);
    }
  }

  return <AdminDialog title={title} className="admin-upload-dialog" busy={busy} dirty={dirty} onClose={onClose}>
    {closeEditor => <>
    <header className="admin-upload-dialog-heading">
      <h2 className="admin-page-title"><AdminText text={title} /></h2>
      {report ? <p className="mt-1 text-sm text-[var(--admin-muted)]">{report.title}</p>
        : <p className="mt-1 text-sm text-[var(--admin-muted)]">The PDF will appear on the public {config.title} page after upload.</p>}
    </header>
    <form className="admin-upload-dialog-form" onSubmit={save} onChange={event => {
      if (!showFields) return;
      const form = new FormData(event.currentTarget);
      setFieldsDirty(fields.some(field => String(form.get(field) ?? "").trim() !== initial(field).trim()));
    }}>
      <div className="admin-upload-dialog-fields">
        <fieldset className="grid min-w-0 gap-3" disabled={busy}>
          {showFields && <>
            {!downloads && <label className="admin-field"><AdminFieldLabel required={!report || Boolean(initial("year"))}><AdminText text={"Financial year"} /></AdminFieldLabel><input className="admin-control" name="year" defaultValue={initial("year")} placeholder="e.g. 2025–26" required={!report || Boolean(initial("year"))} /></label>}
            <label className="admin-field"><AdminFieldLabel><AdminText text={downloads ? "File title" : "Report title"} /></AdminFieldLabel><input className="admin-control" name="title" defaultValue={initial("title")} required /></label>
            {downloads ? <label className="admin-field"><AdminFieldLabel required={!report || Boolean(initial("category"))}><AdminText text={"Category"} /></AdminFieldLabel><select className="admin-control" name="category" defaultValue={initial("category")} required={!report || Boolean(initial("category"))}>
              {!initial("category") && <option value="">{t("Unspecified")}</option>}
              {categoryOptions.map(category => <option key={category} value={category}>{t(category)}</option>)}
            </select></label> : auditor
              ? <label className="admin-field"><AdminFieldLabel required={!report || Boolean(initial("published"))}><AdminText text={"Publication date"} /></AdminFieldLabel><input className="admin-control" name="published" defaultValue={initial("published")} placeholder="e.g. 31 May 2025" required={!report || Boolean(initial("published"))} /></label>
              : <label className="admin-field"><AdminFieldLabel required={!report || Boolean(initial("description"))}><AdminText text={"Description"} /></AdminFieldLabel><textarea className="admin-control" name="description" defaultValue={initial("description")} rows={3} required={!report || Boolean(initial("description"))} /></label>}
          </>}
          {needsFile && <AdminFileDrop label={t(report ? "Choose a replacement PDF" : "Select PDF file")} required value={file} disabled={busy} onChange={setFile} />}
        </fieldset>
      </div>
      <footer className="admin-upload-dialog-footer">
        {failure && <p role="alert" className="w-full text-sm text-red-900">{t(failure)}</p>}
        <div className="admin-header-actions">
          {dirty && <button type="button" className="admin-button admin-button-outline" disabled={busy} onClick={closeEditor}><AdminText text={"Cancel"} /></button>}
          <button type="submit" className="admin-button admin-button-primary" disabled={busy || !dirty || (needsFile && !file)}>
            <AdminText text={busy ? "Saving…" : submitLabel} />
          </button>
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
  const [editor, setEditor] = useState<ArchiveEdit>();
  const [details, setDetails] = useState<ArchiveReport>();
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
    <AdminPageHeader title={config.title} description={<p><AdminText text={"Manage public PDFs and track blockchain proofs."} /></p>} actions={<>
      <button type="button" className="admin-button admin-button-primary" onClick={() => setEditor({ mode: "upload" })}><Plus size={17} aria-hidden="true" /> <AdminText text={"Upload to public archive"} /></button>
      <Link to={section + "&create=1"} className="admin-button admin-button-outline"><ShieldCheck size={17} aria-hidden="true" /> <AdminText text={"Publish with blockchain verification"} /></Link>
    </>} />
    <div className="admin-header-actions mb-3" role="group" aria-label={config.title + " views"}>
      <button type="button" className={"admin-button " + (proofsSelected ? "admin-button-outline" : "admin-button-primary")} aria-pressed={!proofsSelected} onClick={() => setView("archive")}><AdminText text={"Public archive"} /></button>
      <button type="button" className={"admin-button " + (proofsSelected ? "admin-button-primary" : "admin-button-outline")} aria-pressed={proofsSelected} onClick={() => setView("proofs")}><AdminText text={"Blockchain proofs"} /></button>
      <Link to={config.publicPath} className="admin-button admin-button-outline" target="_blank" rel="noopener noreferrer">
        <AdminText text={"View public page"} /> <ExternalLink size={14} aria-hidden="true" /><span className="sr-only"> <AdminText text={"(opens in a new tab)"} /></span>
      </Link>
    </div>

    {failure && <div className="admin-surface admin-dashboard-unavailable mb-3" role="status">
      <span>{proofsSelected ? "Blockchain proofs" : "The public archive"} couldn’t load.</span>
      <button type="button" className="admin-button admin-button-outline" onClick={() => {
        if (proofsSelected) { setProofError(false); setProofAttempt(value => value + 1); }
        else { setArchiveError(false); setArchiveAttempt(value => value + 1); }
      }}><AdminText text={"Retry"} /></button>
    </div>}

    {!loaded ? (!failure && <AdminLoading label="Loading PDFs" />) : <>
      {list.toolbar}
      <section className="admin-surface" aria-label={proofsSelected ? "Blockchain proofs" : "Public archive"}>
        {list.rows.length === 0 ? <AdminEmptyState>
          {loaded.length ? "No PDFs match the current filters." : proofsSelected ? "No proofs have been registered yet." : "No PDFs have been uploaded to the public archive."}
        </AdminEmptyState> : proofsSelected ? <AdminTableScroll label="Blockchain proof records"><table role="table" className="admin-scroll-table admin-data-table admin-archive-table w-full">
          <thead role="rowgroup"><tr role="row">{proofList.header("Issue date")}{proofList.header("Title")}{proofList.header("Proof status")}<th scope="col" className="admin-table-actions"><AdminText text={"Actions"} /></th></tr></thead>
          <tbody role="rowgroup">{proofList.rows.map((report, rowIndex) => <tr role="row" key={report._id} data-latest={report._id === latestVerified}>
            <td role="cell" data-label="Issue date"><AdminRowLabel number={proofList.start + rowIndex + 1}><time dateTime={report.issueDate}>{report.issueDate}</time></AdminRowLabel></td>
            <td role="cell" data-label="Report"><strong>{report.title}</strong><small className="admin-table-secondary"><AdminText text={"Version"} /> {report.version}</small></td>
            <td role="cell" data-label="Proof status"><div className="admin-header-actions">
              <span className="admin-status" data-status={report.status}><AdminText text={proofLabels[report.status]} /></span>
              {report._id === latestVerified && <span className="admin-status" data-status="confirmed"><AdminText text={"Latest published proof"} /></span>}
            </div></td>
            <td role="cell" data-label="Actions" className="admin-table-actions"><AdminRowActions name={report.title}>
              <PdfLink href={report.fileUrl} title={report.title} />
              <Dropdown.Item asChild><Link to={section + "&version=" + encodeURIComponent(report._id)}><AdminText text={"View proof"} /></Link></Dropdown.Item>
            </AdminRowActions></td>
          </tr>)}</tbody>
        </table></AdminTableScroll> : <AdminTableScroll label="Public archive records"><table role="table" className="admin-scroll-table admin-data-table admin-archive-table w-full">
          <thead role="rowgroup"><tr role="row">{archiveList.header(groupColumn.label)}{archiveList.header("Title")}<th scope="col"><AdminText text={"Status"} /></th>
            {(downloads || auditor) && archiveList.header(downloads ? "File size" : "Publication date", downloads ? "admin-table-number" : undefined)}
            <th scope="col" className="admin-table-actions"><AdminText text={"Actions"} /></th></tr></thead>
          <tbody role="rowgroup">{archiveList.rows.map((report, rowIndex) => <tr role="row" key={report._id} data-latest={report._id === latestPublic}>
            <td role="cell" data-label={groupColumn.label}><AdminRowLabel number={archiveList.start + rowIndex + 1}><strong>{groupColumn.read(report) || <AdminText text="Unspecified" />}</strong></AdminRowLabel></td>
            <td role="cell" data-label={downloads ? "File" : "Report"}><strong>{report.title}</strong>
              {downloads && report.fileName && report.fileName !== report.title && <small className="admin-table-secondary">{report.fileName}</small>}</td>
            <td role="cell" data-label="Status"><span className="admin-status" data-status="confirmed">
              {report._id === latestPublic ? (downloads ? "Latest archive upload" : "Latest public archive report") : "Public archive"}
            </span></td>
            {(downloads || auditor) && <td role="cell" className={downloads ? "admin-table-number" : undefined}>{(downloads ? report.fileSize || report.size : report.published) || <AdminText text="Unavailable" />}</td>}
            <td role="cell" data-label="Actions" className="admin-table-actions">
              <AdminRowActions name={report.title}>
                <PdfLink href={report.fileUrl || report.pdf} title={report.title} />
                <Dropdown.Item onSelect={() => window.requestAnimationFrame(() => setEditor({ mode: "details", report }))}>
                  <AdminText text={"Edit details"} /> <Edit size={15} aria-hidden="true" />
                </Dropdown.Item>
                <Dropdown.Item onSelect={() => window.requestAnimationFrame(() => setEditor({ mode: "replace", report }))}>
                  <AdminText text={"Replace file"} /> <FileUp size={15} aria-hidden="true" />
                </Dropdown.Item>
                {(report.description || (!downloads && (report.fileSize || report.size))) && <Dropdown.Item
                  onSelect={() => window.requestAnimationFrame(() => setDetails(report))}><AdminText text={"View details"} /></Dropdown.Item>}
                <Dropdown.Item onSelect={() => window.requestAnimationFrame(() => remove(report))}>
                  <AdminText text={downloads ? "Delete file" : "Delete report"} /> <Trash2 size={15} aria-hidden="true" />
                </Dropdown.Item>
              </AdminRowActions>
            </td>
          </tr>)}</tbody>
        </table></AdminTableScroll>}
      </section>
      {list.pagination}
    </>}

    {details && <AdminDialog title={details.title} onClose={() => setDetails(undefined)}>
      <div className="grid gap-3 p-5 pr-14">
        <h2 className="text-lg font-bold">{details.title}</h2>
        {details.description && <p className="whitespace-pre-wrap wrap-anywhere">{details.description}</p>}
        {(details.fileSize || details.size) && <p><AdminText text={"File size"} /> {details.fileSize || details.size}</p>}
      </div>
    </AdminDialog>}
    {editor && <ArchiveEditor config={config} editor={editor} onClose={() => setEditor(undefined)} onSaved={() => {
      setEditor(undefined);
      setView("archive");
      setArchiveAttempt(value => value + 1);
    }} />}
  </div>;
}
