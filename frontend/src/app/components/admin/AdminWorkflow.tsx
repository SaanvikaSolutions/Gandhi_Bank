import { AdminText, useAdminLanguage } from "./AdminLanguage";
import { useEffect, useState } from "react";
import { ArrowRight, Clock3 } from "lucide-react";
import { Link } from "react-router-dom";
import { getRecentAdminChanges, type AdminChange } from "../../../services/adminWorkflowService";
import { AdminEmptyState, AdminLoading } from "./AdminPrimitives";
import { AdminFilterChips, useAdminPagination } from "./AdminRecords";
import { useAdminFilterValue } from "./AdminFilterState";

export const activityDateFormat = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata",
});

export function workItemAge(value: string | undefined, t: ReturnType<typeof useAdminLanguage>["t"]) {
  const date = value ? Date.parse(value) : NaN;
  if (!Number.isFinite(date)) return t("Date unavailable");
  const days = Math.max(0, Math.floor((Date.now() - date) / 86400000));
  return days ? t(days === 1 ? "{days} day ago" : "{days} days ago", { days }) : t("Today");
}

function activityMessage(item: AdminChange, t: ReturnType<typeof useAdminLanguage>["t"]) {
  const action = item.action;
  const stage = action.match(/^Changed hiring stage from (.+) to (.+)$/);
  if (item.area === "Applicants" && stage) return t("Changed hiring stage from {from} to {to}", { from: t(stage[1]), to: t(stage[2]) });
  const operation = item.area === "Document Verification" ? action.match(/^(Uploaded draft:|Published) (.+)$/)
    : ["Auctions", "Loan Management", "Service Management", "Hero Banners", "Branches"].includes(item.area)
      ? action.match(/^(Created|Updated|Deleted|Published|Unpublished|Visible|Hidden) (.+)$/) : null;
  return operation ? t(operation[1] + " {name}", { name: operation[2] }) : t(action);
}

export function AdminRecentChanges() {
  const { t, locale } = useAdminLanguage();
  const dateFormat = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });
  const [items, setItems] = useState<AdminChange[]>();
  const [area, setArea] = useAdminFilterValue<string>("activity-area", "");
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
  const list = useAdminPagination(visible, "Activity Log", area);

  return <section className="admin-surface admin-work-history admin-activity-log" aria-labelledby="admin-recent-title">
    <header><h2 id="admin-recent-title"><Clock3 size={19} aria-hidden="true" /> <AdminText text={"Recent changes"} /></h2>
      {(areas.length > 1 || area) && <label className="admin-field"><AdminText text={"Area"} /><select className="admin-control" value={area} onChange={event => setArea(event.target.value)}>
        <option value=""><AdminText text={"All areas"} /></option>{(area && !areas.includes(area) ? [...areas, area] : areas).map(value => <option key={value} value={value}>{t(value)}</option>)}
      </select></label>}
    </header>
    <AdminFilterChips filters={[{ label: "Area", value: t(area), remove: () => setArea("") }]} clear={() => setArea("")} />
    {failure ? <div className="admin-header-actions"><p role="alert"><AdminText text={"Recent changes could not load."} /></p>
      <button type="button" className="admin-button admin-button-outline" onClick={() => { setFailure(false); setAttempt(value => value + 1); }}><AdminText text={"Retry"} /></button>
    </div> : !items ? <AdminLoading label="Loading recent changes" /> : !visible.length ? <AdminEmptyState><AdminText text={area ? "No recent changes in this area." : "No recorded changes yet."} /></AdminEmptyState> :
      <ol className="admin-recent-list" aria-label={t("Recent admin changes")}>{list.rows.map(item => <li key={item._id}>
        <span>{item.path ? <Link to={item.path} className="admin-work-link">{activityMessage(item, t)} <ArrowRight size={14} aria-hidden="true" /></Link> : <strong>{activityMessage(item, t)}</strong>}
          <small>{t(item.area)} · {item.actor}</small></span>
        <time dateTime={item.createdAt}>{dateFormat.format(new Date(item.createdAt))}</time>
      </li>)}</ol>}
    {list.pagination}
  </section>;
}

export type AdminValueChange = { label: string; before: string; after: string };

export function AdminValueComparison({ changes }: { changes: AdminValueChange[] }) {
  const { t: translateLabel } = useAdminLanguage();
  if (!changes.length) return null;
  return <div className="admin-value-comparison" role="region" aria-label={translateLabel("Review changes")}>
    <table><thead><tr><th scope="col"><AdminText text={"Field"} /></th><th scope="col"><AdminText text={"Current"} /></th><th scope="col"><AdminText text={"New"} /></th></tr></thead>
      <tbody>{changes.map(change => <tr key={change.label}><th scope="row">{translateLabel(change.label)}</th><td>{change.before || "—"}</td><td>{change.after || "—"}</td></tr>)}</tbody>
    </table>
  </div>;
}
