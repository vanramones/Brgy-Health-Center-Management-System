import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../layouts/admin/AdminLayout";
import { appointmentStore } from "../../services/appointmentStore";
import { apiFetch } from "../../services/auth";
import {
  Activity,
  CalendarDays,
  ChevronRight,
  ClipboardList,
  Clock3,
  Stethoscope,
  UserRound,
  Users,
  Wifi,
} from "lucide-react";

const statusColor = {
  Completed: "bg-emerald-50 text-emerald-600",
  "In Progress": "bg-blue-50 text-blue-600",
  Scheduled: "bg-amber-50 text-amber-600",
  Cancelled: "bg-rose-50 text-rose-500",
};

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [stats, setStats] = useState({ total: 0, scheduled: 0, inProgress: 0, completed: 0, cancelled: 0, today: 0 });
  const [onlineUsers, setOnlineUsers] = useState([]);

  useEffect(() => {
    const load = async () => {
      const data = await appointmentStore.getAll();
      setAppointments(data);
      const s = await appointmentStore.getStats();
      setStats(s);
    };
    load();
    const interval = setInterval(load, 2000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const loadOnline = async () => {
      try {
        const res = await apiFetch("/api/sessions/online");
        const json = await res.json();
        setOnlineUsers(json.data || []);
      } catch {
        setOnlineUsers([]);
      }
    };
    loadOnline();
    const interval = setInterval(loadOnline, 5000);
    return () => clearInterval(interval);
  }, []);

  const recentAppointments = appointments.slice(0, 5);

  const statCards = [
    { label: "Online Users", value: onlineUsers.length, icon: Wifi, accent: "bg-emerald-50 text-emerald-600" },
    { label: "Total Appointments", value: stats.total, icon: CalendarDays, accent: "bg-blue-50 text-blue-600" },
    { label: "Scheduled", value: stats.scheduled, icon: Clock3, accent: "bg-amber-50 text-amber-600" },
    { label: "Completed", value: stats.completed, icon: Activity, accent: "bg-emerald-50 text-emerald-600" },
    { label: "Cancelled", value: stats.cancelled, icon: ClipboardList, accent: "bg-rose-50 text-rose-500" },
  ];

  const quickActions = [
    { label: "Manage Patients", icon: Users, path: "/admin/patients" },
    { label: "View Appointments", icon: CalendarDays, path: "/admin/appointments" },
    { label: "Manage Services", icon: Stethoscope, path: "/admin/services" },
    { label: "View Records", icon: ClipboardList, path: "/admin/records" },
  ];

  return (
    <AdminLayout>
      <div className="mb-5">
        <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">Admin Dashboard</h1>
        <p className="mt-0.5 text-[13px] text-slate-500">Overview of your barangay health center operations.</p>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map(({ label, value, icon: Icon, accent }) => (
          <article key={label} className="rounded-2xl border border-slate-200/80 bg-white p-5 transition hover:shadow-md">
            <div className="flex items-center justify-between">
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${accent}`}>
                <Icon className="h-[18px] w-[18px]" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900">{value}</p>
            <p className="mt-0.5 text-[12px] text-slate-500">{label}</p>
          </article>
        ))}
      </section>

      {/* Online Users List */}
      {onlineUsers.length > 0 && (
        <section className="mt-5">
          <article className="rounded-2xl border border-slate-200/80 bg-white p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wifi className="h-4 w-4 text-emerald-600" />
                <h2 className="text-[15px] font-semibold text-slate-900">Currently Online Users</h2>
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-600">
                  {onlineUsers.length}
                </span>
              </div>
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {onlineUsers.map((u) => (
                <div key={u.email} className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/50 px-3.5 py-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 text-[10px] font-bold text-white">
                    {u.name.split(" ").filter(Boolean).slice(0, 2).map((p) => p.charAt(0).toUpperCase()).join("")}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium text-slate-800">{u.name}</p>
                    <p className="truncate text-[11px] text-slate-400">{u.email}</p>
                  </div>
                  <span className="inline-block h-2 w-2 shrink-0 rounded-full bg-emerald-400 animate-pulse" title="Online" />
                </div>
              ))}
            </div>
          </article>
        </section>
      )}

      <section className="mt-5 grid gap-4 lg:grid-cols-[2fr_1fr]">
        <article className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-semibold text-slate-900">Recent Appointments</h2>
            <button
              type="button"
              onClick={() => navigate("/admin/appointments")}
              className="inline-flex items-center gap-1 text-[13px] font-medium text-blue-600 transition hover:text-blue-700"
            >
              <span>View All</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {recentAppointments.length > 0 ? (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="pb-3 text-[12px] font-medium text-slate-500">Patient</th>
                    <th className="pb-3 text-[12px] font-medium text-slate-500">Service</th>
                    <th className="pb-3 text-[12px] font-medium text-slate-500">Date</th>
                    <th className="pb-3 text-[12px] font-medium text-slate-500">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentAppointments.map((a) => (
                    <tr key={a.id} className="border-b border-slate-50 last:border-b-0">
                      <td className="py-3 text-[13px] font-medium text-slate-900">{a.patient}</td>
                      <td className="py-3 text-[13px] text-slate-600">{a.service}</td>
                      <td className="py-3 text-[13px] text-slate-500">{a.date}</td>
                      <td className="py-3">
                        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusColor[a.status] || "bg-slate-100 text-slate-500"}`}>
                          {a.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="mt-6 flex flex-col items-center py-8 text-center">
              <CalendarDays className="h-8 w-8 text-slate-300" />
              <p className="mt-3 text-[13px] text-slate-500">No appointments yet. User bookings will appear here.</p>
            </div>
          )}
        </article>

        <article className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <div className="flex items-center gap-2 text-slate-900">
            <Clock3 className="h-4 w-4 text-blue-600" />
            <h2 className="text-[15px] font-semibold">Quick Actions</h2>
          </div>
          <div className="mt-4 space-y-2.5">
            {quickActions.map(({ label, icon: Icon, path }) => (
              <button
                key={label}
                type="button"
                onClick={() => navigate(path)}
                className="flex w-full items-center gap-3 rounded-xl bg-slate-50/80 px-4 py-3 text-left text-[13px] font-medium text-slate-700 transition hover:bg-slate-100"
              >
                <Icon className="h-4 w-4 text-slate-500" />
                <span>{label}</span>
                <ChevronRight className="ml-auto h-3.5 w-3.5 text-slate-400" />
              </button>
            ))}
          </div>
        </article>
      </section>
    </AdminLayout>
  );
};

export default AdminDashboard;
