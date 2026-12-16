import { AdminText, useAdminLanguage } from "../../components/admin/AdminLanguage";
import { AdminDialog, AdminEmptyState, AdminLoading, AdminTableScroll } from "../../components/admin/AdminPrimitives";
import { AdminRowLabel } from "../../components/admin/AdminRecords";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Activity, ArrowRight, Download, Gavel, Inbox, Layers3, Mail, Percent, ShieldCheck, UserCheck } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { getApplications } from "../../../services/applicationService";
import { getAuctions, isAuctionInNextSevenDays } from "../../../services/auctionService";
import { getContacts } from "../../../services/contactService";
import { getDownloads } from "../../../services/downloadService";
import { getHeroBanners } from "../../../services/heroBannerService";
import { getLoans } from "../../../services/loanService";
import { getServicePages } from "../../../services/servicePageService";
import { documentCategories } from "../../../services/documentProofService";
import { getAdminWorkItems } from "../../../services/adminWorkflowService";
import { workItemAge } from "../../components/admin/AdminWorkflow";
import { EnquiryDetails, type Contact } from "./Contacts";

type ApplicantSummary = { status: string; createdAt?: string };
type AuctionSummary = { status: string; auctionDate?: string };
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
  work: getAdminWorkItems,
  content: () => Promise.allSettled(content.map(item => item.load().then(rows<ContentSummary>))),
};
type Results = { [key in Request]?: Awaited<ReturnType<(typeof requests)[key]>> | null };

const shortcuts = [
  { label: "Publish a verified document", path: "/admin/document-verification?create=1", icon: ShieldCheck },
  { label: "Update interest rates", path: "/admin/interest-rates", icon: Percent },
  { label: "Create an auction", path: "/admin/auctions?create=1", icon: Gavel },
];

const dayKey = new Intl.DateTimeFormat("sv-SE", { dateStyle: "short", timeZone: "Asia/Kolkata" });
const stages = ["Applied", "Shortlisted", "Interview", "Selected", "Rejected"];

function activity(enquiries: Contact[], applications: ApplicantSummary[], locale: string, dayLabel: Intl.DateTimeFormat) {
  const dayOfMonth = new Intl.DateTimeFormat(locale, { day: "numeric", timeZone: "Asia/Kolkata" });
  const fullDay = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "Asia/Kolkata" });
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
  const { t: translateLabel } = useAdminLanguage();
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
      <BarChart data={days} title={translateLabel("Daily enquiries and applications")} desc="Use the left and right arrow keys for daily counts."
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
        <Bar dataKey="enquiries" name={translateLabel("Enquiries")} fill="var(--admin-navy)" radius={[3, 3, 0, 0]} isAnimationActive={false} />
        <Bar dataKey="applications" name={translateLabel("Applications")} fill="var(--admin-gold)" radius={[3, 3, 0, 0]} isAnimationActive={false} />
      </BarChart>
    </ResponsiveContainer>
  </div>{selected && <p className="admin-chart-selection" role="status">
    <strong>{selected.fullDay}</strong><span><AdminText text={"Enquiries"} /> {selected.enquiries}</span><span><AdminText text={"Applications"} /> {selected.applications}</span>
  </p>}</>;
}

function IncomingActivity({ days, retry }: { days?: ReturnType<typeof activity>; retry?: () => void }) {
  const [showCounts, setShowCounts] = useState(false);
  const totals = days?.reduce((total, day) => ({
    enquiries: total.enquiries + day.enquiries, applications: total.applications + day.applications,
  }), { enquiries: 0, applications: 0 });
  const hasActivity = Boolean(totals?.enquiries || totals?.applications);
  const range = days ? days[0].day + " – " + days[days.length - 1].day : "";
  return <section className="admin-surface admin-dashboard-activity" aria-labelledby="dashboard-activity">
    <header className="admin-dashboard-panel-header">
      <div>
        <h2 id="dashboard-activity"><Activity size={18} aria-hidden="true" /><AdminText text={"Incoming activity"} /></h2>
        {range && <p>{range} · IST</p>}
      </div>
      {days && <button type="button" className="admin-dashboard-panel-link" aria-haspopup="dialog"
        onClick={() => setShowCounts(true)}><AdminText text={"View daily counts"} /></button>}
    </header>
    {days && totals ? <div className="admin-chart-body" data-empty={!hasActivity}>
      {hasActivity ? <>
        <div className="admin-chart-key">
          <span><AdminText text={"Enquiries"} /> <strong>{totals.enquiries}</strong></span>
          <span><AdminText text={"Applications"} /> <strong>{totals.applications}</strong></span>
        </div>
        <ActivityPlot days={days} />
      </> : <p className="admin-chart-empty"><AdminText text={"No enquiries or applications in this period."} /></p>}
      {showCounts && <AdminDialog title="Daily activity counts" onClose={() => setShowCounts(false)}>
        <header className="admin-panel-heading pr-14"><h2><AdminText text={"Daily activity counts"} /></h2></header>
        <AdminTableScroll label="Daily activity counts"><table className="admin-data-table w-full text-sm">
          <caption className="sr-only"><AdminText text={"Daily enquiry and application counts (IST)"} /></caption>
          <thead><tr><th scope="col"><AdminText text={"Date"} /></th><th scope="col" className="admin-table-number"><AdminText text={"Enquiries"} /></th><th scope="col" className="admin-table-number"><AdminText text={"Applications"} /></th></tr></thead>
          <tbody>{days.map((day, index) => <tr key={day.key}><td><AdminRowLabel number={index + 1}><time dateTime={day.key}>{day.day}</time></AdminRowLabel></td><td className="admin-table-number">{day.enquiries}</td><td className="admin-table-number">{day.applications}</td></tr>)}</tbody>
        </table></AdminTableScroll>
      </AdminDialog>}
    </div> : retry ? <div className="admin-dashboard-unavailable" role="status">
      <span><AdminText text={"Couldn’t load activity."} /></span>
      <button type="button" className="admin-button admin-button-outline" onClick={retry}><AdminText text={"Retry"} /><span className="sr-only"> incoming activity</span></button>
    </div> : <AdminLoading label="Loading incoming activity" />}
  </section>;
}

export function Dashboard() {
  const { t, locale } = useAdminLanguage();
  const dayLabel = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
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
    const refreshQueue = () => void load("work", () => active);
    window.addEventListener("admin-queues-updated", refreshQueue);
    return () => {
      active = false;
      window.removeEventListener("admin-queues-updated", refreshQueue);
    };
  }, []);

  function unavailable(key: Request, label: string) {
    return <div className="admin-dashboard-unavailable" role="status"><span>{t("{label} unavailable.", { label: t(label) })}</span>
      <button type="button" className="admin-button admin-button-outline" onClick={() => void load(key)}><AdminText text={"Retry"} /><span className="sr-only"> {t(label)}</span></button></div>;
  }

  const tasks = data.work ?? [];
  const now = Date.now();
  const upcomingAuctions = data.auctions?.filter(auction => isAuctionInNextSevenDays(auction, now)).length;
  const pendingEnquiries = data.enquiries?.filter(contact => contact.status === "Pending");
  const oldestEnquiry = pendingEnquiries?.reduce<number | undefined>((oldest, contact) => {
    const date = Date.parse(contact.createdAt);
    return Number.isFinite(date) ? Math.min(oldest ?? date, date) : oldest;
  }, undefined);
  const newApplicants = data.applications?.filter(item => item.status === "Applied").length;
  const metrics = [
    { key: "auctions" as const, label: "Auctions", path: "/admin/auctions?schedule=next-seven-days", icon: Gavel,
      count: upcomingAuctions, detail: t("Scheduled in the next 7 days") },
    { key: "enquiries" as const, label: "Contact enquiries", path: "/admin/contacts?status=Pending", icon: Mail,
      count: pendingEnquiries?.length, detail: oldestEnquiry === undefined ? t("Pending enquiries") :
        t("Pending · Oldest {age}", { age: workItemAge(new Date(oldestEnquiry).toISOString(), t) }) },
    { key: "applications" as const, label: "Applicants", path: "/admin/applicants?status=Applied", icon: UserCheck,
      count: newApplicants, detail: t("New applications") },
    { key: "downloads" as const, label: "Public downloads", path: "/admin/downloads", icon: Download,
      count: data.downloads?.length, detail: undefined },
  ];
  const chartData = data.enquiries && data.applications ? activity(data.enquiries, data.applications, locale, dayLabel) : undefined;
  const activityFailed = data.enquiries === null || data.applications === null;
  const stageCounts = stages.map(stage => ({ stage, count: data.applications?.filter(item => item.status === stage).length ?? 0 }));
  const maxStage = Math.max(1, ...stageCounts.map(item => item.count));

  return <div className="admin-page admin-operations">
    <header className="admin-dashboard-intro">
      <div>
        <h1 className="admin-page-title"><AdminText text={"Dashboard"} /></h1>
        <p><AdminText text={"Website operations and incoming requests"} /></p>
      </div>
      <nav className="admin-dashboard-shortcuts" aria-label={t("Quick actions")}>
        {shortcuts.map(({ label, path, icon: Icon }) => (
          <Link key={path} to={path}><Icon size={16} aria-hidden="true" /> <span>{t(label)}</span></Link>
        ))}
      </nav>
    </header>
    <section aria-label={t("Website totals")} className="admin-metrics">
      {metrics.map(({ key, label, path, icon: Icon, count, detail }) => <div className="admin-metric" key={key}>
        <Link to={path} className="admin-metric-link">
          <span className="admin-metric-heading">
            <span className="admin-metric-icon" aria-hidden="true"><Icon size={17} /></span>
            <span className="admin-metric-label">{t(label)}</span>
            <ArrowRight className="admin-metric-arrow" size={15} aria-hidden="true" />
          </span>
          <strong data-unavailable={data[key] === null}>{count ?? (data[key] === null ? t("Unavailable") : "…")}</strong>
          {count !== undefined && detail && <small>{detail}</small>}
        </Link>
        {data[key] === null && key !== "enquiries" && key !== "applications" && <button type="button" className="admin-button admin-button-outline" onClick={() => void load(key)}><AdminText text={"Retry"} /><span className="sr-only"> {t(label)}</span></button>}
      </div>)}
    </section>

    <div className="admin-dashboard-grid">
      <IncomingActivity days={chartData} retry={activityFailed ? () => {
        if (data.enquiries === null) void load("enquiries");
        if (data.applications === null) void load("applications");
      } : undefined} />
      <section className="admin-surface admin-dashboard-attention" aria-labelledby="dashboard-attention">
        <header className="admin-dashboard-panel-header">
          <h2 id="dashboard-attention"><Inbox size={18} aria-hidden="true" /><AdminText text={"Needs attention"} /></h2>
        </header>
        {tasks.length > 0 && <ul className="admin-dashboard-queue divide-y divide-[var(--admin-border)]">{tasks.map(task => {
          const TaskIcon = task.kind === "proof" ? ShieldCheck : task.kind === "application" ? UserCheck : Mail;
          return <li key={task.path}>
          <Link to={task.path} className="admin-dashboard-row admin-work-task">
            <span className="admin-dashboard-task-icon" aria-hidden="true"><TaskIcon size={16} /></span>
            <span className="admin-dashboard-task-copy">{task.title}<small>{task.kind === "proof" ? t((task.category && documentCategories[task.category]) || "Document proof")
              : task.kind === "application" ? t("New application") : t("Enquiry") + (task.detail ? " · " + task.detail : "")}</small></span>
            <time className="admin-work-meta" dateTime={task.date}>{workItemAge(task.date, t)}</time><ArrowRight size={16} aria-hidden="true" />
          </Link>
        </li>;
        })}</ul>}
        {data.work === null && unavailable("work", "Work queue")}
        {data.work === undefined && <AdminLoading label="Loading work queue" />}
        {data.work && !tasks.length && <AdminEmptyState><AdminText text={"You’re all caught up."} /></AdminEmptyState>}
      </section>
      <section className="admin-surface admin-dashboard-recent" aria-labelledby="recent-enquiries">
        <header className="admin-dashboard-panel-header"><h2 id="recent-enquiries"><Mail size={18} aria-hidden="true" /><AdminText text={"Recent enquiries"} /></h2><Link className="admin-dashboard-panel-link" to="/admin/contacts"><AdminText text={"View all"} /></Link></header>
        {data.enquiries === null ? unavailable("enquiries", "Recent enquiries") : !data.enquiries ? <AdminLoading label="Loading recent enquiries" />
          : !data.enquiries.length ? <AdminEmptyState><AdminText text={"No enquiries received yet."} /></AdminEmptyState>
          : <ul className="divide-y divide-[var(--admin-border)]">{data.enquiries.slice(0, 5).map(contact => <li key={contact._id}>
            <button type="button" className="admin-dashboard-row w-full text-left" onClick={() => setOpenEnquiry(contact._id)}>
              <span><strong>{contact.subject || "Contact enquiry"}</strong><span className="block text-sm text-[var(--admin-muted)]">{contact.name}{Number.isFinite(Date.parse(contact.createdAt)) && ` · ${dayLabel.format(new Date(contact.createdAt))}`}</span></span>
              <span className="admin-status" data-status={contact.status?.toLowerCase()}>{t(contact.status)}</span><ArrowRight size={16} aria-hidden="true" />
            </button>
          </li>)}</ul>}
      </section>
      <section className="admin-surface admin-dashboard-hiring" aria-labelledby="dashboard-hiring">
        <header className="admin-dashboard-panel-header">
          <h2 id="dashboard-hiring"><UserCheck size={18} aria-hidden="true" /><AdminText text={"Hiring stages"} /></h2>
        </header>
        {data.applications === null ? unavailable("applications", "Hiring stages")
          : !data.applications ? <AdminLoading label="Loading hiring stages" />
          : !data.applications.length ? <p className="admin-chart-body admin-chart-empty"><AdminText text={"No applications received yet."} /></p>
          : <ul className="admin-dashboard-pipeline">
            {stageCounts.map(({ stage, count }) => <li key={stage}><Link className="admin-pipeline-row" to={`/admin/applicants?status=${stage}`}>
              <span>{t(stage)}</span><span className="admin-pipeline-track" aria-hidden="true"><span style={{ width: `${count / maxStage * 100}%` }} /></span><strong>{count}</strong>
            </Link></li>)}
          </ul>}
      </section>
      <section className="admin-surface admin-dashboard-publishing" aria-labelledby="dashboard-publishing">
        <header className="admin-dashboard-panel-header"><h2 id="dashboard-publishing"><Layers3 size={18} aria-hidden="true" /><AdminText text={"Publishing status"} /></h2></header>
        <ul className="divide-y divide-[var(--admin-border)]">
          {data.auctions && <li><Link to="/admin/auctions" className="admin-dashboard-row"><span><AdminText text={"Auctions"} /></span><span className="text-sm">{t("{live} live · {upcoming} upcoming", {
            live: data.auctions.filter(item => item.status === "Live").length,
            upcoming: data.auctions.filter(item => item.status === "Upcoming").length,
          })}</span></Link></li>}
          {content.map(({ label, path }, index) => {
            const result = data.content?.[index];
            return <li key={path}>{result?.status === "rejected" ? unavailable("content", label) : <Link to={path} className="admin-dashboard-row">
              <span>{t(label)}</span><span className="text-sm">{result?.status === "fulfilled" ?
                t("{published} published · {unpublished} unpublished", {
                  published: result.value.filter(row => row.isActive).length,
                  unpublished: result.value.filter(row => !row.isActive).length,
                }) : "…"}</span>
            </Link>}</li>;
          })}
        </ul>
      </section>
    </div>
    {selected && <EnquiryDetails contact={selected} onClose={() => setOpenEnquiry("")} onUpdated={updated =>
      setData(current => ({ ...current, enquiries: current.enquiries?.map(item => item._id === updated._id ? updated : item) }))} />}
  </div>;
}
