import { AdminText, useAdminLanguage } from "../../components/admin/AdminLanguage";
import { useAdminFilterParams, useAdminFilterValue } from "../../components/admin/AdminFilterState";
import { AdminDialog, AdminEmptyState, AdminLoading, AdminPageHeader, AdminRecordMenu, AdminTableScroll } from "../../components/admin/AdminPrimitives";
import { useEffect, useRef, useState } from "react";
import { Check, Copy, Mail, Phone, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { AdminListFilter, useAdminRecords, AdminRowLabel, openAdminRecordRow } from "../../components/admin/AdminRecords";
import { useAdminBulkStatus } from "../../components/admin/AdminBulkStatus";
import { activityDateFormat } from "../../components/admin/AdminWorkflow";
import { documentError } from "../../../services/documentProofService";
import { getContacts, updateContactNote, updateContactStatus } from "../../../services/contactService";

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
  internalNote?: string;
  lastHandledAt?: string;
  lastHandledBy?: string;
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
  const heading = useRef<HTMLHeadingElement>(null);
  const [saving, setSaving] = useState(false);
  const { t } = useAdminLanguage();
  const [noteDraft, setNoteDraft] = useState(contact.internalNote ?? "");
  const noteDirty = noteDraft !== (contact.internalNote ?? "");
  async function updateStatus() {
    const status = contact.status === "Completed" ? "Pending" : "Completed";
    if (saving) return;
    setSaving(true);
    try {
      const { data } = await updateContactStatus(contact._id, status);
      onUpdated({ ...contact, status, ...data.data });
      toast.success(t(status === "Completed" ? "Enquiry completed." : "Enquiry reopened."));
      window.dispatchEvent(new Event("admin-queues-updated"));
    } catch {
      toast.error(t("Couldn’t update the enquiry. Try again."));
    } finally {
      setSaving(false);
    }
  }
  async function saveNote() {
    if (saving || !noteDirty) return;
    setSaving(true);
    try {
      const { data } = await updateContactNote(contact._id, noteDraft);
      onUpdated({ ...contact, ...data.data });
      setNoteDraft(data.data.internalNote);
      toast.success(t("Internal note saved."));
    } catch (error) {
      toast.error(t(documentError(error, "The internal note could not be saved.")));
    } finally {
      setSaving(false);
    }
  }
  async function copy(value: string, label: string) {
    try { await navigator.clipboard.writeText(value); toast.success(t("{label} copied.", { label: t(label) })); }
    catch { toast.error(t("Couldn’t copy. Select and copy the text.")); }
  }
  const subject = contact.subject || "Contact enquiry";
  const phone = contact.phone?.replace(/[^\d+]/g, "");
  const completed = contact.status === "Completed";
  return <AdminDialog title={subject} onClose={onClose} initialFocus={heading} className="admin-enquiry-dialog" busy={saving} dirty={noteDirty}>
    <header className="admin-enquiry-heading">
      <div className="admin-enquiry-title">
        <h2 ref={heading} tabIndex={-1}>{subject}</h2>
        <span className="admin-status" data-status={contact.status.toLowerCase()}>{t(contact.status)}</span>
      </div>
      <p className="admin-enquiry-meta">
        <strong>{contact.name}</strong>
        <time dateTime={contact.createdAt}>{dateText(contact.createdAt)}</time>
        {contact.requestType && <span>{contact.requestType}</span>}
      </p>
    </header>
    <div className="admin-enquiry-body">
      <section aria-labelledby="enquiry-message-title">
        <h3 id="enquiry-message-title"><AdminText text={"Message"} /></h3>
        <p className="admin-enquiry-message">{contact.message || "No message included."}</p>
      </section>
      {(contact.email || contact.phone) && <section aria-labelledby="enquiry-contact-title">
        <h3 id="enquiry-contact-title"><AdminText text={"Contact details"} /></h3>
        <dl className="admin-enquiry-contact">
          {contact.email && <div>
            <dt><Mail size={16} aria-hidden="true" /> <AdminText text={"Email"} /></dt>
            <dd>
              <a className="admin-directory-link" href={"mailto:" + contact.email}>{contact.email}</a>
              <button type="button" className="admin-button admin-button-outline" aria-label={t("Copy email address")} onClick={() => void copy(contact.email, "Email address")}><Copy size={15} aria-hidden="true" /> <AdminText text={"Copy"} /></button>
            </dd>
          </div>}
          {contact.phone && <div>
            <dt><Phone size={16} aria-hidden="true" /> <AdminText text={"Phone"} /></dt>
            <dd>
              {phone ? <a className="admin-directory-link" href={"tel:" + phone}>{contact.phone}</a> : <span>{contact.phone}</span>}
              <button type="button" className="admin-button admin-button-outline" aria-label={t("Copy phone number")} onClick={() => void copy(contact.phone, "Phone number")}><Copy size={15} aria-hidden="true" /> <AdminText text={"Copy"} /></button>
            </dd>
          </div>}
        </dl>
      </section>}
      <section aria-labelledby="enquiry-note-title">
        <h3 id="enquiry-note-title"><AdminText text={"Internal note"} /></h3>
        {contact.lastHandledAt && <p className="admin-work-meta">
          <AdminText text={"Last handled by"} /> {contact.lastHandledBy || "Administrator"} · {activityDateFormat.format(new Date(contact.lastHandledAt))}
        </p>}
        <textarea rows={3} maxLength={1000} aria-labelledby="enquiry-note-title" className="admin-control" placeholder={t("Add a handover note")}
          value={noteDraft} disabled={saving} onChange={event => setNoteDraft(event.target.value)} />
      </section>
    </div>
    <footer className="admin-enquiry-actions">
      {noteDirty ? <div className="admin-header-actions admin-enquiry-note-actions">
        <button type="button" className="admin-button admin-button-outline" disabled={saving} onClick={() => setNoteDraft(contact.internalNote ?? "")}><AdminText text={"Cancel"} /></button>
        <button type="button" className="admin-button admin-button-primary" disabled={saving} onClick={() => void saveNote()}><AdminText text={saving ? "Saving…" : "Save note"} /></button>
      </div> : <>
      {(contact.email || phone) && <div className="admin-header-actions">
        {contact.email && <a className="admin-button admin-button-outline" href={"mailto:" + contact.email + "?subject=" + encodeURIComponent("Re: " + subject)}><Mail size={16} aria-hidden="true" /> <AdminText text={"Reply by email"} /></a>}
        {phone && <a className="admin-button admin-button-outline" href={"tel:" + phone}><Phone size={16} aria-hidden="true" /> <AdminText text={"Call"} /></a>}
      </div>}
      <button type="button" className="admin-button admin-button-primary" disabled={saving} onClick={() => void updateStatus()}>
        {!saving && (completed ? <RotateCcw size={16} aria-hidden="true" /> : <Check size={17} aria-hidden="true" />)}
        {saving ? "Updating…" : t(completed ? "Reopen enquiry" : "Mark as completed")}
      </button>
      </>}
    </footer>
  </AdminDialog>;
}

export function Contacts() {
  const { t } = useAdminLanguage();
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
    activeFilters: [
      { label: "Enquiry status", value: t(status), remove: () => setParam("status", "") },
      { label: "Request type", value: t(requestType), remove: () => setRequestType("") },
      { label: "Received date", value: selectedDate, remove: () => setSelectedDate("") },
    ],
    clearExtraFilters: () => { setParam("status", ""); setRequestType(""); setSelectedDate(""); },
    filters: resetPage => <>
      <AdminListFilter label="Enquiry status" choices={options} selected={status} onChange={value => { setParam("status", value); resetPage(); }} />
      <AdminListFilter label="Request type" selected={requestType} onChange={value => { setRequestType(value); resetPage(); }}
        choices={[
          { value: "", label: "All" },
          ...(requestType && !types.includes(requestType) ? [{ value: requestType, label: requestType }] : []),
          ...types.map(value => ({ value, label: value })),
        ]} />
      <label className="admin-field"><AdminText text={"Received date"} /><input type="date" className="admin-control" value={selectedDate} onChange={event => { setSelectedDate(event.target.value); resetPage(); }} /></label>
    </>,
  });
  const bulk = useAdminBulkStatus({
    rows: list.rows, rowName: "enquiries", statuses,
    update: (id, next) => updateContactStatus(id, next).then(({ data }) => data.data as Contact),
    onUpdated: (updates, next) => setContacts(current => current?.map(row => updates.has(row._id) ? { ...row, status: next, ...updates.get(row._id) } : row)),
  });
  return <div className="admin-page admin-queue-page">
    <AdminPageHeader title={t("Contact Enquiries")} description={<p><AdminText text={"Read and respond to incoming messages."} /></p>} />
    {failure ? <div className="admin-surface p-4 space-y-2"><p role="alert"><AdminText text={"Enquiries could not load."} /></p><button type="button" className="admin-button admin-button-outline" onClick={() => { setFailure(false); setAttempt(value => value + 1); }}><AdminText text={"Retry"} /></button></div>
      : !contacts ? <AdminLoading label="Loading enquiries" /> : <section className="admin-surface admin-directory" aria-label={t("Enquiry inbox")}>
        {list.toolbar}
        {bulk.toolbar}
        {!list.rows.length ? <AdminEmptyState><AdminText text={contacts.length ? "No enquiries match the current filters." : "No enquiries yet."} /></AdminEmptyState> :
          <AdminTableScroll label="Enquiries table"><table role="table" className="admin-scroll-table w-full admin-data-table admin-enquiry-table">
            <thead role="rowgroup"><tr role="row">
              <th scope="col" className="admin-selection-cell">{bulk.selectAll}</th>
              {list.header("Subject", "admin-enquiry-subject-col")}
              {list.header("Sender")}
              {list.header("Request type")}
              {list.header("Received", "admin-enquiry-date-col")}
              {list.header("Status", "admin-enquiry-status-col")}
              <th scope="col" className="admin-queue-actions"><AdminText text={"Actions"} /></th>
            </tr></thead>
            <tbody role="rowgroup">{list.rows.map((contact, rowIndex) => {
              const open = () => setParam("id", contact._id);
              const subject = contact.subject || t("Contact enquiry");
              return <tr role="row" key={contact._id} className="admin-openable-row" onClick={event => openAdminRecordRow(event, open)}>
              <td role="cell" className="admin-selection-cell">{bulk.checkbox(contact._id, contact.subject || contact.name)}</td>
              <td role="cell"><AdminRowLabel number={list.start + rowIndex + 1}>
                <button type="button" className="admin-record-open admin-enquiry-text" title={subject} onClick={open}>{subject}</button>
              </AdminRowLabel></td>
              <td role="cell" data-label="Sender"><span className="admin-enquiry-text" title={contact.name}>{contact.name}</span></td>
              <td role="cell" data-label="Request type"><span className="admin-enquiry-text" title={contact.requestType || undefined}>{contact.requestType || "—"}</span></td>
              <td role="cell" data-label="Received">{dateText(contact.createdAt)}</td>
              <td role="cell" data-label="Status"><span className="admin-status" data-status={contact.status.toLowerCase()}>{t(contact.status)}</span></td>
              <td role="cell" className="admin-queue-actions">
                <AdminRecordMenu name={contact.subject || contact.name} disabled={bulk.busy}
                  onView={open} />
              </td>
            </tr>;
            })}</tbody>
          </table></AdminTableScroll>}
        {list.pagination}
      </section>}
    {selected && <EnquiryDetails key={selected._id} contact={selected} onClose={() => setParam("id", "")}
      onUpdated={updated => setContacts(current => current?.map(contact => contact._id === updated._id ? updated : contact))} />}
  </div>;
}
