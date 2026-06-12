import {
  LayoutDashboard,
  Gavel,
  Users,
  Briefcase,
  UserCheck,
  Download,
  Settings,
  Landmark,
  X,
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
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={() =>
            setOpen(false)
          }
        />
      )}

      <aside
        className={`
          fixed left-0 top-0 z-50 h-screen w-64
          bg-slate-900 text-white shadow-xl
          transform transition-transform duration-300
          ${open ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0
        `}
      >
        <div className="h-20 flex items-center justify-between px-6 border-b border-slate-800">
          <div className="flex items-center">
            <Landmark className="w-8 h-8 text-blue-400" />

            <div className="ml-3">
              <h1 className="font-bold text-lg">
                Gandhi Bank
              </h1>

              <p className="text-xs text-slate-400">
                Admin Panel
              </p>
            </div>
          </div>

          <button
            className="lg:hidden"
            onClick={() =>
              setOpen(false)
            }
          >
            <X size={20} />
          </button>
        </div>

        <nav className="p-4 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() =>
                  setOpen(false)
                }
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isActive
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
        <div className="border-t border-slate-800 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold">
              {user?.name?.charAt(0)?.toUpperCase() || "A"}
            </div>

            <div>
              <p className="text-sm font-semibold text-white">
                {user?.name || "Admin"}
              </p>

              <p className="text-xs text-slate-400">
                Administrator
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}