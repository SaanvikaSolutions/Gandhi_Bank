import { ArrowUpRight, Bell, LogOut, Mail, Menu, ShieldCheck, UserCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import * as Dialog from "@radix-ui/react-dialog";
import * as Dropdown from "@radix-ui/react-dropdown-menu";
import { adminNavigation } from "./AdminSidebar";

const bankTimeZone = "Asia/Kolkata";
const dashboardDate = new Intl.DateTimeFormat("en-IN", {
  timeZone: bankTimeZone, weekday: "long", day: "numeric", month: "long",
});
const dashboardTime = new Intl.DateTimeFormat("en-IN", {
  timeZone: bankTimeZone, hour: "numeric", minute: "2-digit", hour12: true,
});
const bankHour = new Intl.DateTimeFormat("en-IN", {
  timeZone: bankTimeZone, hour: "numeric", hourCycle: "h23",
});
const notificationQueues = [
  { key: "contacts", label: "Pending enquiries", path: "/admin/contacts?status=Pending", Icon: Mail },
  { key: "applicants", label: "New applications", path: "/admin/applicants?status=Applied", Icon: UserCheck },
  { key: "document-verification", label: "Pending document proofs", path: "/admin/document-verification", Icon: ShieldCheck },
];

function DashboardGreeting({ name }: { name: string }) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    let timer: number;
    function updateClock() {
      const current = new Date();
      setNow(current);
      timer = window.setTimeout(updateClock, 60_000 - current.getTime() % 60_000);
    }
    updateClock();
    return () => window.clearTimeout(timer);
  }, []);

  const hour = Number(bankHour.format(now));
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="admin-topbar-title admin-topbar-greeting">
      <strong>{greeting}, {name}</strong>
      <time dateTime={now.toISOString()}>
        {dashboardDate.format(now)} · {dashboardTime.format(now)} IST
      </time>
    </div>
  );
}

function readProfile(): { id: string; name: string; role: string } {
  const fallback = { id: "", name: "Admin", role: "Administrator" };
  try {
    const user = JSON.parse(sessionStorage.getItem("user") || "{}");
    const name = typeof user?.name === "string" ? user.name.trim() : "";
    const role = typeof user?.role === "string" ? user.role.trim().replace(/[_-]/g, " ") : "";
    return {
      id: typeof user?.id === "string" ? user.id : "",
      name: name || fallback.name,
      role: !role || role.toLowerCase() === "admin" ? fallback.role : role,
    };
  } catch {
    // Sign-in still works with an account that has no local profile.
  }
  return fallback;
}

function NotificationMenu({ counts, accountId }: { counts: Record<string, number>; accountId: string }) {
  const storageKey = accountId ? "admin-read-notification-counts:" + accountId : "";
  const [readCounts, setReadCounts] = useState<Record<string, number>>(() => {
    try {
      const saved = storageKey ? JSON.parse(localStorage.getItem(storageKey) ?? "{}") : {};
      return Object.fromEntries(notificationQueues.flatMap(({ key }) =>
        Number.isSafeInteger(saved?.[key]) && saved[key] >= 0 ? [[key, saved[key]]] : []));
    } catch {
      return {};
    }
  });
  const pending = notificationQueues.filter(queue => counts[queue.key] > 0);
  const unread = pending.reduce((sum, { key }) => sum + Math.max(0, counts[key] - (readCounts[key] ?? 0)), 0);
  const countsAvailable = notificationQueues.every(queue => Number.isFinite(counts[queue.key]));

  useEffect(() => {
    setReadCounts(current => {
      const decreased = notificationQueues.filter(({ key }) => counts[key] >= 0 && counts[key] < current[key]);
      if (!decreased.length) return current;
      return { ...current, ...Object.fromEntries(decreased.map(({ key }) => [key, counts[key]])) };
    });
  }, [counts]);

  useEffect(() => {
    if (!storageKey) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(readCounts));
    } catch {
      // Read state stays available for this session if browser storage is disabled.
    }
  }, [storageKey, readCounts]);

  return <Dropdown.Root modal={false}>
    <Dropdown.Trigger asChild>
      <button type="button" className="admin-icon-button admin-notification-button" title="Notifications"
        aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}>
        <Bell size={18} aria-hidden="true" />
        {unread > 0 && <span className="admin-notification-badge" aria-hidden="true">{unread > 99 ? "99+" : unread}</span>}
      </button>
    </Dropdown.Trigger>
    <Dropdown.Portal><Dropdown.Content align="end" sideOffset={8} className="admin-theme admin-menu admin-notification-menu">
      <div className="admin-notification-header">
        <Dropdown.Label className="admin-notification-heading">Notifications</Dropdown.Label>
        <Dropdown.Item className="admin-notification-mark" disabled={!unread} onSelect={event => {
          event.preventDefault();
          setReadCounts(current => ({ ...current, ...Object.fromEntries(pending.map(({ key }) => [key, counts[key]])) }));
        }}>Mark all as read</Dropdown.Item>
      </div>
      {pending.map(({ key, label, path, Icon }) => <Dropdown.Item key={key} asChild>
        <Link to={path}>
          <span className="admin-notification-label"><Icon size={16} aria-hidden="true" />{label}</span>
          <span className="admin-status" data-status={counts[key] > (readCounts[key] ?? 0) ? "pending" : undefined}>{counts[key]}</span>
        </Link>
      </Dropdown.Item>)}
      {!countsAvailable && <p className="admin-notification-empty">Some notification counts are unavailable.</p>}
      {countsAvailable && !pending.length && <p className="admin-notification-empty">You’re all caught up.</p>}
    </Dropdown.Content></Dropdown.Portal>
  </Dropdown.Root>;
}

export function AdminNavbar({ counts }: { counts: Record<string, number> }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const currentPath = pathname.replace(/\/$/, "");
  const title = adminNavigation.flatMap(section => section.links).find(link => currentPath === `/admin/${link.slug}`)?.title ?? "Administration";
  const [{ id, name, role }, setProfile] = useState(readProfile);

  useEffect(() => {
    const previous = document.title;
    document.title = `${title} | Gandhi Bank Admin`;
    return () => { document.title = previous; };
  }, [title]);

  useEffect(() => {
    const updateProfile = () => setProfile(readProfile());
    window.addEventListener("admin-profile-updated", updateProfile);
    return () => window.removeEventListener("admin-profile-updated", updateProfile);
  }, []);

  function signOut() {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    navigate("/admin", { replace: true });
  }

  return (
    <header className="admin-topbar">
      <div className="admin-topbar-context">
        <Dialog.Trigger asChild>
          <button className="admin-icon-button admin-menu-trigger" type="button" aria-label="Open navigation">
            <Menu size={21} aria-hidden="true" />
          </button>
        </Dialog.Trigger>
        {currentPath === "/admin/dashboard" ? <DashboardGreeting name={name} /> : (
          <div className="admin-topbar-title">
            <strong>{title}</strong>
          </div>
        )}
      </div>

      <div className="admin-topbar-actions">
        <NotificationMenu key={id} accountId={id} counts={counts} />
        <Dropdown.Root>
          <Dropdown.Trigger asChild><button type="button" className="admin-icon-button admin-account" aria-label="Account menu" title={name}>
            <span className="admin-avatar" aria-hidden="true">{Array.from(name)[0].toUpperCase()}</span>
            <span className="admin-account-details"><span className="admin-user-name">{name}</span><span className="admin-user-role">{role}</span></span>
          </button></Dropdown.Trigger>
          <Dropdown.Portal><Dropdown.Content align="end" sideOffset={8} className="admin-theme admin-menu">
            <Dropdown.Item asChild><Link to="/admin/settings">Account settings</Link></Dropdown.Item>
            <Dropdown.Item asChild><Link to="/" target="_blank" rel="noopener noreferrer">View public site <ArrowUpRight size={15} aria-hidden="true" /></Link></Dropdown.Item>
            <Dropdown.Separator className="admin-menu-divider" />
            <Dropdown.Item onSelect={signOut}>Sign out <LogOut size={15} aria-hidden="true" /></Dropdown.Item>
          </Dropdown.Content></Dropdown.Portal>
        </Dropdown.Root>
      </div>
    </header>
  );
}
