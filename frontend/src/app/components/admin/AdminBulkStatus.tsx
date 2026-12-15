import { AdminText, useAdminLanguage } from "./AdminLanguage";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Check, X } from "lucide-react";
import { toast } from "sonner";
import { useAdminConfirm } from "./AdminPrimitives";

export function useAdminBulkStatus<Status extends string, Result>({ rows, statuses, rowName, update, onUpdated, confirmRejection }: {
  rows: { _id: string; status: string }[];
  statuses: readonly Status[];
  rowName: string;
  confirmRejection?: boolean;
  update: (id: string, status: Status) => Promise<Result>;
  onUpdated: (results: Map<string, Awaited<Result>>, status: Status) => void;
}) {
  const { t } = useAdminLanguage();
  const confirm = useAdminConfirm();
  const [selection, setSelection] = useState<string[]>([]);
  const [nextStatus, setNextStatus] = useState<Status | "">("");
  const [busy, setBusy] = useState(false);
  const selectAllRef = useRef<HTMLInputElement | null>(null);
  const pageIds = rows.map(row => row._id);
  const selectedIds = selection.filter(id => pageIds.includes(id));
  const allSelected = pageIds.length > 0 && selectedIds.length === pageIds.length;

  useEffect(() => {
    if (selectedIds.length !== selection.length) setSelection(selectedIds);
  }, [selectedIds, selection.length]);

  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!nextStatus || !selectedIds.length || busy) return;
    const status = nextStatus;
    const updates = rows.filter(row => selectedIds.includes(row._id) && row.status !== status);
    if (!updates.length) {
      toast.info(t("The selected records already have this status."));
      return;
    }

    if (confirmRejection && status === "Rejected") {
      confirm({
        title: t(updates.length === 1 ? "Reject this applicant?" : "Reject {count} applicants?", { count: updates.length }),
        description: t("Rejection is final. The hiring stage cannot be changed afterward."),
        confirmLabel: t("Confirm rejection"),
        busyLabel: t("Updating…"),
        action: () => applyUpdates(updates, status),
      });
      return;
    }
    void applyUpdates(updates, status);
  }

  async function applyUpdates(updates: typeof rows, status: Status) {
    setBusy(true);
    try {
      const results = await Promise.allSettled(updates.map(async row => {
        return [row._id, await update(row._id, status)] as const;
      }));
      const updated = new Map(results.flatMap(result => result.status === "fulfilled" ? [result.value] : []));
      const failed = updates.filter(row => !updated.has(row._id));
      if (updated.size) {
        onUpdated(updated, status);
        window.dispatchEvent(new Event("admin-queues-updated"));
        toast.success(t("{count} updated.", { count: updated.size }));
      }
      setSelection(failed.map(row => row._id));
      if (failed.length) toast.error(t("{count} could not be updated. Try again.", { count: failed.length }));
      else setNextStatus("");
    } finally {
      setBusy(false);
    }
  }

  return {
    busy,
    selectAll: <input type="checkbox" className="admin-row-checkbox" checked={allSelected} disabled={busy || !pageIds.length}
      aria-label={t("Select all {rows} on this page", { rows: t(rowName) })}
      ref={input => {
        selectAllRef.current = input;
        if (input) input.indeterminate = selectedIds.length > 0 && !allSelected;
      }}
      onChange={event => setSelection(event.target.checked ? pageIds : [])} />,
    checkbox: (id: string, label: string) => <input type="checkbox" className="admin-row-checkbox"
      aria-label={t("Select {label}", { label })} checked={selectedIds.includes(id)} disabled={busy}
      onChange={event => setSelection(event.target.checked ? [...selectedIds, id] : selectedIds.filter(value => value !== id))} />,
    toolbar: selectedIds.length > 0 && <form className="admin-bulk-status" onSubmit={apply}>
      <span className="admin-bulk-count" role="status">
        {t("{count} selected on this page", { count: selectedIds.length })}
      </span>
      <div className="admin-bulk-controls">
        <label className="admin-field"><AdminText text={"Set status"} />
          <select className="admin-control" value={nextStatus} disabled={busy} onChange={event => setNextStatus(event.target.value as Status | "")}>
            <option value=""><AdminText text={"Choose a status"} /></option>
            {statuses.map(status => <option key={status} value={status}>{t(status)}</option>)}
          </select>
        </label>
        <button type="submit" className="admin-button admin-button-primary" aria-label={busy ? undefined : t("Apply to selected")} disabled={busy || !nextStatus}>
          {!busy && <Check size={16} aria-hidden="true" />}{t(busy ? "Updating…" : "Apply")}
        </button>
        <button type="button" className="admin-button admin-button-outline admin-bulk-clear" disabled={busy} onClick={() => {
          setSelection([]);
          setNextStatus("");
          selectAllRef.current?.focus({ preventScroll: true });
        }}><X size={16} aria-hidden="true" /> <AdminText text={"Clear selection"} /></button>
      </div>
    </form>,
  };
}
