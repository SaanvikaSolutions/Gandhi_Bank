import { AdminText, useAdminLanguage } from "../../components/admin/AdminLanguage";
import { useAdminFilterValue } from "../../components/admin/AdminFilterState";
import { useEffect, useState, type FormEvent } from "react";
import * as Dropdown from "@radix-ui/react-dropdown-menu";
import { CalendarDays, Edit, ExternalLink, Eye, FileText, MoreHorizontal, Plus, Trash2 } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { AdminDialog, AdminEmptyState, AdminLoading, AdminPageHeader, useAdminConfirm, AdminTableScroll, AdminFieldLabel } from "../../components/admin/AdminPrimitives";
import { AdminListFilter, useAdminRecords, AdminRowLabel } from "../../components/admin/AdminRecords";
import { AdminValueComparison, type AdminValueChange } from "../../components/admin/AdminWorkflow";
import { createAuction, deleteAuction, getAuctions, isAuctionInNextSevenDays, updateAuction } from "../../../services/auctionService";
import { documentError, getPublicDocuments, type DocumentVersion } from "../../../services/documentProofService";

const statuses = ["Live", "Upcoming", "Completed", "Cancelled"] as const;
type AuctionStatus = typeof statuses[number];
type Auction = {
  _id: string;
  property: string;
  propertyType: string;
  area: string;
  reservePrice: number | string;
  auctionDate: string;
  location: string;
  district?: string;
  state: string;
  description?: string;
  status: AuctionStatus;
};
const columns = [
  { label: "Property", read: (item: Auction) => item.property },
  { label: "Location", read: (item: Auction) => address(item) },
  { label: "Property type", read: (item: Auction) => item.propertyType },
  { label: "Reserve price", read: (item: Auction) => item.reservePrice },
  { label: "Auction date", read: (item: Auction) => item.auctionDate },
  { label: "Status", read: (item: Auction) => item.status },
];
const editorFields = [
  { name: "property", label: "Property name", required: true },
  { name: "propertyType", label: "Property type", required: true },
  { name: "area", label: "Area or size", required: true },
  { name: "reservePrice", label: "Reserve price (₹)", type: "number", required: true },
  { name: "auctionDate", label: "Auction date", type: "date", required: true },
  { name: "location", label: "Street address", required: true },
  { name: "district", label: "District" },
  { name: "state", label: "State", required: true },
] as const;
const dateFormat = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2, minimumFractionDigits: 0 });

function address(auction: Auction) {
  return [auction.location, auction.district, auction.state].filter(Boolean).join(", ");
}

function formatDate(date: string) {
  return Number.isFinite(Date.parse(date)) ? dateFormat.format(new Date(date)) : "Date unavailable";
}

function AuctionEditor({ auction, close, onSaved }: { auction: Auction | null; close: () => void; onSaved: () => void }) {
  const { t } = useAdminLanguage();
  const [dirty, setDirty] = useState(false);
  const [changes, setChanges] = useState<AdminValueChange[]>([]);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");

  function fieldValue(name: typeof editorFields[number]["name"]) {
    return name === "auctionDate" ? auction?.auctionDate?.split("T")[0] : auction?.[name];
  }

  function checkChanges(form: HTMLFormElement) {
    const values = new FormData(form);
    setDirty(editorFields.some(({ name }) => values.get(name) !== String(fieldValue(name) ?? ""))
      || values.get("status") !== (auction?.status ?? "Upcoming")
      || values.get("description") !== (auction?.description ?? ""));
    if (!auction) return;
    const updated = [];
    for (const { name, label } of editorFields) {
      const before = String(fieldValue(name) ?? "");
      const after = String(values.get(name) ?? "");
      if (before === after) continue;
      const format = name === "reservePrice" ? (value: string) => value ? money.format(Number(value)) : ""
        : name === "auctionDate" ? (value: string) => value ? formatDate(value) : "" : (value: string) => value;
      updated.push({ label, before: format(before), after: format(after) });
    }
    const status = String(values.get("status") ?? "");
    if (status !== auction.status) updated.push({ label: "Status", before: auction.status, after: status });
    const description = String(values.get("description") ?? "");
    if (description !== (auction.description ?? "")) updated.push({ label: "Description", before: auction.description ?? "", after: description });
    setChanges(updated);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setFailure("");
    try {
      if (auction) await updateAuction(auction._id, data);
      else await createAuction(data);
      toast.success(auction ? "Auction updated." : "Auction created.");
      onSaved();
    } catch (error) {
      setFailure(documentError(error, "The auction couldn’t be saved. Try again."));
    } finally {
      setBusy(false);
    }
  }

  const title = auction ? "Edit auction" : "Create auction";
  return <AdminDialog title={title} className="admin-upload-dialog" dirty={dirty} busy={busy} onClose={close}>
    {closeEditor => <>
    <header className="admin-upload-dialog-heading"><h2 className="admin-page-title">{t(title)}</h2></header>
    <form className="admin-upload-dialog-form" onSubmit={save} onChange={event => checkChanges(event.currentTarget)}>
      <div className="admin-upload-dialog-fields">
        <fieldset disabled={busy} className="grid min-w-0 gap-3 sm:grid-cols-2">
          {editorFields.map(field => <label className="admin-field" key={field.name}><AdminFieldLabel required={"required" in field && field.required}>{field.label}</AdminFieldLabel>
            <input className="admin-control" name={field.name} type={"type" in field ? field.type : "text"}
              required={"required" in field && field.required} min={field.name === "reservePrice" ? 0 : undefined}
              step={field.name === "reservePrice" ? "0.01" : undefined}
              defaultValue={fieldValue(field.name)} />
          </label>)}
          <label className="admin-field"><AdminText text={"Status"} /><select defaultValue={auction?.status ?? "Upcoming"} name="status" className="admin-control" aria-describedby="auction-status-help">
            {statuses.map(status => <option key={status} value={status}>{t(status)}</option>)}
          </select><span id="auction-status-help" className="text-xs text-slate-600"><AdminText text={"Upcoming and Live auctions show as Completed after the auction date ends in India."} /></span></label>
          <label className="admin-field sm:col-span-2"><AdminText text={"Description"} /><textarea className="admin-control" name="description" defaultValue={auction?.description} rows={3} /></label>
        </fieldset>
        <AdminValueComparison changes={changes} />
      </div>
      <footer className={"admin-upload-dialog-footer" + (dirty ? " admin-mobile-save" : "")}>
        {failure && <p role="alert" className="w-full text-sm text-red-900">{failure}</p>}
        <div className="admin-header-actions">
          {dirty && <button type="button" className="admin-button admin-button-outline" disabled={busy} onClick={closeEditor}><AdminText text={"Cancel"} /></button>}
          <button type="submit" className="admin-button admin-button-primary" disabled={busy}><AdminText text={busy ? "Saving…" : auction ? "Save changes" : "Create auction"} /></button>
        </div>
      </footer>
    </form>
    </>}
  </AdminDialog>;
}

export function AdminAuctions() {
  const { t } = useAdminLanguage();
  const [params, setParams] = useSearchParams();
  const nextWeek = params.get("schedule") === "next-seven-days";
  function clearSchedule() {
    const next = new URLSearchParams(params);
    next.delete("schedule");
    setParams(next, { replace: true });
  }
  const [auctions, setAuctions] = useState<Auction[]>();
  const [notices, setNotices] = useState<DocumentVersion[]>();
  const [failure, setFailure] = useState(false);
  const [noticeFailure, setNoticeFailure] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [editor, setEditor] = useState<{ auction: Auction | null }>();
  const [details, setDetails] = useState<Auction>();
  const [savedStatus, setSavedStatus] = useAdminFilterValue<AuctionStatus | "">("auction-status", "", ["", ...statuses]);
  const [scheduleStatus, setScheduleStatus] = useState<AuctionStatus | "">("");
  const status = nextWeek ? scheduleStatus : savedStatus;
  const setStatus = nextWeek ? setScheduleStatus : setSavedStatus;
  const confirm = useAdminConfirm();

  useEffect(() => {
    let active = true;
    void getAuctions().then(({ data }) => {
      const rows = data.data ?? data;
      if (!Array.isArray(rows)) throw new Error("Unexpected auction response");
      if (active) {
        setAuctions(rows);
        setFailure(false);
      }
    }).catch(() => { if (active) setFailure(true); });
    return () => { active = false; };
  }, [attempt]);

  useEffect(() => {
    const controller = new AbortController();
    void getPublicDocuments("auction-notices", undefined, controller.signal).then(setNotices).catch(() => {
      if (!controller.signal.aborted) setNoticeFailure(true);
    });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (params.get("create") !== "1") return;
    setEditor({ auction: null });
    const remaining = new URLSearchParams(params);
    remaining.delete("create");
    setParams(remaining, { replace: true });
  }, [params, setParams]);

  const scheduled = (auctions ?? []).filter(item =>
    (!status || item.status === status) && (!nextWeek || isAuctionInNextSevenDays(item))).sort((a, b) => {
    const priority = statuses.indexOf(a.status) - statuses.indexOf(b.status);
    if (priority) return priority;
    return a.status === "Upcoming" ? a.auctionDate.localeCompare(b.auctionDate) : b.auctionDate.localeCompare(a.auctionDate);
  });
  const currentNotices = new Map<string, DocumentVersion>();
  for (const document of notices ?? []) {
    if (!document.subjectId) continue;
    const prior = currentNotices.get(document.subjectId);
    if (!prior || document.issueDate > prior.issueDate || (document.issueDate === prior.issueDate && document.version > prior.version)) {
      currentNotices.set(document.subjectId, document);
    }
  }
  const choices = (["", ...statuses] as const).map(value => ({
    value,
    label: value || "All",
  }));
  const list = useAdminRecords(scheduled, columns, {
    name: "auctions",
    activeFilters: [
      { label: "Auction status", value: t(status), remove: () => setStatus("") },
      { label: "Auction date", value: nextWeek ? t("Next 7 days") : "", remove: clearSchedule },
    ],
    clearExtraFilters: () => {
      setSavedStatus("");
      setScheduleStatus("");
      if (nextWeek) clearSchedule();
    },
    pageScope: nextWeek ? "upcoming-week" : "all-dates",
    filters: resetPage => <AdminListFilter label="Auction status" choices={choices} selected={status} onChange={value => { setStatus(value); resetPage(); }} />,
  });

  function remove(auction: Auction) {
    confirm({ name: auction.property, action: async () => {
      await deleteAuction(auction._id);
      setAuctions(current => current?.filter(item => item._id !== auction._id));
      toast.success("Auction deleted.");
    } });
  }

  return <div className="admin-page">
    <AdminPageHeader title={t("Auction Management")} description={<p><AdminText text={"Manage property listings, auction dates, and published notices."} /></p>} actions={<>
      <button type="button" className="admin-button admin-button-primary" onClick={() => setEditor({ auction: null })}><Plus size={17} aria-hidden="true" /> <AdminText text={"Add auction"} /></button>
      <Link to="/admin/document-verification?section=auction-notices&create=1" className="admin-button admin-button-outline"><FileText size={17} aria-hidden="true" /> <AdminText text={"Publish verified notice"} /></Link>
    </>} />

    {failure && <div className="admin-surface admin-dashboard-unavailable" role="status">
      <span><AdminText text={"Auctions couldn’t load."} /></span><button type="button" className="admin-button admin-button-outline" onClick={() => {
        setFailure(false);
        setAttempt(value => value + 1);
      }}><AdminText text={"Retry"} /></button>
    </div>}
    {!auctions ? (!failure && <AdminLoading label="Loading auctions" />) : <>
      <section className="admin-surface admin-directory" aria-label={t("Auction listings")}>
        {list.toolbar}
        {noticeFailure && <p className="px-4 pb-3 text-sm text-[var(--admin-muted)]" role="status"><AdminText text={"Published notices couldn’t load."} /></p>}
        {!list.rows.length ? <AdminEmptyState><AdminText text={"No auctions match the current filters."} /></AdminEmptyState> :
          <AdminTableScroll label="Auction listings table">
            <table className="admin-data-table admin-auction-table w-full">
              <thead><tr>
                {list.header("Property")}
                {list.header("Location")}
                {list.header("Auction date")}
                {list.header("Reserve price", "admin-table-number")}
                {list.header("Status")}
                <th scope="col" className="admin-table-actions"><AdminText text={"Actions"} /></th>
              </tr></thead>
              <tbody>{list.rows.map((auction, rowIndex) => {
                const notice = currentNotices.get(auction._id);
                return <tr key={auction._id}>
                  <th scope="row"><AdminRowLabel number={list.start + rowIndex + 1}>{auction.property}</AdminRowLabel></th>
                  <td className="admin-auction-address"><span className="admin-table-truncate" title={address(auction)}>{address(auction) || "—"}</span></td>
                  <td><time className="admin-auction-date" dateTime={auction.auctionDate}>
                    <CalendarDays size={16} aria-hidden="true" /> {formatDate(auction.auctionDate)}
                  </time></td>
                  <td className="admin-table-number"><strong>{auction.reservePrice !== "" && Number.isFinite(Number(auction.reservePrice)) ? money.format(Number(auction.reservePrice)) : "Unavailable"}</strong></td>
                  <td><span className="admin-status" data-status={auction.status.toLowerCase()}>{t(auction.status)}</span></td>
                  <td className="admin-table-actions">
                      <Dropdown.Root modal={false}>
                        <Dropdown.Trigger type="button" className="admin-icon-button admin-record-icon" aria-label={"More actions for " + auction.property}>
                          <MoreHorizontal size={18} aria-hidden="true" />
                        </Dropdown.Trigger>
                        <Dropdown.Portal><Dropdown.Content className="admin-theme admin-menu" align="end" sideOffset={6}>
                          <Dropdown.Item onSelect={() => window.requestAnimationFrame(() => setDetails(auction))}>
                            <AdminText text={"View details"} /> <Eye size={15} aria-hidden="true" />
                          </Dropdown.Item>
                          <Dropdown.Item onSelect={() => window.requestAnimationFrame(() => setEditor({ auction }))}>
                            <AdminText text={"Edit"} /> <Edit size={15} aria-hidden="true" />
                          </Dropdown.Item>
                          <Dropdown.Item asChild>
                            <Link to={"/auctions#auction-" + encodeURIComponent(auction._id)} target="_blank" rel="noopener noreferrer">
                              <AdminText text={"View public listing"} /> <ExternalLink size={15} aria-hidden="true" /><span className="sr-only"> <AdminText text={"(opens in a new tab)"} /></span>
                            </Link>
                          </Dropdown.Item>
                          {notice && <Dropdown.Item asChild>
                            <a href={notice.fileUrl} target="_blank" rel="noopener noreferrer">
                              <AdminText text={"View notice PDF"} /> <FileText size={15} aria-hidden="true" /><span className="sr-only"> <AdminText text={"(opens in a new tab)"} /></span>
                            </a>
                          </Dropdown.Item>}
                          <Dropdown.Separator className="admin-menu-divider" />
                          <Dropdown.Item onSelect={() => window.requestAnimationFrame(() => remove(auction))}>
                            <AdminText text={"Delete"} /> <Trash2 size={15} aria-hidden="true" />
                          </Dropdown.Item>
                        </Dropdown.Content></Dropdown.Portal>
                      </Dropdown.Root>
                  </td>
                </tr>;
              })}</tbody>
            </table>
          </AdminTableScroll>}
        {list.pagination}
      </section>
    </>}
    {details && <AdminDialog title={details.property} onClose={() => setDetails(undefined)}>
      <div className="grid gap-4 p-5 pr-14">
        <h2 className="admin-page-title">{details.property}</h2>
        <dl className="grid gap-4 sm:grid-cols-2">
          {[
            ["Property type", details.propertyType],
            ["Size", details.area],
            ["Location", address(details)],
            ["Auction date", formatDate(details.auctionDate)],
            ["Status", t(details.status)],
            ["Description", details.description],
          ].map(([label, value]) => <div key={label} className={label === "Description" ? "sm:col-span-2" : undefined}>
            <dt className="font-semibold">{t(label!)}</dt>
            <dd className="whitespace-pre-wrap break-words text-[var(--admin-muted)]">{value || "—"}</dd>
          </div>)}
        </dl>
      </div>
    </AdminDialog>}
    {editor && <AuctionEditor auction={editor.auction} close={() => setEditor(undefined)} onSaved={() => {
      setEditor(undefined);
      setAttempt(value => value + 1);
    }} />}
  </div>;
}
