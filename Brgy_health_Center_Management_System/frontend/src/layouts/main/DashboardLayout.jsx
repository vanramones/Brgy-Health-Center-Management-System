import {
  ClipboardList,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Pill,
  Search,
  Stethoscope,
  UserRound,
  X,
} from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import MainContainer from "./MainContainer";
import NotificationBell from "../../components/NotificationBell";
import { apiFetch } from "../../services/auth";

const getStoredUserProfile = () => {
  try {
    const stored = sessionStorage.getItem("userProfile");
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
};

const navSections = [
  {
    heading: "Overview",
    items: [
      { label: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
    ],
  },
  {
    heading: "Health Center",
    items: [
      { label: "Services", icon: Stethoscope, path: "/services" },
      { label: "Medicines", icon: Pill, path: "/medicines" },
    ],
  },
  {
    heading: "My Records",
    items: [
      { label: "Health Records", icon: ClipboardList, path: "/health-records" },
    ],
  },
  {
    heading: "Account",
    items: [
      { label: "My Profile", icon: UserRound, path: "/profile" },
    ],
  },
];

const DashboardLayout = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close mobile drawer on route change
  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  // Heartbeat: keep user session alive every 30 seconds
  useEffect(() => {
    const profile = getStoredUserProfile();
    if (!profile?.email || !profile?.name) return;

    const sendHeartbeat = () => {
      try {
        apiFetch("/api/sessions/heartbeat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: profile.email, name: profile.name }),
        });
      } catch (_) {}
    };

    sendHeartbeat();
    const interval = setInterval(sendHeartbeat, 30000);
    return () => clearInterval(interval);
  }, []);

  const userProfile = getStoredUserProfile();
  const userName = userProfile?.name || "Guest User";
  const userEmail = userProfile?.email || "user@barangay.gov.ph";
  const userInitials = userName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join("");

  const handleLogout = () => {
    // Remove online session from server
    if (userProfile?.email) {
      try {
        apiFetch("/api/sessions/logout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: userProfile.email }),
        });
      } catch (_) {}
    }
    sessionStorage.removeItem("userProfile");
    sessionStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <MainContainer className="app-bg text-slate-900">
      <div className="min-h-screen lg:flex">
        <aside
          className="relative hidden shrink-0 overflow-hidden text-white lg:flex lg:w-[252px] lg:flex-col"
          style={{
            background:
              "linear-gradient(180deg, #0b1e63 0%, #0f2475 35%, #0a1a55 100%)",
          }}
        >
          {/* Decorative glows */}
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-blue-400/15 blur-3xl" />
          <div className="pointer-events-none absolute -left-12 bottom-20 h-44 w-44 rounded-full bg-emerald-400/10 blur-3xl" />

          <div className="relative flex h-full flex-col px-4 py-6">
            <div className="flex items-center gap-3 pb-7">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-400/30 to-blue-600/40 ring-1 ring-white/20 backdrop-blur">
                <Heart className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-[14px] font-semibold leading-tight tracking-tight">Health Center</p>
                <p className="text-[11px] text-white/55">Patient Portal</p>
              </div>
            </div>

            <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto">
              {navSections.map(({ heading, items }) => (
                <div key={heading} className="mb-2">
                  <p className="mb-1.5 mt-2 px-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/40 first:mt-0">{heading}</p>
                  <div className="flex flex-col gap-0.5">
                    {items.map(({ label, icon: Icon, path }) => {
                      const active = location.pathname === path;
                      return (
                        <Link
                          key={label}
                          to={path}
                          className={`group relative flex items-center gap-3 rounded-xl px-3 py-2 text-left text-[13px] transition-all duration-200 ${
                            active
                              ? "bg-gradient-to-r from-blue-500 to-indigo-500 font-semibold text-white shadow-[0_6px_20px_-6px_rgba(59,109,240,0.6)]"
                              : "text-white/65 hover:bg-white/[0.07] hover:text-white"
                          }`}
                        >
                          {active && (
                            <span className="absolute left-0 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r-full bg-white/90" />
                          )}
                          <Icon className={`h-4 w-4 transition-transform group-hover:scale-110 ${active ? "text-white" : "text-white/70"}`} />
                          <span>{label}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>

            <div className="rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3.5 backdrop-blur">
              <div className="flex items-center gap-2">
                <span className="inline-block h-2 w-2 rounded-full bg-emerald-400 pulse-dot" />
                <p className="text-[13px] font-semibold">Need help?</p>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-white/55">
                Contact your barangay health center for assistance.
              </p>
            </div>

            <div className="mt-3 flex items-center gap-3 rounded-2xl border border-white/5 bg-white/[0.06] p-3 backdrop-blur">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-[11px] font-bold text-white ring-2 ring-white/10">
                {userInitials || "GU"}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-medium">{userName}</p>
                <p className="truncate text-[11px] text-white/50">{userEmail}</p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg p-1.5 text-white/55 transition hover:bg-rose-500/20 hover:text-rose-200"
                title="Logout"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </aside>

        {/* Mobile drawer overlay */}
        {mobileOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden animate-fade-in"
            onClick={() => setMobileOpen(false)}
          />
        )}

        {/* Mobile drawer */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 w-[260px] overflow-hidden text-white shadow-2xl transition-transform duration-300 lg:hidden ${
            mobileOpen ? "translate-x-0" : "-translate-x-full"
          }`}
          style={{ background: "linear-gradient(180deg, #0b1e63 0%, #0f2475 35%, #0a1a55 100%)" }}
        >
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-blue-400/15 blur-3xl" />
          <div className="pointer-events-none absolute -left-12 bottom-20 h-44 w-44 rounded-full bg-emerald-400/10 blur-3xl" />

          <div className="relative flex h-full flex-col px-4 py-6">
            <div className="flex items-center justify-between pb-7">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-400/30 to-blue-600/40 ring-1 ring-white/20 backdrop-blur">
                  <Heart className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="text-[14px] font-semibold leading-tight tracking-tight">Health Center</p>
                  <p className="text-[11px] text-white/55">Patient Portal</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1.5 text-white/65 transition hover:bg-white/10 hover:text-white"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto">
              {navSections.map(({ heading, items }) => (
                <div key={heading} className="mb-2">
                  <p className="mb-1.5 mt-2 px-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/40 first:mt-0">{heading}</p>
                  <div className="flex flex-col gap-0.5">
                    {items.map(({ label, icon: Icon, path }) => {
                      const active = location.pathname === path;
                      return (
                        <Link
                          key={label}
                          to={path}
                          className={`relative flex items-center gap-3 rounded-xl px-3 py-2 text-[13px] transition-all ${
                            active
                              ? "bg-gradient-to-r from-blue-500 to-indigo-500 font-semibold text-white shadow-[0_6px_20px_-6px_rgba(59,109,240,0.6)]"
                              : "text-white/65 hover:bg-white/[0.07] hover:text-white"
                          }`}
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

            <div className="mt-3 flex items-center gap-3 rounded-2xl border border-white/5 bg-white/[0.06] p-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-[11px] font-bold text-white ring-2 ring-white/10">
                {userInitials || "GU"}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-medium">{userName}</p>
                <p className="truncate text-[11px] text-white/50">{userEmail}</p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg p-1.5 text-white/55 transition hover:bg-rose-500/20 hover:text-rose-200"
                title="Logout"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </aside>

        <div className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-[1180px] px-4 py-5 sm:px-5 lg:px-8">
            <header className="mb-6 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-600 shadow-sm transition hover:border-blue-200 hover:text-blue-600 lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </button>

              <div className="relative w-full max-w-md">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search services, appointments..."
                  className="w-full rounded-xl border border-slate-200/80 bg-white/80 py-2.5 pl-10 pr-4 text-[13px] text-slate-700 shadow-sm outline-none backdrop-blur transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                />
              </div>

              <div className="flex shrink-0 items-center gap-3">
                <NotificationBell type="user" email={userEmail} />
                <div className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-white/80 px-2.5 py-1.5 shadow-sm backdrop-blur">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 text-[11px] font-bold text-white ring-2 ring-white">
                    {userInitials || "GU"}
                  </div>
                  <div className="hidden sm:block pr-1.5">
                    <p className="text-[12.5px] font-semibold leading-tight text-slate-800">{userName}</p>
                    <p className="text-[10.5px] text-slate-400">Resident</p>
                  </div>
                </div>
              </div>
            </header>

            <div className="animate-fade-up">
              {children}
            </div>
          </div>
        </div>
      </div>
    </MainContainer>
  );
};

export default DashboardLayout;
