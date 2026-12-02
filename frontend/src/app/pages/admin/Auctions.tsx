import { useAdminFilterValue } from "../../components/admin/AdminFilterState";
import { useEffect, useState, type FormEvent } from "react";
import { CalendarDays, ExternalLink, FileText, Plus } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { AdminDialog, AdminEmptyState, AdminLoading, AdminPageHeader, useAdminConfirm } from "../../components/admin/AdminPrimitives";
import { useAdminRecords } from "../../components/admin/AdminRecords";
import { createAuction, deleteAuction, getAuctions, updateAuction } from "../../../services/auctionService";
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
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");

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
    <header className="admin-upload-dialog-heading"><h2 className="admin-page-title">{title}</h2></header>
    <form className="admin-upload-dialog-form" onSubmit={save} onChange={() => setDirty(true)}>
      <div className="admin-upload-dialog-fields">
        <fieldset disabled={busy} className="grid min-w-0 gap-3 sm:grid-cols-2">
          {editorFields.map(field => <label className="admin-field" key={field.name}>{field.label}
            <input className="admin-control" name={field.name} type={"type" in field ? field.type : "text"}
              required={"required" in field && field.required} min={field.name === "reservePrice" ? 0 : undefined}
              step={field.name === "reservePrice" ? "0.01" : undefined}
              defaultValue={field.name === "auctionDate" ? auction?.auctionDate?.split("T")[0] : auction?.[field.name]} />
          </label>)}
          <label className="admin-field">Status<select defaultValue={auction?.status ?? "Upcoming"} name="status" className="admin-control">
            {statuses.map(status => <option key={status}>{status}</option>)}
          </select></label>
          <label className="admin-field sm:col-span-2">Description<textarea className="admin-control" name="description" defaultValue={auction?.description} rows={3} /></label>
        </fieldset>
      </div>
      <footer className="admin-upload-dialog-footer">
        {failure && <p role="alert" className="w-full text-sm text-red-900">{failure}</p>}
        <button type="submit" className="admin-button admin-button-primary" disabled={busy}>{busy ? "Saving…" : auction ? "Save changes" : "Create auction"}</button>
      </footer>
    </form>
  </AdminDialog>;
}

export function AdminAuctions() {
  const [params, setParams] = useSearchParams();
  const [auctions, setAuctions] = useState<Auction[]>();
  const [notices, setNotices] = useState<DocumentVersion[]>();
  const [failure, setFailure] = useState(false);
  const [noticeFailure, setNoticeFailure] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [editor, setEditor] = useState<{ auction: Auction | null }>();
  const [status, setStatus] = useAdminFilterValue<AuctionStatus | "">("auction-status", "", ["", ...statuses]);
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

  const scheduled = [...(auctions ?? [])].filter(item => !status || item.status === status).sort((a, b) => {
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
  const list = useAdminRecords(scheduled, columns, { name: "auctions" });

  function remove(auction: Auction) {
    confirm({ name: auction.property, action: async () => {
      await deleteAuction(auction._id);
      setAuctions(current => current?.filter(item => item._id !== auction._id));
      toast.success("Auction deleted.");
    } });
  }

  return <div className="admin-page">
    <AdminPageHeader title="Auction Management" description={<p>Manage property listings, auction dates, and published notices.</p>} actions={<>
      <button type="button" className="admin-button admin-button-primary" onClick={() => setEditor({ auction: null })}><Plus size={17} aria-hidden="true" /> Add auction</button>
      <Link to="/admin/document-verification?section=auction-notices&create=1" className="admin-button admin-button-outline"><FileText size={17} aria-hidden="true" /> Publish verified notice</Link>
    </>} />

    {failure && <div className="admin-surface admin-dashboard-unavailable" role="status">
      <span>Auctions couldn’t load.</span><button type="button" className="admin-button admin-button-outline" onClick={() => {
        setFailure(false);
        setAttempt(value => value + 1);
      }}>Retry</button>
    </div>}
    {!auctions ? (!failure && <AdminLoading label="Loading auctions" />) : <>
      <section className="admin-surface" aria-label="Auction listings">
      <div className="admin-auction-filters admin-header-actions" role="group" aria-label="Filter auctions by status">
        {(["", ...statuses] as const).map(value => <button key={value} type="button"
          className={"admin-button " + (status === value ? "admin-button-primary" : "admin-button-outline")}
          aria-pressed={status === value} onClick={() => { setStatus(value); list.resetPage(); }}>
          {value || "All auctions"} <span className="text-xs">{value ? auctions.filter(item => item.status === value).length : auctions.length}</span>
        </button>)}
      </div>
      {list.toolbar}
        {!list.rows.length ? <AdminEmptyState>No auctions match the current filters.</AdminEmptyState> :
          <table role="table" className="admin-table-cards admin-data-table admin-auction-table w-full">
            <thead role="rowgroup"><tr role="row"><th scope="col">Property</th><th scope="col">Status</th><th scope="col">Auction date</th><th scope="col">Reserve price</th><th scope="col">Actions</th></tr></thead>
            <tbody role="rowgroup">{list.rows.map(auction => {
              const notice = currentNotices.get(auction._id);
              return <tr key={auction._id} role="row">
                <td role="cell" data-label="Property"><strong>{auction.property}</strong></td>
                <td role="cell" data-label="Status"><span className="admin-status" data-status={auction.status.toLowerCase()}>{auction.status}</span></td>
                <td role="cell" data-label="Auction date"><time className="admin-auction-date" dateTime={auction.auctionDate}>
                  <CalendarDays size={16} aria-hidden="true" /> {formatDate(auction.auctionDate)}
                </time></td>
                <td role="cell" data-label="Reserve price"><strong>{auction.reservePrice !== "" && Number.isFinite(Number(auction.reservePrice)) ? money.format(Number(auction.reservePrice)) : "Unavailable"}</strong></td>
                <td role="cell" data-label="Actions">
                  <div className="admin-header-actions">
                    <button type="button" className="admin-button admin-button-outline" onClick={() => setEditor({ auction })}>Edit<span className="sr-only"> {auction.property}</span></button>
                    <Link to={"/auctions#auction-" + encodeURIComponent(auction._id)} target="_blank" rel="noopener noreferrer" className="admin-button admin-button-outline">
                      View public listing <ExternalLink size={14} aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span>
                    </Link>
                  </div>
                  <details className="admin-archive-details mt-1">
                    <summary>Details<span className="sr-only"> for {auction.property}</span></summary>
                    <dl className="space-y-1 mb-3">
                      <div><dt className="font-semibold">Address</dt><dd>{address(auction)}</dd></div>
                      <div><dt className="font-semibold">Property type and size</dt><dd>{[auction.propertyType, auction.area].filter(Boolean).join(" · ")}</dd></div>
                      {auction.description && <div><dt className="font-semibold">Description</dt><dd>{auction.description}</dd></div>}
                    </dl>
                    <div className="admin-header-actions">
                      {notice && <a href={notice.fileUrl} target="_blank" rel="noopener noreferrer" className="admin-button admin-button-outline">
                        <FileText size={16} aria-hidden="true" /> View notice PDF <span className="sr-only">(opens in a new tab)</span>
                      </a>}
                      <button type="button" className="admin-button admin-button-outline" onClick={() => remove(auction)}>Delete auction</button>
                    </div>
                    {noticeFailure && <p className="mt-2">Published notices couldn’t load.</p>}
                  </details>
                </td>
              </tr>;
            })}</tbody>
          </table>}
      {list.pagination}
      </section>
    </>}
    {editor && <AuctionEditor auction={editor.auction} close={() => setEditor(undefined)} onSaved={() => {
      setEditor(undefined);
      setAttempt(value => value + 1);
    }} />}
  </div>;
}
