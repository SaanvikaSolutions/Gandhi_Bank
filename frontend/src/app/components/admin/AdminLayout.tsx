import { Outlet, useLocation } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { AdminSidebar } from "./AdminSidebar";
import { AdminNavbar } from "./AdminNavbar";
import { Toaster } from "../ui/sonner";
import { AdminConfirmations } from "./AdminPrimitives";
import API from "../../../api/api";
import { AdminLanguageProvider, AdminText, useAdminLanguage } from "./AdminLanguage";

export function AdminLayout() {
  const { t: translateLabel } = useAdminLanguage();
  const [navigationOpen, setNavigationOpen] = useState(false);
  const { pathname } = useLocation();
  const previousPath = useRef(pathname);
  const main = useRef<HTMLElement>(null);
  const drawerNavigation = useRef(false);
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem("admin-sidebar-collapsed") === "true");
  const [density, setDensity] = useState(() => localStorage.getItem("admin-density") || "comfortable");
  const [counts, setCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    const sync = () => setDensity(localStorage.getItem("admin-density") || "comfortable");
    window.addEventListener("admin-preferences", sync);
    return () => window.removeEventListener("admin-preferences", sync);
  }, []);

  useEffect(() => {
    let active = true;
    let revision = 0;
    const loadCounts = async () => {
      const current = ++revision;
      try {
        const { data } = await API.get<{ counts: Record<string, number> }>("/admin/queue-counts");
        if (active && revision === current) setCounts(data.counts ?? {});
      } catch {
        if (active && revision === current) setCounts({});
      }
    };
    void loadCounts();
    const timer = window.setInterval(() => { if (!document.hidden) void loadCounts(); }, 90_000);
    window.addEventListener("admin-queues-updated", loadCounts);
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener("admin-queues-updated", loadCounts);
    };
  }, [pathname]);

  function toggleSidebar() {
    localStorage.setItem("admin-sidebar-collapsed", String(!collapsed));
    setCollapsed(!collapsed);
  }

  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    setNavigationOpen(false);
    window.scrollTo(0, 0);
    const focus = window.requestAnimationFrame(() => main.current?.focus({ preventScroll: true }));
    return () => window.cancelAnimationFrame(focus);
  }, [pathname]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 64rem)");
    const closeWhenWide = () => {
      if (desktop.matches) setNavigationOpen(false);
    };
    desktop.addEventListener("change", closeWhenWide);
    return () => desktop.removeEventListener("change", closeWhenWide);
  }, []);

  return (
    <AdminLanguageProvider>
    <Dialog.Root open={navigationOpen} onOpenChange={setNavigationOpen}>
      <div className="admin-theme admin-shell" data-sidebar-collapsed={collapsed} data-density={density}>
        <a className="admin-skip-link" href="#admin-main" onClick={() => main.current?.focus()}><AdminText text="Skip to content" /></a>
        <aside className="admin-sidebar"><AdminSidebar counts={counts} collapsed={collapsed} onToggle={toggleSidebar} /></aside>
        <div className="admin-workspace">
          <AdminNavbar counts={counts} />
          <main id="admin-main" ref={main} tabIndex={-1} className="admin-main">
            <AdminConfirmations><Outlet /></AdminConfirmations>
          </main>
        </div>
      </div>
      <Dialog.Portal>
        <Dialog.Overlay className="admin-drawer-backdrop" />
        <Dialog.Content className="admin-theme admin-drawer" aria-describedby={undefined} onCloseAutoFocus={event => {
          if (!drawerNavigation.current) return;
          event.preventDefault();
          drawerNavigation.current = false;
          main.current?.focus({ preventScroll: true });
        }}>
          <Dialog.Title className="sr-only"><AdminText text="Administration navigation" /></Dialog.Title>
          <Dialog.Close asChild>
            <button className="admin-icon-button admin-drawer-close" type="button" aria-label={translateLabel("Close navigation")}>
              <X size={21} aria-hidden="true" />
            </button>
          </Dialog.Close>
          <AdminSidebar counts={counts} onNavigate={() => {
            drawerNavigation.current = true;
            setNavigationOpen(false);
          }} />
        </Dialog.Content>
      </Dialog.Portal>
      <Toaster position="bottom-center" closeButton richColors duration={6000} theme="light"
        className="admin-toasts" containerAriaLabel="Admin notifications"
        offset={{ bottom: "var(--admin-toast-bottom)" }}
        mobileOffset={{ bottom: "var(--admin-toast-bottom)", left: "1rem", right: "1rem" }} />
    </Dialog.Root>
    </AdminLanguageProvider>
  );
}
