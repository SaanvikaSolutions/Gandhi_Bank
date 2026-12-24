import {
  LayoutDashboard,
  Gavel,
  Users,
  Briefcase,
  UserCheck,
  Download,
  Settings,
  MapPinned,
  Landmark,
  X,
  MapPin, // Added for Branches
  Clock, // Added for History
  Film, // Added for Media Management
  FileText, // Added for Loan Management
  Image, // Added for Hero Banner
  Percent, // Added for Interest Rates
  ShieldCheck,
} from "lucide-react";

import { NavLink } from "react-router-dom";

const menuItems = [
  {
    title: "Dashboard",
    icon: LayoutDashboard,
    path: "/admin/dashboard",
  },
  {
    title: "Auctions",
    icon: Gavel,
    path: "/admin/auctions",
  },
  // --- New About Section ---
  {
    title: "Branches",
    icon: MapPin,
    path: "/admin/branches",
  },
  {
    title: "History",
    icon: Clock,
    path: "/admin/history",
  },
  {
    title: "Management",
    icon: Users,
    path: "/admin/management",
  },
  {
    title: "Media Management",
    icon: Film,
    path: "/admin/media",
  },
  {
    title: "Auditors Reports",
    icon: ShieldCheck,
    path: "/admin/auditors-reports",
  },
  {
    title: "Annual Reports",
    icon: FileText,
    path: "/admin/annual-reports",
  },
  // --- Loan Management Section ---
  {
    title: "Loan Categories",
    icon: Landmark,
    path: "/admin/loan-categories",
  },
  {
    title: "Loan Management",
    icon: FileText,
    path: "/admin/loans",
  },
  // --- Service Management Section ---
  {
    title: "Service Categories",
    icon: Landmark,
    path: "/admin/service-categories",
  },
  {
    title: "Service Management",
    icon: FileText,
    path: "/admin/service-pages",
  },
  // --- Hero Banner Section ---
  {
    title: "Hero Banners",
    icon: Image,
    path: "/admin/hero-banners",
  },
  {
    title: "Interest Rates",
    icon: Percent,
    path: "/admin/interest-rates",
  },
  // -------------------------
  {
    title: "Contacts",
    icon: Users,
    path: "/admin/contacts",
  },
  {
    title: "Careers",
    icon: Briefcase,
    path: "/admin/careers",
  },
  {
    title: "Applicants",
    icon: UserCheck,
    path: "/admin/applicants",
  },
  {
    title: "Downloads",
    icon: Download,
    path: "/admin/downloads",
  },
  {
    title: "Contact Settings",
    icon: MapPinned,
    path: "/admin/contact-settings",
  },
  {
    title: "Settings",
    icon: Settings,
    path: "/admin/settings",
  },
];

interface Props {
  open: boolean;
  setOpen: (value: boolean) => void;
}

const user = JSON.parse(
  sessionStorage.getItem("user") || "{}"
);

export function AdminSidebar({
  open,
  setOpen,
}: Props) {
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-brand-navy/40 z-40 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        className={`
          fixed left-0 top-0 z-50 h-screen w-64
          bg-brand-navy text-white shadow-xl
          transform transition-transform duration-300
          ${open ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0
        `}
      >
        <div className="h-20 flex items-center justify-between px-6 border-b border-slate-800">
          <div className="flex items-center">
            <Landmark className="w-8 h-8 text-blue-400" />
            <div className="ml-3">
              <h1 className="font-bold text-lg">Gandhi Bank</h1>
              <p className="text-xs text-slate-400">Admin Panel</p>
            </div>
          </div>
          <button className="lg:hidden" onClick={() => setOpen(false)}>
            <X size={20} />
          </button>
        </div>

        <nav className="p-4 space-y-2 overflow-y-auto h-[calc(100vh-160px)]">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                    isActive
                      ? "bg-blue-600 text-white"
                      : "text-slate-300 hover:bg-slate-800"
                  }`
                }
              >
                <Icon size={20} />
                <span>{item.title}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="absolute bottom-0 w-full border-t border-slate-800 p-4 bg-brand-navy">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold">
              {user?.name?.charAt(0)?.toUpperCase() || "A"}
            </div>
            <div>
              <p className="text-sm font-semibold text-white">
                {user?.name || "Admin"}
              </p>
              <p className="text-xs text-slate-400">Administrator</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}