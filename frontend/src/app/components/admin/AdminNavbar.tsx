import { AdminText } from "./AdminLanguage";
import { ArrowUpRight, Bell, LogOut, Mail, Menu, ShieldCheck, UserCheck } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import * as Dialog from "@radix-ui/react-dialog";
import * as Dropdown from "@radix-ui/react-dropdown-menu";
import { adminNavigation } from "./AdminSidebar";
import { adminLanguages, useAdminLanguage } from "./AdminLanguage";
import { AdminPageSearch } from "./AdminPageSearch";

const bankTimeZone = "Asia/Kolkata";
const dashboardTime = new Intl.DateTimeFormat("en-IN", {
  timeZone: bankTimeZone, hour: "numeric", minute: "2-digit", hour12: true,
});
const notificationDate = new Intl.DateTimeFormat("en-IN", {
  timeZone: bankTimeZone, day: "numeric", month: "short", year: "numeric",
});
const bankHour = new Intl.DateTimeFormat("en-IN", {
  timeZone: bankTimeZone, hour: "numeric", hourCycle: "h23",
});
const notificationQueues = [
  { key: "contacts", label: "Pending enquiries", path: "/admin/contacts?status=Pending", Icon: Mail },
  { key: "applicants", label: "New applications", path: "/admin/applicants?status=Applied", Icon: UserCheck },
  { key: "document-verification", label: "Pending document proofs", path: "/admin/document-verification", Icon: ShieldCheck },
] as const;
type QueueKey = typeof notificationQueues[number]["key"];
type QueueCounts = Partial<Record<QueueKey, number>>;
type Notification = { queue: QueueKey; count: number; unread: number; seenAt: number };
type NotificationHistory = { observed: QueueCounts; entries: Notification[] };
const historyLimit = 100;

function queueCounts(value: QueueCounts | undefined): QueueCounts {
  return Object.fromEntries(notificationQueues.flatMap(({ key }) => {
    const count = value?.[key];
    return typeof count === "number" && Number.isSafeInteger(count) && count >= 0 ? [[key, count]] : [];
  }));
}

function readHistory(key: string): NotificationHistory | undefined {
  if (!key) return;
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "null") as NotificationHistory | null;
    if (!Array.isArray(saved?.entries)) return;
    return {
      observed: queueCounts(saved.observed),
      entries: saved.entries.filter(entry => entry && notificationQueues.some(queue => queue.key === entry.queue)
        && Number.isSafeInteger(entry.count) && entry.count > 0
        && Number.isSafeInteger(entry.unread) && entry.unread >= 0 && entry.unread <= entry.count
        && Number.isSafeInteger(entry.seenAt) && Number.isFinite(new Date(entry.seenAt).getTime())).slice(0, historyLimit),
    };
  } catch {
    // History is still available for the current session if storage is blocked.
  }
}

function readLegacyCounts(accountId: string): QueueCounts {
  try {
    return accountId ? queueCounts(JSON.parse(localStorage.getItem("admin-read-notification-counts:" + accountId) ?? "{}")) : {};
  } catch {
    return {};
  }
}

function recordNotifications(history: NotificationHistory, counts: QueueCounts, legacyRead: QueueCounts): NotificationHistory {
  const observed = { ...history.observed };
  const seenAt = Math.max(Date.now(), (history.entries[0]?.seenAt ?? 0) + 1);
  const entries: Notification[] = [];
  let changed = false;
  for (const { key } of notificationQueues) {
    const count = counts[key];
    const previous = observed[key];
    if (count === undefined || count === previous) continue;
    changed = true;
    observed[key] = count;
    const added = count - (previous ?? 0);
    if (added > 0) {
      const unread = previous === undefined ? Math.max(0, added - (legacyRead[key] ?? 0)) : added;
      entries.push({ queue: key, count: added, unread, seenAt });
    }
  }
  return changed ? { observed, entries: [...entries, ...history.entries].slice(0, historyLimit) } : history;
}

function DashboardGreeting({ name }: { name: string }) {
  const { t, locale } = useAdminLanguage();
  const dashboardDate = new Intl.DateTimeFormat(locale, {
    timeZone: bankTimeZone, weekday: "long", day: "numeric", month: "long",
  });
  const time = new Intl.DateTimeFormat(locale, { timeZone: bankTimeZone, hour: "numeric", minute: "2-digit", hour12: true });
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
      <strong>{t(greeting)}, {name}</strong>
      <time dateTime={now.toISOString()}>
        {dashboardDate.format(now)} · {time.format(now)} IST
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
  const { t } = useAdminLanguage();
  const storageKey = accountId ? "admin-notification-history:" + accountId : "";
  const [history, setHistory] = useState<NotificationHistory>(() => readHistory(storageKey) ?? { observed: {}, entries: [] });
  const currentHistory = useRef(history);
  const unread = history.entries.reduce((sum, entry) => sum + entry.unread, 0);
  const countsAvailable = notificationQueues.every(queue => Number.isFinite(counts[queue.key]));

  const updateHistory = useCallback((update: (current: NotificationHistory) => NotificationHistory) => {
    const current = currentHistory.current;
    const next = update(current);
    if (next === current) return;
    currentHistory.current = next;
    setHistory(next);
    try {
      if (storageKey) localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // The current session still keeps its history if writing fails.
    }
  }, [storageKey]);

  useEffect(() => {
    updateHistory(current => recordNotifications(current, queueCounts(counts), readLegacyCounts(accountId)));
  }, [accountId, counts, updateHistory]);

  useEffect(() => {
    if (!storageKey) return;
    function syncHistory(event: StorageEvent) {
      if (event.key !== storageKey) return;
      const next = readHistory(storageKey) ?? { observed: {}, entries: [] };
      currentHistory.current = next;
      setHistory(next);
    }
    window.addEventListener("storage", syncHistory);
    return () => window.removeEventListener("storage", syncHistory);
  }, [storageKey]);

  return <Dropdown.Root modal={false}>
    <Dropdown.Trigger asChild>
      <button type="button" className="admin-icon-button admin-notification-button" title={t("Notifications")}
        aria-label={unread ? t("Notifications") + " (" + unread + ")" : t("Notifications")}>
        <Bell size={18} aria-hidden="true" />
        {unread > 0 && <span className="admin-notification-badge" aria-hidden="true">{unread > 99 ? "99+" : unread}</span>}
      </button>
    </Dropdown.Trigger>
    <Dropdown.Portal><Dropdown.Content align="end" sideOffset={8} className="admin-theme admin-menu admin-notification-menu">
      <div className="admin-notification-header">
        <Dropdown.Label className="admin-notification-heading"><AdminText text={"Notifications"} /></Dropdown.Label>
        <Dropdown.Item className="admin-notification-mark" disabled={!unread} onSelect={event => {
          event.preventDefault();
          updateHistory(current => ({ ...current, entries: current.entries.map(entry => ({ ...entry, unread: 0 })) }));
        }}><AdminText text={"Mark all as read"} /></Dropdown.Item>
      </div>
      {history.entries.map(entry => {
        const queue = notificationQueues.find(item => item.key === entry.queue);
        if (!queue) return null;
        const { label, path, Icon } = queue;
        const date = new Date(entry.seenAt);
        return <Dropdown.Item key={entry.queue + ":" + entry.seenAt} asChild>
          <Link to={path}>
            <span className="admin-notification-label">
              <Icon size={16} aria-hidden="true" />
              <span>{t(label)}<time dateTime={date.toISOString()}>{notificationDate.format(date)} · {dashboardTime.format(date)} IST</time></span>
            </span>
            <span className="admin-status" data-status={entry.unread ? "pending" : undefined}>{entry.count}</span>
          </Link>
        </Dropdown.Item>;
      })}
      {!countsAvailable && <p className="admin-notification-empty"><AdminText text={"Some notification counts are unavailable."} /></p>}
      {countsAvailable && !history.entries.length && <p className="admin-notification-empty"><AdminText text={"You’re all caught up."} /></p>}
    </Dropdown.Content></Dropdown.Portal>
  </Dropdown.Root>;
}

export function AdminNavbar({ counts }: { counts: Record<string, number> }) {
  const { t, language, setLanguage, textSize, setTextSize } = useAdminLanguage();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const currentPath = pathname.replace(/\/$/, "");
  const title = adminNavigation.flatMap(section => section.links).find(link => currentPath === `/admin/${link.slug}`)?.title ?? "Administration";
  const translatedTitle = t(title);
  const [{ id, name, role }, setProfile] = useState(readProfile);

  useEffect(() => {
    const previous = document.title;
    document.title = `${translatedTitle} | Gandhi Bank Admin`;
    return () => { document.title = previous; };
  }, [translatedTitle]);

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
          <button className="admin-icon-button admin-menu-trigger" type="button" aria-label={t("Open navigation")}>
            <Menu size={21} aria-hidden="true" />
          </button>
        </Dialog.Trigger>
        {currentPath === "/admin/dashboard" ? <DashboardGreeting name={name} /> : (
          <div className="admin-topbar-title">
            <strong>{translatedTitle}</strong>
          </div>
        )}
      </div>

      <AdminPageSearch key={currentPath} />
      <div className="admin-topbar-actions">
        <NotificationMenu key={id} accountId={id} counts={counts} />
        <Dropdown.Root>
          <Dropdown.Trigger asChild><button type="button" className="admin-icon-button admin-account" aria-label={t("Account menu")} title={name}>
            <span className="admin-avatar" aria-hidden="true">{Array.from(name)[0].toUpperCase()}</span>
            <span className="admin-account-details"><span className="admin-user-name">{name}</span><span className="admin-user-role">{t(role)}</span></span>
          </button></Dropdown.Trigger>
          <Dropdown.Portal><Dropdown.Content align="end" sideOffset={8} className="admin-theme admin-menu">
            <Dropdown.Item asChild><Link to="/admin/settings">{t("Account settings")}</Link></Dropdown.Item>
            <Dropdown.Sub>
              <Dropdown.SubTrigger>{t("Language")} <span>{adminLanguages.find(option => option.code === language)?.label}</span></Dropdown.SubTrigger>
              <Dropdown.Portal>
                <Dropdown.SubContent className="admin-theme admin-menu admin-preference-menu" sideOffset={6} alignOffset={-4}>
                  <Dropdown.RadioGroup value={language} onValueChange={value => {
                    const next = adminLanguages.find(option => option.code === value);
                    if (next) setLanguage(next.code);
                  }}>
                    {adminLanguages.map(option => <Dropdown.RadioItem key={option.code} value={option.code}>
                      <span lang={option.code}>{option.label}</span>
                      <Dropdown.ItemIndicator aria-hidden="true">✓</Dropdown.ItemIndicator>
                    </Dropdown.RadioItem>)}
                  </Dropdown.RadioGroup>
                </Dropdown.SubContent>
              </Dropdown.Portal>
            </Dropdown.Sub>
            <Dropdown.Sub>
              <Dropdown.SubTrigger>{t("Text size")} <span>{t(textSize === "larger" ? "Larger" : "Standard")}</span></Dropdown.SubTrigger>
              <Dropdown.Portal>
                <Dropdown.SubContent className="admin-theme admin-menu admin-preference-menu" sideOffset={6} alignOffset={-4}>
                  <Dropdown.RadioGroup value={textSize} onValueChange={value => setTextSize(value === "larger" ? "larger" : "standard")}>
                    <Dropdown.RadioItem value="standard">{t("Standard")} <Dropdown.ItemIndicator aria-hidden="true">✓</Dropdown.ItemIndicator></Dropdown.RadioItem>
                    <Dropdown.RadioItem value="larger">{t("Larger")} <Dropdown.ItemIndicator aria-hidden="true">✓</Dropdown.ItemIndicator></Dropdown.RadioItem>
                  </Dropdown.RadioGroup>
                </Dropdown.SubContent>
              </Dropdown.Portal>
            </Dropdown.Sub>
            <Dropdown.Separator className="admin-menu-divider" />
            <Dropdown.Item asChild><Link to="/" target="_blank" rel="noopener noreferrer">{t("View public site")} <ArrowUpRight size={15} aria-hidden="true" /></Link></Dropdown.Item>
            <Dropdown.Separator className="admin-menu-divider" />
            <Dropdown.Item onSelect={signOut}>{t("Sign out")} <LogOut size={15} aria-hidden="true" /></Dropdown.Item>
          </Dropdown.Content></Dropdown.Portal>
        </Dropdown.Root>
      </div>
    </header>
  );
}
