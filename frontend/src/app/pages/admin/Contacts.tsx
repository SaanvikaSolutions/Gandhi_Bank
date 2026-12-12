import { useAdminFilterParams, useAdminFilterValue } from "../../components/admin/AdminFilterState";
import { AdminDialog, AdminEmptyState, AdminLoading, AdminPageHeader, AdminTableScroll } from "../../components/admin/AdminPrimitives";
import { useEffect, useState } from "react";
import { Mail, Phone } from "lucide-react";
import { toast } from "sonner";
import { AdminListFilter, useAdminRecords, AdminRowLabel } from "../../components/admin/AdminRecords";
import { useAdminBulkStatus } from "../../components/admin/AdminBulkStatus";
import { getContacts, updateContactStatus } from "../../../services/contactService";

export interface Contact {
  _id: string;
  name: string;
  email: string;
  phone: string;
  requestType?: string;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
}

const statuses = ["Pending", "Completed"] as const;
const receivedDay = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", timeZone: "Asia/Kolkata" });
const dateFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" });
function dateText(date: string) {
  const value = new Date(date);
  return Number.isFinite(value.getTime()) ? dateFormat.format(value) : "Date unavailable";
}

const columns = [
  { label: "Sender", read: (row: Contact) => row.name },
  { label: "Email", read: (row: Contact) => row.email },
  { label: "Phone", read: (row: Contact) => row.phone },
  { label: "Subject", read: (row: Contact) => row.subject },
  { label: "Request type", read: (row: Contact) => row.requestType },
  { label: "Received", read: (row: Contact) => row.createdAt },
  { label: "Status", read: (row: Contact) => row.status },
];

export function EnquiryDetails({ contact, onClose, onUpdated }: { contact: Contact; onClose: () => void; onUpdated: (contact: Contact) => void }) {
  const [saving, setSaving] = useState(false);
  async function updateStatus() {
    const status = contact.status === "Completed" ? "Pending" : "Completed";
    if (saving) return;
    setSaving(true);
    try {
      await updateContactStatus(contact._id, status);
      onUpdated({ ...contact, status });
      toast.success(status === "Completed" ? "Enquiry completed." : "Enquiry reopened.");
      window.dispatchEvent(new Event("admin-queues-updated"));
    } catch {
      toast.error("Couldn’t update the enquiry. Try again.");
    } finally {
      setSaving(false);
    }
  }
  async function copy(value: string, label: string) {
    try { await navigator.clipboard.writeText(value); toast.success(label + " copied."); }
    catch { toast.error("Couldn’t copy. Select and copy the text."); }
  }
  const subject = contact.subject || "Contact enquiry";
  const phone = contact.phone?.replace(/[^\d+]/g, "");
  return <AdminDialog title={subject} onClose={onClose} variant="sheet" className="admin-enquiry-sheet" busy={saving}>
    <div className="admin-enquiry-layout">
      <div className="admin-enquiry-body">
        <header className="space-y-1 pr-12">
          <span className="admin-status" data-status={contact.status.toLowerCase()}>{contact.status}</span>
          <h2 className="admin-page-title break-words">{subject}</h2>
          <p>{contact.name} &middot; {dateText(contact.createdAt)}</p>
          {contact.requestType && <p className="text-sm text-[var(--admin-muted)]">{contact.requestType}</p>}
        </header>
        <div className="admin-surface p-4 whitespace-pre-wrap break-words">{contact.message}</div>
        <dl className="space-y-3 text-sm">
          {contact.email && <div><dt className="font-semibold">Email</dt><dd className="admin-header-actions">
            <a className="admin-directory-link" href={"mailto:" + contact.email}>{contact.email}</a>
            <button type="button" className="admin-button admin-button-outline" onClick={() => void copy(contact.email, "Email address")}>Copy email</button>
          </dd></div>}
          {contact.phone && <div><dt className="font-semibold">Phone</dt><dd className="admin-header-actions">
            <span>{contact.phone}</span><button type="button" className="admin-button admin-button-outline" onClick={() => void copy(contact.phone, "Phone number")}>Copy phone</button>
          </dd></div>}
        </dl>
      </div>
      <footer className="admin-enquiry-actions admin-header-actions">
        {contact.email && <a className="admin-button admin-button-outline" href={"mailto:" + contact.email + "?subject=" + encodeURIComponent("Re: " + subject)}><Mail size={16} aria-hidden="true" /> Reply by email</a>}
        {phone && <a className="admin-button admin-button-outline" href={"tel:" + phone}><Phone size={16} aria-hidden="true" /> Call</a>}
        <button type="button" className="admin-button admin-button-primary" disabled={saving} onClick={() => void updateStatus()}>
          {saving ? "Updating..." : contact.status === "Completed" ? "Reopen enquiry" : "Mark as completed"}
        </button>
      </footer>
    </div>
  </AdminDialog>;
}

export function Contacts() {
  const [contacts, setContacts] = useState<Contact[]>();
  const [selectedDate, setSelectedDate] = useAdminFilterValue<string>("received-date", "");
  const [requestType, setRequestType] = useAdminFilterValue<string>("request-type", "");
  const [params, setParams] = useAdminFilterParams();
  const [failure, setFailure] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const status = statuses.find(value => value === params.get("status")) ?? "";
  const selected = contacts?.find(contact => contact._id === params.get("id"));

  useEffect(() => {
    let active = true;
    void getContacts().then(({ data }) => {
      const list = data.data ?? data;
      if (!Array.isArray(list)) throw new Error("Invalid response");
      if (active) setContacts(list);
    }).catch(() => { if (active) setFailure(true); });
    return () => { active = false; };
  }, [attempt]);

  function setParam(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  }

  const types = [...new Set((contacts ?? []).flatMap(contact => contact.requestType ? [contact.requestType] : []))].sort();
  const matching = (contacts ?? []).filter(contact =>
    (!requestType || contact.requestType === requestType) &&
    (!selectedDate || (Number.isFinite(Date.parse(contact.createdAt)) && receivedDay.format(new Date(contact.createdAt)) === selectedDate)));
  const options = [
    { value: "", label: "All" },
    ...statuses.map(value => ({ value, label: value })),
  ];
  const list = useAdminRecords(matching.filter(contact => !status || contact.status === status), columns, {
    name: "contact-enquiries", searchLabel: "Search enquiries",
    filters: resetPage => <>
      <AdminListFilter label="Enquiry status" choices={options} selected={status} onChange={value => { setParam("status", value); resetPage(); }} />
      <AdminListFilter label="Request type" selected={requestType} onChange={value => { setRequestType(value); resetPage(); }}
        choices={[
          { value: "", label: "All" },
          ...(requestType && !types.includes(requestType) ? [{ value: requestType, label: requestType }] : []),
          ...types.map(value => ({ value, label: value })),
        ]} />
      <label className="admin-field">Received date<input type="date" className="admin-control" value={selectedDate} onChange={event => { setSelectedDate(event.target.value); resetPage(); }} /></label>
    </>,
  });
  const bulk = useAdminBulkStatus({
    rows: list.rows, rowName: "enquiries", statuses, update: updateContactStatus,
    onUpdated: (ids, next) => setContacts(current => current?.map(row => ids.has(row._id) ? { ...row, status: next } : row)),
  });
  return <div className="admin-page">
    <AdminPageHeader title="Contact Enquiries" description={<p>Read and respond to incoming messages.</p>} />
    {failure ? <div className="admin-surface p-4 space-y-2"><p role="alert">Enquiries could not load.</p><button type="button" className="admin-button admin-button-outline" onClick={() => { setFailure(false); setAttempt(value => value + 1); }}>Retry</button></div>
      : !contacts ? <AdminLoading label="Loading enquiries" /> : <section className="admin-surface admin-directory" aria-label="Enquiry inbox">
        {list.toolbar}
        {bulk.toolbar}
        {!list.rows.length ? <AdminEmptyState>{contacts.length ? "No enquiries match the current filters." : "No enquiries yet."}</AdminEmptyState> :
          <AdminTableScroll label="Enquiries table"><table role="table" className="admin-scroll-table w-full admin-data-table admin-enquiry-table">
            <thead role="rowgroup"><tr role="row"><th scope="col" className="admin-selection-cell">{bulk.selectAll}</th><th scope="col">Subject</th><th scope="col">Sender</th><th scope="col">Received</th><th scope="col">Status</th></tr></thead>
            <tbody role="rowgroup">{list.rows.map((contact, rowIndex) => <tr role="row" key={contact._id}>
              <td role="cell" className="admin-selection-cell">{bulk.checkbox(contact._id, contact.subject || contact.name)}</td>
              <td role="cell"><AdminRowLabel number={list.start + rowIndex + 1}>
                <button type="button" className="admin-queue-open" disabled={bulk.busy} onClick={() => setParam("id", contact._id)}>
                  <span className="sr-only">Open enquiry </span>{contact.subject || "Contact enquiry"}
                </button>
                {contact.requestType && <p className="text-xs text-[var(--admin-muted)]">{contact.requestType}</p>}
                {contact.message && <p className="admin-enquiry-snippet mt-1 text-sm text-[var(--admin-muted)]" title={contact.subject}>{contact.message}</p>}
              </AdminRowLabel></td>
              <td role="cell" data-label="Sender">{contact.name}</td><td role="cell" data-label="Received">{dateText(contact.createdAt)}</td>
              <td role="cell" data-label="Status"><span className="admin-status" data-status={contact.status.toLowerCase()}>{contact.status}</span></td>
            </tr>)}</tbody>
          </table></AdminTableScroll>}
        {list.pagination}
      </section>}
    {selected && <EnquiryDetails contact={selected} onClose={() => setParam("id", "")}
      onUpdated={updated => setContacts(current => current?.map(contact => contact._id === updated._id ? updated : contact))} />}
  </div>;
}
