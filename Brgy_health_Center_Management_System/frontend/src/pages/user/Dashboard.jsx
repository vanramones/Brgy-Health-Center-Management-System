import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../layouts/main/DashboardLayout";
import { appointmentStore } from "../../services/appointmentStore";
import { apiFetch } from "../../services/auth";
import {
  Activity,
  CalendarDays,
  ChevronRight,
  Clock3,
  Heart,
  Pill,
  ShieldPlus,
  UserRound,
  Bell,
  ClipboardList,
} from "lucide-react";

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
};

const statusColor = {
  Scheduled: "bg-amber-50 text-amber-600",
  "In Progress": "bg-blue-50 text-blue-600",
  Completed: "bg-emerald-50 text-emerald-600",
  Cancelled: "bg-rose-50 text-rose-500",
};

const getOpenStatus = () => {
  const now = new Date();
  const day = now.getDay();
  const h = now.getHours();
  const m = now.getMinutes();
  const time = h * 60 + m;

  if (day === 0) return { open: false, label: "Closed Today", sub: "Sunday – no operations." };
  if (day === 6) {
    if (time >= 480 && time < 720) return { open: true, label: "Open Now", sub: "Saturday hours until 12:00 PM." };
    return { open: false, label: "Closed", sub: "Saturday hours: 8 AM – 12 PM." };
  }
  if (time >= 480 && time < 1020) return { open: true, label: "Open Now", sub: "Walk-in services available." };
  return { open: false, label: "Closed", sub: "Mon–Fri hours: 8 AM – 5 PM." };
};

const Dashboard = () => {
  const navigate = useNavigate();
  const stored = sessionStorage.getItem("userProfile");
  const userProfile = stored ? JSON.parse(stored) : null;
  const userName = userProfile?.name || "Guest User";

  const [appointments, setAppointments] = useState([]);
  const [stats, setStats] = useState({ total: 0, scheduled: 0, inProgress: 0, completed: 0 });
  const [healthRecords, setHealthRecords] = useState([]);

  useEffect(() => {
    const load = async () => {
      let data;
      if (userProfile?.email) {
        data = await appointmentStore.getByUser(userProfile.email);
      } else if (userProfile?.name) {
        data = await appointmentStore.getByUser(userProfile.name);
      } else {
        data = [];
      }
      setAppointments(data);
      const s = { total: data.length, scheduled: 0, inProgress: 0, completed: 0 };
      data.forEach((a) => {
        if (a.status === "Scheduled") s.scheduled++;
        else if (a.status === "In Progress") s.inProgress++;
        else if (a.status === "Completed") s.completed++;
      });
      setStats(s);
    };
    load();
  }, []);

  useEffect(() => {
    const loadRecords = async () => {
      try {
        const params = new URLSearchParams();
        if (userProfile?.email) params.set("email", userProfile.email);
        if (userProfile?.name) params.set("patient", userProfile.name);
        if (!params.toString()) return;
        const res = await apiFetch(`/api/health-records/user?${params.toString()}`);
        const json = await res.json();
        setHealthRecords(json.data || []);
      } catch {
        setHealthRecords([]);
      }
    };
    loadRecords();
    const interval = setInterval(loadRecords, 3000);
    return () => clearInterval(interval);
  }, [userProfile?.email, userProfile?.name]);

  const upcoming = appointments
    .filter((a) => a.status === "Scheduled" || a.status === "In Progress")
    .slice(0, 4);

  const featureCards = [
    {
      title: "Book Appointment",
      description: "Schedule a visit with your health center team for checkups, vaccines, and more.",
      action: "Go to book appointment",
      icon: CalendarDays,
      accent: "bg-blue-50 text-blue-600",
      path: "/services",
    },
    {
      title: "Medicines & Supplies",
      description: "View available medicines and medical supplies at the health center.",
      action: "Go to medicines",
      icon: Pill,
      accent: "bg-emerald-50 text-emerald-600",
      path: "/medicines",
    },
    {
      title: "My Health Records",
      description: "Track your appointment history, vaccinations, and medical records.",
      action: "Go to health records",
      icon: ClipboardList,
      accent: "bg-violet-50 text-violet-500",
      path: "/health-records",
    },
  ];

  const reminders = [
    { title: "Stay Hydrated", description: "Drink at least 8 glasses of water daily.", icon: ShieldPlus },
    { title: "Regular Checkups", description: "Visit the health center at least once a year.", icon: CalendarDays },
    { title: "Get Vaccinated", description: "Keep your immunizations up to date.", icon: Bell },
  ];

  const operatingHours = [
    { day: "Monday - Friday", hours: "8:00 AM - 5:00 PM" },
    { day: "Saturday", hours: "8:00 AM - 12:00 PM" },
    { day: "Sunday", hours: "Closed", closed: true },
  ];

  const openStatus = getOpenStatus();

  return (
    <DashboardLayout>
      <section
        className="relative overflow-hidden rounded-3xl px-6 py-8 text-white shadow-[0_20px_60px_-20px_rgba(28,64,179,0.55)] sm:px-9 sm:py-10"
        style={{
          background:
            "linear-gradient(135deg, #0b1e63 0%, #1c40b3 45%, #2553d6 75%, #3b6df0 100%)",
        }}
      >
        {/* Decorative shapes */}
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-gradient-to-br from-white/15 to-transparent blur-2xl" />
        <div className="pointer-events-none absolute -bottom-10 right-24 h-40 w-40 rounded-full bg-emerald-400/20 blur-2xl" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:radial-gradient(rgba(255,255,255,0.5)_1px,transparent_1px)] [background-size:18px_18px]" />

        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-medium tracking-wide text-white/85 backdrop-blur">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-300 pulse-dot" />
              <span>Patient Portal</span>
            </div>
            <p className="mt-4 text-[13px] font-medium tracking-wide text-blue-100">{getGreeting()},</p>
            <h1 className="mt-1 text-[26px] font-bold leading-tight tracking-tight sm:text-[34px]">{userName}</h1>
            <p className="mt-3 max-w-lg text-[13.5px] leading-relaxed text-blue-100/85 sm:text-[14px]">
              Welcome to your Barangay Health Center portal. Book appointments, browse services, and manage your health information securely.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate("/services")}
                className="group inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-[13px] font-semibold text-[#1c40b3] shadow-lg shadow-blue-900/30 transition hover:-translate-y-0.5 hover:bg-blue-50"
              >
                <CalendarDays className="h-4 w-4" />
                <span>Book Appointment</span>
                <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </button>
              <button
                type="button"
                onClick={() => navigate("/services")}
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/[0.08] px-5 py-2.5 text-[13px] font-semibold text-white backdrop-blur transition hover:bg-white/[0.16]"
              >
                <span>View Services</span>
              </button>
            </div>
          </div>

          <div className="hidden shrink-0 sm:block">
            <div className="relative overflow-hidden rounded-2xl border border-white/20 bg-white/[0.09] px-5 py-4 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.15)]">
              <div className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full bg-white/10 blur-2xl" />
              <div className="flex items-center gap-2">
                <CalendarDays className="h-3.5 w-3.5 text-white/70" />
                <p className="text-[10px] uppercase tracking-[0.18em] text-white/60">Today</p>
              </div>
              <p className="mt-1.5 text-[24px] font-bold leading-tight tracking-tight">
                {new Date().toLocaleDateString(undefined, { month: "short", day: "numeric" })}
              </p>
              <p className="text-[12px] text-white/70">{new Date().toLocaleDateString(undefined, { weekday: "long", year: "numeric" })}</p>
              <div className="mt-3 flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[10.5px] font-medium text-white/85">
                <span className={`inline-block h-1.5 w-1.5 rounded-full ${openStatus.open ? "bg-emerald-300" : "bg-rose-300"} pulse-dot`} />
                <span>{openStatus.label}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Total Appointments", value: stats.total, accent: "from-slate-700 to-slate-900", chip: "bg-slate-100 text-slate-600", icon: CalendarDays },
          { label: "Scheduled", value: stats.scheduled, accent: "from-amber-500 to-orange-500", chip: "bg-amber-50 text-amber-600", icon: Clock3 },
          { label: "In Progress", value: stats.inProgress, accent: "from-blue-500 to-indigo-600", chip: "bg-blue-50 text-blue-600", icon: Activity },
          { label: "Completed", value: stats.completed, accent: "from-emerald-500 to-teal-600", chip: "bg-emerald-50 text-emerald-600", icon: ShieldPlus },
        ].map(({ label, value, accent, chip, icon: Icon }) => (
          <div
            key={label}
            onClick={() => navigate("/health-records")}
            className="group relative cursor-pointer overflow-hidden rounded-2xl border border-slate-200/70 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-900/5"
          >
            <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${accent}`} />
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">{label}</p>
              <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${chip}`}>
                <Icon className="h-3.5 w-3.5" />
              </span>
            </div>
            <p className={`mt-2 bg-gradient-to-br ${accent} bg-clip-text text-[26px] font-bold leading-none text-transparent`}>{value}</p>
          </div>
        ))}
      </section>

      {/* Feature Cards */}
      <section className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {featureCards.map(({ title, description, action, icon: Icon, accent, path }) => (
          <article
            key={title}
            onClick={() => navigate(path)}
            className="group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-900/5"
          >
            <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gradient-to-br from-blue-50 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
            <div className={`relative flex h-12 w-12 items-center justify-center rounded-2xl ${accent} ring-1 ring-inset ring-white/40 shadow-sm`}>
              <Icon className="h-5 w-5" />
            </div>
            <h2 className="relative mt-4 text-[15.5px] font-semibold text-slate-900">{title}</h2>
            <p className="relative mt-1.5 flex-1 text-[13px] leading-relaxed text-slate-500">{description}</p>
            <span className="relative mt-4 inline-flex items-center gap-1 text-[13px] font-semibold text-blue-600">
              <span className="link-underline">{action}</span>
              <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </span>
          </article>
        ))}
      </section>

      {/* Recent Health Records (admin-tracked) */}
      <section className="mt-5">
        <article className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/30 ring-1 ring-inset ring-white/30">
                <Activity className="h-[18px] w-[18px]" />
              </div>
              <div>
                <h2 className="text-[15px] font-semibold text-slate-900">My Tracked Health Records</h2>
                <p className="text-[12px] text-slate-500">Latest entries logged by the health center.</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate("/health-records")}
              className="group inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[12px] font-semibold text-slate-700 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
            >
              <span>View all ({healthRecords.length})</span>
              <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>

          {healthRecords.length > 0 ? (
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {healthRecords.slice(0, 4).map((r) => (
                <div
                  key={r.id}
                  onClick={() => navigate("/health-records")}
                  className="group relative cursor-pointer overflow-hidden rounded-2xl border border-slate-200/80 bg-gradient-to-br from-white to-slate-50/50 p-4 transition-all hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md hover:shadow-emerald-900/5"
                >
                  <div className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-emerald-500 to-teal-600 opacity-70 group-hover:opacity-100" />
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-blue-50 to-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700 ring-1 ring-inset ring-blue-100">
                      <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                      {r.type}
                    </span>
                    <span className="text-[11px] font-medium text-slate-400">{r.date}</span>
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {[
                      { k: "BP", v: r.bloodPressure },
                      { k: "Wt", v: r.weight },
                      { k: "Temp", v: r.temperature },
                    ].map(({ k, v }) => (
                      <div key={k} className="rounded-lg bg-white/80 px-2 py-1.5 ring-1 ring-inset ring-slate-100">
                        <p className="text-[10px] uppercase tracking-wide text-slate-400">{k}</p>
                        <p className="mt-0.5 text-[12px] font-semibold text-slate-800">{v || "—"}</p>
                      </div>
                    ))}
                  </div>
                  {(r.diagnosis || r.notes) && (
                    <p className="mt-2.5 line-clamp-2 text-[11.5px] leading-relaxed text-slate-500">
                      {r.diagnosis || r.notes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-5 flex flex-col items-center rounded-2xl bg-gradient-to-br from-slate-50 to-white px-6 py-10 text-center ring-1 ring-inset ring-slate-100">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 text-emerald-400 ring-1 ring-inset ring-emerald-100">
                <Activity className="h-7 w-7" />
              </div>
              <p className="mt-3 text-[13.5px] font-medium text-slate-700">Walang health records pa</p>
              <p className="mt-0.5 text-[12px] text-slate-500">Lalabas dito kapag nag-log ang admin ng iyong records.</p>
            </div>
          )}
        </article>
      </section>

      {/* Upcoming Appointments + Operating Hours */}
      <section className="mt-5 grid gap-4 lg:grid-cols-[1.8fr_1fr]">
        <article className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-md shadow-blue-500/30 ring-1 ring-inset ring-white/30">
                <CalendarDays className="h-[18px] w-[18px]" />
              </div>
              <div>
                <h2 className="text-[15px] font-semibold text-slate-900">Upcoming Appointments</h2>
                <p className="text-[12px] text-slate-500">Your next scheduled visits.</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate("/health-records")}
              className="group inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[12px] font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
            >
              <span>View all</span>
              <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>
          {upcoming.length > 0 ? (
            <div className="mt-5 space-y-2.5">
              {upcoming.map((a) => (
                <div
                  key={a.id}
                  onClick={() => navigate("/health-records")}
                  className="group relative flex cursor-pointer items-center justify-between overflow-hidden rounded-xl border border-slate-200/70 bg-gradient-to-r from-white to-slate-50/40 p-3.5 transition-all hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md hover:shadow-blue-900/5"
                >
                  <div className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-blue-500 to-indigo-600" />
                  <div className="flex min-w-0 items-center gap-3 pl-1.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-md shadow-blue-500/30 ring-1 ring-inset ring-white/30">
                      <CalendarDays className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-[13.5px] font-semibold text-slate-900">{a.service}</p>
                      <p className="mt-0.5 inline-flex items-center gap-1.5 text-[11.5px] text-slate-500">
                        <Clock3 className="h-3 w-3" />
                        <span>{a.date} · {a.time}</span>
                      </p>
                    </div>
                  </div>
                  <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusColor[a.status] || "bg-slate-100 text-slate-500"}`}>
                    <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
                    {a.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-5 flex flex-col items-center rounded-2xl bg-gradient-to-br from-slate-50 to-white px-6 py-8 text-center ring-1 ring-inset ring-slate-100">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 text-blue-400 ring-1 ring-inset ring-blue-100">
                <CalendarDays className="h-7 w-7" />
              </div>
              <p className="mt-3 text-[13.5px] font-medium text-slate-700">No upcoming appointments</p>
              <p className="mt-0.5 text-[12px] text-slate-500">Book your first appointment with the health center.</p>
              <button
                type="button"
                onClick={() => navigate("/services")}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 px-5 py-2 text-[12.5px] font-semibold text-white shadow-md shadow-blue-500/30 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-500/40"
              >
                <CalendarDays className="h-3.5 w-3.5" />
                <span>Book Now</span>
              </button>
            </div>
          )}
        </article>

        <div className="flex flex-col gap-4">
          <article className="relative overflow-hidden rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm">
            <div className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-blue-50/70 blur-2xl" />
            <div className="relative flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-md shadow-blue-500/30 ring-1 ring-inset ring-white/30">
                <Clock3 className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-[15px] font-semibold text-slate-900">Operating Hours</h2>
                <p className="text-[11px] text-slate-500">Schedule of the health center.</p>
              </div>
            </div>
            <div className="relative mt-4 space-y-2.5">
              {operatingHours.map(({ day, hours, closed }) => (
                <div key={day} className="flex items-center justify-between rounded-lg bg-slate-50/60 px-3 py-2">
                  <p className="text-[12.5px] font-medium text-slate-600">{day}</p>
                  <p className={`text-[12.5px] font-semibold ${closed ? "text-rose-500" : "text-slate-900"}`}>{hours}</p>
                </div>
              ))}
            </div>
            <div
              className={`relative mt-4 overflow-hidden rounded-xl px-4 py-3 ring-1 ring-inset ${
                openStatus.open
                  ? "bg-gradient-to-br from-emerald-50 to-teal-50 ring-emerald-100"
                  : "bg-gradient-to-br from-rose-50 to-orange-50 ring-rose-100"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${openStatus.open ? "bg-emerald-500" : "bg-rose-500"} text-white shadow-sm`}>
                  {openStatus.open ? <ShieldPlus className="h-3.5 w-3.5" /> : <Clock3 className="h-3.5 w-3.5" />}
                </span>
                <div>
                  <p className={`text-[13px] font-bold ${openStatus.open ? "text-emerald-700" : "text-rose-700"}`}>{openStatus.label}</p>
                  <p className={`text-[11px] ${openStatus.open ? "text-emerald-600" : "text-rose-600"}`}>{openStatus.sub}</p>
                </div>
              </div>
            </div>
          </article>

          <article className="relative overflow-hidden rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm">
            <div className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-rose-50/60 blur-2xl" />
            <div className="relative flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-md shadow-rose-500/30 ring-1 ring-inset ring-white/30">
                <Heart className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-[15px] font-semibold text-slate-900">Health Reminders</h2>
                <p className="text-[11px] text-slate-500">Daily wellness tips for you.</p>
              </div>
            </div>
            <div className="relative mt-4 space-y-2.5">
              {reminders.map(({ title, description, icon: Icon }, i) => {
                const palette = [
                  "from-blue-500 to-indigo-600 shadow-blue-500/30",
                  "from-emerald-500 to-teal-600 shadow-emerald-500/30",
                  "from-amber-500 to-orange-500 shadow-amber-500/30",
                ];
                return (
                  <div key={title} className="group flex items-start gap-3 rounded-xl p-2 transition hover:bg-slate-50">
                    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${palette[i % palette.length]} text-white shadow-md ring-1 ring-inset ring-white/30 transition group-hover:scale-110`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-[13px] font-semibold text-slate-900">{title}</h3>
                      <p className="mt-0.5 text-[11.5px] leading-relaxed text-slate-500">{description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </article>
        </div>
      </section>
    </DashboardLayout>
  );
};

export default Dashboard;