import {
  CalendarDays,
  ClipboardList,
  Heart,
  LayoutDashboard,
  LogOut,
  Search,
  Pill,
  Settings,
  Stethoscope,
  UserCog,
  UserRound,
  Users,
} from "lucide-react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import MainContainer from "../main/MainContainer";
import NotificationBell from "../../components/NotificationBell";

const navSections = [
  {
    heading: "Overview",
    items: [
      { label: "Dashboard", icon: LayoutDashboard, path: "/admin/dashboard" },
    ],
  },
  {
    heading: "People",
    items: [
      { label: "User Accounts", icon: UserRound, path: "/admin/users" },
    ],
  },
  {
    heading: "Health Center",
    items: [
      { label: "Appointments", icon: CalendarDays, path: "/admin/appointments" },
      { label: "Services", icon: Stethoscope, path: "/admin/services" },
      { label: "Medicines", icon: Pill, path: "/admin/medicines" },
      { label: "Records", icon: ClipboardList, path: "/admin/records" },
    ],
  },
  {
    heading: "System",
    items: [
      { label: "Admin Management", icon: UserCog, path: "/admin/management" },
      { label: "Settings", icon: Settings, path: "/admin/settings" },
    ],
  },
];

const AdminLayout = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const adminProfile = (() => {
    try {
      const s = sessionStorage.getItem("adminProfile");
      return s ? JSON.parse(s) : null;
    } catch { return null; }
  })();
  const adminName = adminProfile?.name || "Admin";
  const adminRole = adminProfile?.role || "Administrator";
  const adminInitials = adminName.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();

  const handleLogout = () => {
    sessionStorage.removeItem("adminProfile");
    sessionStorage.removeItem("token");
    navigate("/admin/login");
  };

  return (
    <MainContainer className="bg-[#f0f4f9] text-slate-900">
      <div className="min-h-screen lg:flex">
        <aside className="hidden shrink-0 bg-[#0f172a] text-white lg:flex lg:w-[240px] lg:flex-col">
          <div className="flex h-full flex-col px-4 py-6">
            <div className="flex items-center gap-3 pb-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/20 text-blue-300">
                <Heart className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[13px] font-semibold leading-tight">Health Center</p>
                <p className="text-[11px] text-white/50">Admin Panel</p>
              </div>
            </div>

            <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto">
              {navSections.map(({ heading, items }) => (
                <div key={heading} className="mb-2">
                  <p className="mb-1.5 mt-2 px-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/30 first:mt-0">{heading}</p>
                  <div className="flex flex-col gap-0.5">
                    {items.map(({ label, icon: Icon, path }) => {
                      const active = location.pathname === path;
                      return (
                        <Link
                          key={label}
                          to={path}
                          className={`flex items-center gap-3 rounded-lg px-3 py-2 text-left text-[13px] transition-colors ${active ? "bg-blue-600 font-medium text-white" : "text-white/60 hover:bg-white/5 hover:text-white"}`}
                        >
                          <Icon className="h-4 w-4" />
                          <span>{label}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>

            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              <p className="text-[13px] font-medium">Need help?</p>
              <p className="mt-1.5 text-[11px] leading-relaxed text-white/50">
                Contact IT support for system assistance.
              </p>
            </div>

            <div className="mt-3 flex items-center gap-3 rounded-xl bg-white/5 p-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-500 text-xs font-bold text-white">
                {adminInitials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-medium">{adminName}</p>
                <p className="truncate text-[11px] text-white/45">{adminRole}</p>
              </div>
              <button type="button" onClick={handleLogout} className="rounded-lg p-1.5 text-white/50 transition-colors hover:bg-white/10 hover:text-white" title="Logout">
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </aside>

        <div className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-[1120px] px-5 py-5 lg:px-8">
            <header className="mb-5 flex items-center justify-between gap-4">
              <div className="relative w-full max-w-sm">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search patients, appointments..."
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="flex shrink-0 items-center gap-3">
                <NotificationBell type="admin" />
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                    {adminInitials}
                  </div>
                  <div className="hidden sm:block">
                    <p className="text-[13px] font-semibold text-slate-800">{adminName}</p>
                    <p className="text-[11px] text-slate-400">{adminRole}</p>
                  </div>
                </div>
              </div>
            </header>

            {children}
          </div>
        </div>
      </div>
    </MainContainer>
  );
};

export default AdminLayout;
