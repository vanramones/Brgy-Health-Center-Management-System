import { useState, useEffect } from "react";
import AdminLayout from "../../layouts/admin/AdminLayout";
import { appointmentStore } from "../../services/appointmentStore";
import { CalendarDays, Search, Trash2 } from "lucide-react";

const statusColor = {
  Completed: "bg-emerald-50 text-emerald-600",
  "In Progress": "bg-blue-50 text-blue-600",
  Scheduled: "bg-amber-50 text-amber-600",
  Cancelled: "bg-rose-50 text-rose-500",
};

const statusOptions = ["Scheduled", "In Progress", "Completed", "Cancelled"];

const AdminAppointments = () => {
  const adminProfile = (() => {
    try {
      const s = sessionStorage.getItem("adminProfile");
      return s ? JSON.parse(s) : null;
    } catch { return null; }
  })();
  const adminName = adminProfile?.name || "Admin";

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [appointments, setAppointments] = useState([]);
  const [stats, setStats] = useState({ total: 0, scheduled: 0, completed: 0 });

  const loadAppointments = async () => {
    const data = await appointmentStore.getAll();
    setAppointments(data);
    const s = await appointmentStore.getStats();
    setStats(s);
  };

  useEffect(() => {
    loadAppointments();
    const interval = setInterval(loadAppointments, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleStatusChange = async (id, newStatus) => {
    await appointmentStore.updateStatus(id, newStatus, adminName);
    await loadAppointments();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this appointment?")) return;
    await appointmentStore.remove(id);
    await loadAppointments();
  };

  const filtered = appointments.filter((a) => {
    const matchSearch =
      !searchQuery ||
      a.patient.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.service.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus = statusFilter === "All" || a.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <AdminLayout>
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">Appointments</h1>
          <p className="mt-0.5 text-[13px] text-slate-500">
            Manage patient appointments. Total: <span className="font-semibold text-slate-700">{stats.total}</span> · Scheduled: <span className="font-semibold text-amber-600">{stats.scheduled}</span> · Completed: <span className="font-semibold text-emerald-600">{stats.completed}</span>
          </p>
        </div>
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by patient, service, or ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-[13px] text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
        >
          <option value="All">All Status</option>
          <option value="Scheduled">Scheduled</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60">
                <th className="px-5 py-3 text-[12px] font-medium text-slate-500">ID</th>
                <th className="px-5 py-3 text-[12px] font-medium text-slate-500">Patient</th>
                <th className="px-5 py-3 text-[12px] font-medium text-slate-500">Service</th>
                <th className="px-5 py-3 text-[12px] font-medium text-slate-500">Date</th>
                <th className="px-5 py-3 text-[12px] font-medium text-slate-500">Time</th>
                <th className="px-5 py-3 text-[12px] font-medium text-slate-500">Status</th>
                <th className="px-5 py-3 text-[12px] font-medium text-slate-500">Handled By</th>
                <th className="px-5 py-3 text-[12px] font-medium text-slate-500">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((a) => (
                <tr key={a.id} className="border-b border-slate-50 last:border-b-0 transition hover:bg-slate-50/50">
                  <td className="px-5 py-3.5 text-[13px] font-medium text-slate-500">{a.id}</td>
                  <td className="px-5 py-3.5">
                    <div>
                      <p className="text-[13px] font-medium text-slate-900">{a.patient}</p>
                      {a.patientEmail && <p className="text-[11px] text-slate-400">{a.patientEmail}</p>}
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-[13px] text-slate-600">{a.service}</td>
                  <td className="px-5 py-3.5 text-[13px] text-slate-600">{a.date}</td>
                  <td className="px-5 py-3.5 text-[13px] text-slate-500">{a.time}</td>
                  <td className="px-5 py-3.5">
                    <select
                      value={a.status}
                      onChange={(e) => handleStatusChange(a.id, e.target.value)}
                      className={`cursor-pointer rounded-full border-0 px-2.5 py-1 text-[11px] font-semibold outline-none ${statusColor[a.status] || "bg-slate-100 text-slate-500"}`}
                    >
                      {statusOptions.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-5 py-3.5">
                    {a.handledBy ? (
                      <span className="text-[12px] font-medium text-slate-700">{a.handledBy}</span>
                    ) : (
                      <span className="text-[12px] text-slate-400">—</span>
                    )}
                  </td>
                  <td className="px-5 py-3.5">
                    <button
                      type="button"
                      onClick={() => handleDelete(a.id)}
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-500"
                      title="Delete appointment"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <div className="flex flex-col items-center py-12">
            <CalendarDays className="h-10 w-10 text-slate-300" />
            <p className="mt-3 text-[13px] text-slate-500">
              {appointments.length === 0
                ? "No appointments yet. Appointments booked by users will appear here."
                : "No appointments match your filters."}
            </p>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminAppointments;
