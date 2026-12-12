import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

export function useAdminBulkStatus<Status extends string>({ rows, statuses, rowName, update, onUpdated }: {
  rows: { _id: string; status: string }[];
  statuses: readonly Status[];
  rowName: string;
  update: (id: string, status: Status) => Promise<unknown>;
  onUpdated: (ids: Set<string>, status: Status) => void;
}) {
  const [selection, setSelection] = useState<string[]>([]);
  const [nextStatus, setNextStatus] = useState<Status | "">("");
  const [busy, setBusy] = useState(false);
  const pageIds = rows.map(row => row._id);
  const selectedIds = selection.filter(id => pageIds.includes(id));
  const allSelected = pageIds.length > 0 && selectedIds.length === pageIds.length;

  useEffect(() => {
    if (selectedIds.length !== selection.length) setSelection(selectedIds);
  }, [selectedIds, selection.length]);

  async function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!nextStatus || !selectedIds.length || busy) return;
    const status = nextStatus;
    const updates = rows.filter(row => selectedIds.includes(row._id) && row.status !== status);
    if (!updates.length) {
      toast.info(`The selected ${rowName} already have this status.`);
      return;
    }

    setBusy(true);
    try {
      const results = await Promise.allSettled(updates.map(async row => {
        await update(row._id, status);
        return row._id;
      }));
      const updated = new Set(results.flatMap(result => result.status === "fulfilled" ? [result.value] : []));
      const failed = updates.filter(row => !updated.has(row._id));
      if (updated.size) {
        onUpdated(updated, status);
        window.dispatchEvent(new Event("admin-queues-updated"));
        toast.success(`${updated.size} updated.`);
      }
      setSelection(failed.map(row => row._id));
      if (failed.length) toast.error(`${failed.length} could not be updated. Try again.`);
      else setNextStatus("");
    } finally {
      setBusy(false);
    }
  }

  return {
    busy,
    selectAll: <input type="checkbox" className="admin-row-checkbox" checked={allSelected} disabled={busy || !pageIds.length}
      aria-label={`Select all ${rowName} on this page`}
      ref={input => { if (input) input.indeterminate = selectedIds.length > 0 && !allSelected; }}
      onChange={event => setSelection(event.target.checked ? pageIds : [])} />,
    checkbox: (id: string, label: string) => <input type="checkbox" className="admin-row-checkbox"
      aria-label={`Select ${label}`} checked={selectedIds.includes(id)} disabled={busy}
      onChange={event => setSelection(event.target.checked ? [...selectedIds, id] : selectedIds.filter(value => value !== id))} />,
    toolbar: selectedIds.length > 0 && <form className="admin-bulk-status" onSubmit={apply}>
      <span role="status">{selectedIds.length} selected on this page</span>
      <label className="admin-field">Change selected status
        <select className="admin-control" value={nextStatus} disabled={busy} onChange={event => setNextStatus(event.target.value as Status | "")}>
          <option value="">Choose a status</option>
          {statuses.map(status => <option key={status}>{status}</option>)}
        </select>
      </label>
      <button type="submit" className="admin-button admin-button-primary" disabled={busy || !nextStatus}>
        {busy ? "Updating…" : "Apply to selected"}
      </button>
      <button type="button" className="admin-button admin-button-outline" disabled={busy} onClick={() => setSelection([])}>Clear selection</button>
    </form>,
  };
}
