import { AdminEmptyState, AdminLoading, AdminPageHeader, AdminTableScroll } from "../../components/admin/AdminPrimitives";
import { AdminRowLabel } from "../../components/admin/AdminRecords";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronDown, Download, Gavel, Mail, Percent, ShieldCheck, UserCheck } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { getApplications } from "../../../services/applicationService";
import { getAuctions } from "../../../services/auctionService";
import { getContacts } from "../../../services/contactService";
import { getDownloads } from "../../../services/downloadService";
import { getHeroBanners } from "../../../services/heroBannerService";
import { getLoans } from "../../../services/loanService";
import { getServicePages } from "../../../services/servicePageService";
import { documentCategories, getPendingProofSummary } from "../../../services/documentProofService";
import { EnquiryDetails, type Contact } from "./Contacts";

type ApplicantSummary = { status: string; createdAt?: string };
type AuctionSummary = { status: string };
type ContentSummary = { isActive?: boolean };
type Request = keyof typeof requests;

function rows<T>(response: { data: unknown }): T[] {
  const body = response.data;
  if (Array.isArray(body)) return body;
  if (body && typeof body === "object" && "data" in body && Array.isArray(body.data)) return body.data;
  throw new Error("Expected records");
}

const content = [
  { label: "Hero banners", path: "/admin/hero-banners", load: () => getHeroBanners(true) },
  { label: "Loan pages", path: "/admin/loans", load: () => getLoans(undefined, true) },
  { label: "Service pages", path: "/admin/service-pages", load: () => getServicePages(undefined, true) },
];
const requests = {
  enquiries: () => getContacts().then(rows<Contact>),
  applications: () => getApplications().then(rows<ApplicantSummary>),
  auctions: () => getAuctions().then(rows<AuctionSummary>),
  downloads: () => getDownloads().then(rows<unknown>),
  proofs: getPendingProofSummary,
  content: () => Promise.allSettled(content.map(item => item.load().then(rows<ContentSummary>))),
};
type Results = { [key in Request]?: Awaited<ReturnType<(typeof requests)[key]>> | null };

const shortcuts = [
  { label: "Publish a verified document", path: "/admin/document-verification?create=1", icon: ShieldCheck },
  { label: "Update interest rates", path: "/admin/interest-rates", icon: Percent },
  { label: "Create an auction", path: "/admin/auctions?create=1", icon: Gavel },
];

const dayKey = new Intl.DateTimeFormat("sv-SE", { dateStyle: "short", timeZone: "Asia/Kolkata" });
const dayLabel = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
const dayOfMonth = new Intl.DateTimeFormat("en-IN", { day: "numeric", timeZone: "Asia/Kolkata" });
const fullDay = new Intl.DateTimeFormat("en-IN", { dateStyle: "long", timeZone: "Asia/Kolkata" });
const stages = ["Applied", "Shortlisted", "Interview", "Selected", "Rejected"];

function activity(enquiries: Contact[], applications: ApplicantSummary[]) {
  const today = Date.now();
  const days = new Map(Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today - (6 - index) * 86_400_000);
    const key = dayKey.format(date);
    return [key, { key, day: dayLabel.format(date), shortDay: dayOfMonth.format(date), fullDay: fullDay.format(date), enquiries: 0, applications: 0 }];
  }));
  for (const metric of ["enquiries", "applications"] as const) {
    for (const record of metric === "enquiries" ? enquiries : applications) {
      const date = record.createdAt && new Date(record.createdAt);
      if (!date || !Number.isFinite(date.getTime())) continue;
      const day = days.get(dayKey.format(date));
      if (day) day[metric] += 1;
    }
  }
  return [...days.values()];
}

function ActivityPlot({ days }: { days: ReturnType<typeof activity> }) {
  const [compact, setCompact] = useState(false);
  const [selectedKey, setSelectedKey] = useState("");

  const maximum = Math.max(...days.map(day => Math.max(day.enquiries, day.applications)));
  const step = Math.max(1, Math.ceil(maximum / (compact ? 2 : 4)));
  const top = Math.ceil(maximum / step) * step;
  const ticks = Array.from({ length: top / step + 1 }, (_, index) => index * step);
  const labels = new Map(days.map(day => [day.key, day]));
  const selected = labels.get(selectedKey);

  return <><div className="admin-chart">
    <ResponsiveContainer width="100%" height="100%" minWidth={0} onResize={width => setCompact(width < 400)}>
      <BarChart data={days} title="Daily enquiries and applications" desc="Use the left and right arrow keys for daily counts."
        accessibilityLayer maxBarSize={24} margin={{ top: 8, bottom: 0, left: 0, right: 4 }}
        onMouseDown={({ activeLabel }, event) => {
          if ("identifier" in event && typeof activeLabel === "string") setSelectedKey(activeLabel);
        }}>
        <CartesianGrid vertical={false} stroke="var(--admin-border)" strokeOpacity={0.65} />
        <XAxis dataKey="key" tickFormatter={key => compact ? labels.get(key)?.shortDay ?? key : labels.get(key)?.day ?? key}
          tickLine={false} axisLine={false} interval={0} tick={{ fontSize: 11 }} />
        <YAxis domain={[0, top]} ticks={ticks} allowDecimals={false} tickLine={false} axisLine={false}
          width={Math.max(26, String(top).length * 8 + 8)} tick={{ fontSize: 11 }} />
        <Tooltip accessibilityLayer labelFormatter={key => labels.get(String(key))?.fullDay ?? key}
          cursor={{ fill: "var(--admin-paper)" }} />
        <Bar dataKey="enquiries" name="Enquiries" fill="var(--admin-navy)" radius={[3, 3, 0, 0]} isAnimationActive={false} />
        <Bar dataKey="applications" name="Applications" fill="var(--admin-gold)" radius={[3, 3, 0, 0]} isAnimationActive={false} />
      </BarChart>
    </ResponsiveContainer>
  </div>{selected && <p className="admin-chart-selection" role="status">
    <strong>{selected.fullDay}</strong><span>Enquiries {selected.enquiries}</span><span>Applications {selected.applications}</span>
  </p>}</>;
}

function IncomingActivity({ days, retry }: { days?: ReturnType<typeof activity>; retry?: () => void }) {
  const totals = days?.reduce((total, day) => ({
    enquiries: total.enquiries + day.enquiries, applications: total.applications + day.applications,
  }), { enquiries: 0, applications: 0 });
  const hasActivity = Boolean(totals?.enquiries || totals?.applications);
  const range = days ? days[0].day + " – " + days[days.length - 1].day : "";
  return <section className="admin-surface self-start min-w-0" aria-labelledby="dashboard-activity">
    <header className="admin-panel-heading admin-chart-header">
      <h2 id="dashboard-activity">Incoming activity</h2>
      {range && <p>{range} · IST</p>}
    </header>
    {days && totals ? <div className="admin-chart-body" data-empty={!hasActivity}>
      {hasActivity ? <>
        <div className="admin-chart-key">
          <span>Enquiries <strong>{totals.enquiries}</strong></span>
          <span>Applications <strong>{totals.applications}</strong></span>
        </div>
        <ActivityPlot days={days} />
      </> : <p className="admin-chart-empty">No enquiries or applications in this period.</p>}
      <details className="admin-chart-daily">
        <summary>
          <span className="admin-chart-daily-open">View daily counts</span>
          <span className="admin-chart-daily-close">Hide daily counts</span>
          <ChevronDown size={15} aria-hidden="true" />
        </summary>
        <AdminTableScroll label="Daily activity counts"><table className="admin-data-table w-full text-sm">
          <caption className="sr-only">Daily enquiry and application counts (IST)</caption>
          <thead><tr><th scope="col">Date</th><th scope="col">Enquiries</th><th scope="col">Applications</th></tr></thead>
          <tbody>{days.map((day, index) => <tr key={day.key}><td><AdminRowLabel number={index + 1}><time dateTime={day.key}>{day.day}</time></AdminRowLabel></td><td>{day.enquiries}</td><td>{day.applications}</td></tr>)}</tbody>
        </table></AdminTableScroll>
      </details>
    </div> : retry ? <div className="admin-dashboard-unavailable" role="status">
      <span>Couldn’t load activity.</span>
      <button type="button" className="admin-button admin-button-outline" onClick={retry}>Retry<span className="sr-only"> incoming activity</span></button>
    </div> : <AdminLoading label="Loading incoming activity" />}
  </section>;
}

export function Dashboard() {
  const [data, setData] = useState<Results>({});
  const [openEnquiry, setOpenEnquiry] = useState("");
  const selected = data.enquiries?.find(contact => contact._id === openEnquiry);

  async function load(key: Request, isActive = () => true) {
    setData(current => ({ ...current, [key]: undefined }));
    try {
      const result = await requests[key]();
      if (isActive()) setData(current => ({ ...current, [key]: result }));
    } catch {
      if (isActive()) setData(current => ({ ...current, [key]: null }));
    }
  }

  useEffect(() => {
    let active = true;
    for (const key of Object.keys(requests) as Request[]) void load(key, () => active);
    return () => { active = false; };
  }, []);

  function unavailable(key: Request, label: string) {
    return <div className="admin-dashboard-unavailable" role="status"><span>{label} unavailable.</span>
      <button type="button" className="admin-button admin-button-outline" onClick={() => void load(key)}>Retry<span className="sr-only"> {label.toLowerCase()}</span></button></div>;
  }

  const pending = data.enquiries?.filter(item => item.status === "Pending").length ?? 0;
  const applied = data.applications?.filter(item => item.status === "Applied").length ?? 0;
  const tasks = [
    ...(data.proofs ?? []).map(({ category, count }) => ({ label: `Check ${documentCategories[category].toLowerCase()} proofs`, count, path: `/admin/document-verification?section=${category}&status=pending` })),
    ...(pending ? [{ label: "Review pending enquiries", count: pending, path: "/admin/contacts?status=Pending" }] : []),
    ...(applied ? [{ label: "Review new applications", count: applied, path: "/admin/applicants?status=Applied" }] : []),
  ];
  const metrics = [
    { key: "auctions" as const, label: "Auctions", path: "/admin/auctions", icon: Gavel },
    { key: "enquiries" as const, label: "Contact enquiries", path: "/admin/contacts", icon: Mail },
    { key: "applications" as const, label: "Applicants", path: "/admin/applicants", icon: UserCheck },
    { key: "downloads" as const, label: "Public downloads", path: "/admin/downloads", icon: Download },
  ];
  const chartData = data.enquiries && data.applications ? activity(data.enquiries, data.applications) : undefined;
  const activityFailed = data.enquiries === null || data.applications === null;
  const stageCounts = stages.map(stage => ({ stage, count: data.applications?.filter(item => item.status === stage).length ?? 0 }));
  const maxStage = Math.max(1, ...stageCounts.map(item => item.count));
  const queueLoading = data.proofs === undefined || data.enquiries === undefined || data.applications === undefined;

  return <div className="admin-page admin-operations">
    <AdminPageHeader title="Dashboard" description={<p>Website operations and incoming requests</p>} />
    <section aria-label="Website totals" className="admin-metrics">
      {metrics.map(({ key, label, path, icon: Icon }) => <div className="admin-metric" key={key}>
        <Link to={path} className="admin-metric-link">
          <span className="admin-metric-icon" aria-hidden="true"><Icon size={18} /></span>
          <span className="admin-metric-copy">
            <span className="admin-metric-label">{label}</span>
            <strong data-unavailable={data[key] === null}>{data[key]?.length ?? (data[key] === null ? "Unavailable" : "…")}</strong>
          </span>
          <ArrowRight className="admin-metric-arrow" size={15} aria-hidden="true" />
        </Link>
        {data[key] === null && key !== "enquiries" && key !== "applications" && <button type="button" className="admin-button admin-button-outline" onClick={() => void load(key)}>Retry<span className="sr-only"> {label}</span></button>}
      </div>)}
    </section>

    <div className="admin-dashboard-grid">
      <section className="admin-surface" aria-labelledby="dashboard-attention">
        <h2 className="admin-panel-heading" id="dashboard-attention">Needs attention</h2>
        {tasks.length > 0 && <ul className="divide-y divide-[var(--admin-border)]">{tasks.map(task => <li key={task.path}>
          <Link to={task.path} className="admin-dashboard-row"><span>{task.label}</span><strong className="admin-status" data-status="pending">{task.count}</strong><ArrowRight size={16} aria-hidden="true" /></Link>
        </li>)}</ul>}
        {data.proofs === null && unavailable("proofs", "Document proof counts")}
        {data.enquiries === null && unavailable("enquiries", "Pending enquiry count")}
        {data.applications === null && unavailable("applications", "Application count")}
        {queueLoading && tasks.length === 0 && <AdminLoading label="Loading work queue" />}
        {!queueLoading && data.proofs && data.enquiries && data.applications && !tasks.length && <AdminEmptyState>You’re all caught up.</AdminEmptyState>}
      </section>
      <section className="admin-surface self-start" aria-labelledby="dashboard-actions">
        <h2 className="admin-panel-heading" id="dashboard-actions">Quick actions</h2>
        <ul className="divide-y divide-[var(--admin-border)]">{shortcuts.map(({ label, path, icon: Icon }) => <li key={path}>
          <Link className="admin-dashboard-row" to={path}><Icon size={18} aria-hidden="true" /><span>{label}</span><ArrowRight size={16} aria-hidden="true" /></Link>
        </li>)}</ul>
      </section>
    </div>

    <div className="admin-dashboard-grid admin-dashboard-panels">
      <div className="admin-dashboard-stack">
        <IncomingActivity days={chartData} retry={activityFailed ? () => {
          if (data.enquiries === null) void load("enquiries");
          if (data.applications === null) void load("applications");
        } : undefined} />
        <section className="admin-surface" aria-labelledby="recent-enquiries">
          <header className="admin-panel-heading flex items-center justify-between gap-2"><h2 id="recent-enquiries">Recent enquiries</h2><Link className="underline text-sm" to="/admin/contacts">View all</Link></header>
          {data.enquiries === null ? unavailable("enquiries", "Recent enquiries") : !data.enquiries ? <AdminLoading label="Loading recent enquiries" />
            : !data.enquiries.length ? <AdminEmptyState>No enquiries received yet.</AdminEmptyState>
            : <ul className="divide-y divide-[var(--admin-border)]">{data.enquiries.slice(0, 5).map(contact => <li key={contact._id}>
              <button type="button" className="admin-dashboard-row w-full text-left" onClick={() => setOpenEnquiry(contact._id)}>
                <span><strong>{contact.subject || "Contact enquiry"}</strong><span className="block text-sm text-[var(--admin-muted)]">{contact.name}{Number.isFinite(Date.parse(contact.createdAt)) && ` · ${dayLabel.format(new Date(contact.createdAt))}`}</span></span>
                <span className="admin-status" data-status={contact.status?.toLowerCase()}>{contact.status}</span><ArrowRight size={16} aria-hidden="true" />
              </button>
            </li>)}</ul>}
        </section>
      </div>
      <div className="admin-dashboard-stack">
        <section className="admin-surface" aria-labelledby="dashboard-hiring">
          <h2 className="admin-panel-heading" id="dashboard-hiring">Hiring stages</h2>
          {data.applications === null ? unavailable("applications", "Hiring stages")
            : !data.applications ? <AdminLoading label="Loading hiring stages" />
            : !data.applications.length ? <p className="admin-chart-body admin-chart-empty">No applications received yet.</p>
            : <ul className="p-4 space-y-3">
              {stageCounts.map(({ stage, count }) => <li key={stage}><Link className="admin-pipeline-row" to={`/admin/applicants?status=${stage}`}>
                <span>{stage}</span><span className="admin-pipeline-track" aria-hidden="true"><span style={{ width: `${count / maxStage * 100}%` }} /></span><strong>{count}</strong>
              </Link></li>)}
            </ul>}
        </section>
        <section className="admin-surface" aria-labelledby="dashboard-publishing">
          <h2 className="admin-panel-heading" id="dashboard-publishing">Publishing status</h2>
          <ul className="divide-y divide-[var(--admin-border)]">
            {data.auctions && <li><Link to="/admin/auctions" className="admin-dashboard-row"><span>Auctions</span><span className="text-sm">{data.auctions.filter(item => item.status === "Live").length} live · {data.auctions.filter(item => item.status === "Upcoming").length} upcoming</span></Link></li>}
            {content.map(({ label, path }, index) => {
              const result = data.content?.[index];
              return <li key={path}>{result?.status === "rejected" ? unavailable("content", label) : <Link to={path} className="admin-dashboard-row">
                <span>{label}</span><span className="text-sm">{result?.status === "fulfilled" ?
                  `${result.value.filter(row => row.isActive).length} published · ${result.value.filter(row => !row.isActive).length} unpublished` : "…"}</span>
              </Link>}</li>;
            })}
          </ul>
        </section>
      </div>
    </div>
    {selected && <EnquiryDetails contact={selected} onClose={() => setOpenEnquiry("")} onUpdated={updated =>
      setData(current => ({ ...current, enquiries: current.enquiries?.map(item => item._id === updated._id ? updated : item) }))} />}
  </div>;
}
