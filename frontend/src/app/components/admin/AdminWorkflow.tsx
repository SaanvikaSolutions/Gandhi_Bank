import { useEffect, useState } from "react";
import { ArrowRight, Clock3 } from "lucide-react";
import { Link } from "react-router-dom";
import { getRecentAdminChanges, type AdminChange } from "../../../services/adminWorkflowService";
import { AdminEmptyState, AdminLoading } from "./AdminPrimitives";

export const activityDateFormat = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata",
});

export function workItemAge(value?: string) {
  const date = value ? Date.parse(value) : NaN;
  if (!Number.isFinite(date)) return "Date unavailable";
  const days = Math.max(0, Math.floor((Date.now() - date) / 86400000));
  return days ? days + (days === 1 ? " day ago" : " days ago") : "Today";
}

export function AdminRecentChanges() {
  const [items, setItems] = useState<AdminChange[]>();
  const [area, setArea] = useState("");
  const [failure, setFailure] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    void getRecentAdminChanges(controller.signal).then(results => {
      if (!controller.signal.aborted) setItems(results);
    }).catch(() => { if (!controller.signal.aborted) setFailure(true); });
    return () => controller.abort();
  }, [attempt]);

  const areas = [...new Set((items ?? []).map(item => item.area))].sort();
  const visible = (items ?? []).filter(item => !area || item.area === area);

  return <section className="admin-surface admin-work-history" id="recent-changes" aria-labelledby="admin-recent-title">
    <header><h2 id="admin-recent-title"><Clock3 size={19} aria-hidden="true" /> Recent changes</h2>
      {areas.length > 1 && <label className="admin-field">Area<select className="admin-control" value={area} onChange={event => setArea(event.target.value)}>
        <option value="">All areas</option>{areas.map(value => <option key={value}>{value}</option>)}
      </select></label>}
    </header>
    {failure ? <div className="admin-header-actions"><p role="alert">Recent changes could not load.</p>
      <button type="button" className="admin-button admin-button-outline" onClick={() => { setFailure(false); setAttempt(value => value + 1); }}>Retry</button>
    </div> : !items ? <AdminLoading label="Loading recent changes" /> : !visible.length ? <AdminEmptyState>No recorded changes yet.</AdminEmptyState> :
      <ol className="admin-recent-list" tabIndex={0} aria-label="Recent admin changes">{visible.map(item => <li key={item._id}>
        <span>{item.path ? <Link to={item.path} className="admin-work-link">{item.action} <ArrowRight size={14} aria-hidden="true" /></Link> : <strong>{item.action}</strong>}
          <small>{item.area} · {item.actor}</small></span>
        <time dateTime={item.createdAt}>{activityDateFormat.format(new Date(item.createdAt))}</time>
      </li>)}</ol>}
  </section>;
}

export type AdminValueChange = { label: string; before: string; after: string };

export function AdminValueComparison({ changes }: { changes: AdminValueChange[] }) {
  if (!changes.length) return null;
  return <div className="admin-value-comparison" role="region" aria-label="Review changes">
    <table><thead><tr><th scope="col">Field</th><th scope="col">Current</th><th scope="col">New</th></tr></thead>
      <tbody>{changes.map(change => <tr key={change.label}><th scope="row">{change.label}</th><td>{change.before || "—"}</td><td>{change.after || "—"}</td></tr>)}</tbody>
    </table>
  </div>;
}
