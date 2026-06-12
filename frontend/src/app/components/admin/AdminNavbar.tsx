import {
  Bell,
  UserCircle,
  LogOut,
  Menu,
} from "lucide-react";

interface Props {
  setSidebarOpen: (
    value: boolean
  ) => void;
}

export function AdminNavbar({
  setSidebarOpen,
}: Props) {
  const user = JSON.parse(
    sessionStorage.getItem("user") || "{}"
  );

  const handleLogout = () => {
    sessionStorage.clear();
    window.location.href = "/admin";
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b shadow-sm">
      <div className="h-16 md:h-20 px-4 md:px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() =>
              setSidebarOpen(true)
            }
            className="lg:hidden"
          >
            <Menu className="w-6 h-6" />
          </button>

          <div>
            <h2 className="text-lg md:text-2xl font-bold text-slate-800">
              Welcome to the Admin Panel 👋
            </h2>

            {/* <p className="hidden md:block text-sm text-slate-500">
              Welcome back 👋
            </p> */}
          </div>
        </div>

        <div className="flex items-center gap-3 md:gap-5">
          <button className="relative">
            <Bell className="w-5 h-5 md:w-6 md:h-6 text-slate-600" />

            <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full" />
          </button>

          <div className="hidden sm:flex items-center gap-3">
            <UserCircle className="w-9 h-9 text-slate-500" />

            <div>
              <p className="font-semibold text-slate-800">
                {user?.name || "Admin"}
              </p>

              <p className="text-xs text-slate-500">
                Administrator
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-3 md:px-4 py-2 rounded-lg transition"
          >
            <LogOut size={16} />
            <span className="hidden md:block">
              Logout
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}