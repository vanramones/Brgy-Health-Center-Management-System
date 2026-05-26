import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../layouts/main/DashboardLayout";
import { appointmentStore } from "../../services/appointmentStore";
import { apiFetch } from "../../services/auth";
import {
  Activity,
  CalendarDays,
  ClipboardList,
  Download,
  Search,
  Syringe,
} from "lucide-react";

const statusColor = {
  Scheduled: "bg-amber-50 text-amber-600",
  "In Progress": "bg-blue-50 text-blue-600",
  Completed: "bg-emerald-50 text-emerald-600",
  Cancelled: "bg-rose-50 text-rose-500",
};

const vaccinations = [
  { name: "COVID-19 Booster", date: "Jan 20, 2026", dose: "3rd Dose", provider: "Barangay Health Center" },
  { name: "Flu Vaccine", date: "Nov 5, 2025", dose: "Annual", provider: "Barangay Health Center" },
  { name: "Hepatitis B", date: "Jun 12, 2025", dose: "2nd Dose", provider: "Barangay Health Center" },
];

const escapeHtml = (str) =>
  String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

const downloadAllRecords = (appointments, medicalRecords, userProfile) => {
  const userName = userProfile?.name || "Guest User";
  const userEmail = userProfile?.email || "—";
  const generated = new Date().toLocaleString();
  const fileName = `health-records-${new Date().toISOString().slice(0, 10)}.pdf`;

  const apptRows = appointments.length
    ? appointments
        .map(
          (a) => `
            <tr>
              <td>${escapeHtml(a.id)}</td>
              <td>${escapeHtml(a.service)}</td>
              <td>${escapeHtml(a.date)}</td>
              <td>${escapeHtml(a.time)}</td>
              <td>${escapeHtml(a.status)}</td>
              <td>${escapeHtml(a.handledBy || "—")}</td>
              <td>${escapeHtml(a.notes || "—")}</td>
            </tr>`
        )
        .join("")
    : `<tr><td colspan="7" class="empty">No appointments found.</td></tr>`;

  const recordCards = medicalRecords.length
    ? medicalRecords
        .map(
          (r) => `
            <div class="card">
              <div class="card-head">
                <span class="badge">${escapeHtml(r.type)}</span>
                <span class="muted">${escapeHtml(r.date)}</span>
                <span class="muted right">${escapeHtml(r.id)}</span>
              </div>
              <div class="grid">
                <div><span class="label">Doctor:</span> ${escapeHtml(r.doctor || "—")}</div>
                <div><span class="label">Blood Pressure:</span> ${escapeHtml(r.bloodPressure || "—")}</div>
                <div><span class="label">Weight:</span> ${escapeHtml(r.weight || "—")}</div>
                <div><span class="label">Temperature:</span> ${escapeHtml(r.temperature || "—")}</div>
              </div>
              ${r.diagnosis ? `<p><span class="label">Diagnosis:</span> ${escapeHtml(r.diagnosis)}</p>` : ""}
              ${r.notes ? `<p><span class="label">Notes:</span> ${escapeHtml(r.notes)}</p>` : ""}
            </div>`
        )
        .join("")
    : `<p class="empty">No medical records yet.</p>`;

  const vaxRows = vaccinations
    .map(
      (v) => `
        <tr>
          <td>${escapeHtml(v.name)}</td>
          <td>${escapeHtml(v.date)}</td>
          <td>${escapeHtml(v.dose)}</td>
          <td>${escapeHtml(v.provider)}</td>
        </tr>`
    )
    .join("");

  const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>${escapeHtml(fileName)}</title>
<style>
  * { box-sizing: border-box; }
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; color: #1e293b; margin: 28px; }
  h1 { font-size: 22px; margin: 0 0 4px; color: #0f172a; }
  h2 { font-size: 14px; margin: 22px 0 10px; color: #1e3a8a; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; }
  .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #1d4ed8; padding-bottom: 12px; }
  .header .brand { font-size: 11px; color: #1d4ed8; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; }
  .meta { font-size: 11px; color: #64748b; text-align: right; line-height: 1.6; }
  .info { margin-top: 14px; font-size: 12px; line-height: 1.7; }
  .info .label { color: #64748b; display: inline-block; min-width: 80px; }
  table { width: 100%; border-collapse: collapse; font-size: 11px; margin-top: 6px; }
  th, td { text-align: left; padding: 6px 8px; border-bottom: 1px solid #e2e8f0; vertical-align: top; }
  th { background: #f1f5f9; color: #475569; font-weight: 600; font-size: 10px; text-transform: uppercase; letter-spacing: 0.04em; }
  .empty { color: #94a3b8; text-align: center; padding: 10px; font-style: italic; }
  .card { border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px 12px; margin-bottom: 8px; font-size: 11px; page-break-inside: avoid; }
  .card-head { display: flex; gap: 8px; align-items: center; margin-bottom: 6px; }
  .card-head .right { margin-left: auto; }
  .badge { background: #dbeafe; color: #1d4ed8; border-radius: 999px; padding: 2px 8px; font-weight: 600; font-size: 10px; }
  .muted { color: #64748b; font-size: 11px; }
  .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 4px 16px; margin: 4px 0; }
  .label { color: #64748b; font-weight: 600; }
  .card p { margin: 4px 0 0; }
  .footer { margin-top: 30px; font-size: 10px; color: #94a3b8; text-align: center; border-top: 1px solid #e2e8f0; padding-top: 8px; }
  @media print {
    body { margin: 18mm; }
    .no-print { display: none; }
  }
</style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">Barangay Health Center</div>
      <h1>Health Records Report</h1>
    </div>
    <div class="meta">
      Generated: ${escapeHtml(generated)}<br/>
      Report ID: HR-${Date.now().toString().slice(-6)}
    </div>
  </div>

  <div class="info">
    <div><span class="label">Patient:</span> <strong>${escapeHtml(userName)}</strong></div>
    <div><span class="label">Email:</span> ${escapeHtml(userEmail)}</div>
    <div><span class="label">Total Appointments:</span> ${appointments.length}</div>
    <div><span class="label">Medical Records:</span> ${medicalRecords.length}</div>
  </div>

  <h2>Appointments</h2>
  <table>
    <thead>
      <tr><th>ID</th><th>Service</th><th>Date</th><th>Time</th><th>Status</th><th>Handled By</th><th>Notes</th></tr>
    </thead>
    <tbody>${apptRows}</tbody>
  </table>

  <h2>Medical Records</h2>
  ${recordCards}

  <h2>Vaccinations</h2>
  <table>
    <thead>
      <tr><th>Vaccine</th><th>Date</th><th>Dose</th><th>Provider</th></tr>
    </thead>
    <tbody>${vaxRows}</tbody>
  </table>

  <div class="footer">
    This document is auto-generated by the Barangay Health Center Management System.
  </div>

  <script>
    window.onload = function () {
      setTimeout(function () {
        window.print();
      }, 250);
    };
  </script>
</body>
</html>`;

  const printWindow = window.open("", "_blank", "width=900,height=700");
  if (!printWindow) {
    alert("Pakipayagan ang pop-ups para ma-download ang PDF.");
    return;
  }
  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
};

const baseStyles = `
  * { box-sizing: border-box; }
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; color: #1e293b; margin: 28px; }
  h1 { font-size: 22px; margin: 0 0 4px; color: #0f172a; }
  h2 { font-size: 14px; margin: 22px 0 10px; color: #1e3a8a; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; }
  .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #1d4ed8; padding-bottom: 12px; }
  .header .brand { font-size: 11px; color: #1d4ed8; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; }
  .meta { font-size: 11px; color: #64748b; text-align: right; line-height: 1.6; }
  .info { margin-top: 14px; font-size: 12px; line-height: 1.7; }
  .info .label { color: #64748b; display: inline-block; min-width: 100px; }
  .badge { background: #dbeafe; color: #1d4ed8; border-radius: 999px; padding: 3px 10px; font-weight: 600; font-size: 11px; }
  .grid2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px 18px; margin-top: 8px; font-size: 12px; }
  .grid2 .label { color: #64748b; font-weight: 600; display: inline-block; min-width: 110px; }
  .box { border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px 16px; margin-top: 10px; font-size: 12px; }
  .footer { margin-top: 30px; font-size: 10px; color: #94a3b8; text-align: center; border-top: 1px solid #e2e8f0; padding-top: 8px; }
  @media print { body { margin: 18mm; } }
`;

const openPrintWindow = (html) => {
  const printWindow = window.open("", "_blank", "width=900,height=700");
  if (!printWindow) {
    alert("Pakipayagan ang pop-ups para ma-download ang PDF.");
    return;
  }
  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
};

const downloadMedicalRecord = (record, userProfile) => {
  const userName = userProfile?.name || "Guest User";
  const userEmail = userProfile?.email || "—";
  const generated = new Date().toLocaleString();
  const fileName = `health-record-${record.id}.pdf`;

  const html = `<!doctype html>
<html><head><meta charset="utf-8" /><title>${escapeHtml(fileName)}</title>
<style>${baseStyles}</style></head>
<body>
  <div class="header">
    <div>
      <div class="brand">Barangay Health Center</div>
      <h1>Medical Record</h1>
    </div>
    <div class="meta">
      Generated: ${escapeHtml(generated)}<br/>
      Record ID: ${escapeHtml(record.id)}
    </div>
  </div>

  <div class="info">
    <div><span class="label">Patient:</span> <strong>${escapeHtml(userName)}</strong></div>
    <div><span class="label">Email:</span> ${escapeHtml(userEmail)}</div>
  </div>

  <h2>Record Details</h2>
  <div class="box">
    <div><span class="badge">${escapeHtml(record.type)}</span></div>
    <div class="grid2">
      <div><span class="label">Date:</span> ${escapeHtml(record.date)}</div>
      <div><span class="label">Doctor:</span> ${escapeHtml(record.doctor || "—")}</div>
      <div><span class="label">Blood Pressure:</span> ${escapeHtml(record.bloodPressure || "—")}</div>
      <div><span class="label">Weight:</span> ${escapeHtml(record.weight || "—")}</div>
      <div><span class="label">Temperature:</span> ${escapeHtml(record.temperature || "—")}</div>
      <div><span class="label">Record ID:</span> ${escapeHtml(record.id)}</div>
      ${record.createdBy ? `<div><span class="label">Created By:</span> ${escapeHtml(record.createdBy)}</div>` : ""}
      ${record.updatedBy ? `<div><span class="label">Updated By:</span> ${escapeHtml(record.updatedBy)}</div>` : ""}
    </div>
    ${record.diagnosis ? `<p style="margin-top:12px;"><span class="label" style="color:#64748b;font-weight:600;">Diagnosis:</span> ${escapeHtml(record.diagnosis)}</p>` : ""}
    ${record.notes ? `<p style="margin-top:6px;"><span class="label" style="color:#64748b;font-weight:600;">Notes:</span> ${escapeHtml(record.notes)}</p>` : ""}
  </div>

  <div class="footer">
    This document is auto-generated by the Barangay Health Center Management System.
  </div>

  <script>window.onload = function(){ setTimeout(function(){ window.print(); }, 250); };</script>
</body></html>`;

  openPrintWindow(html);
};

const downloadAppointment = (appt, userProfile) => {
  const userName = userProfile?.name || "Guest User";
  const userEmail = userProfile?.email || "—";
  const generated = new Date().toLocaleString();
  const fileName = `appointment-${appt.id}.pdf`;

  const html = `<!doctype html>
<html><head><meta charset="utf-8" /><title>${escapeHtml(fileName)}</title>
<style>${baseStyles}</style></head>
<body>
  <div class="header">
    <div>
      <div class="brand">Barangay Health Center</div>
      <h1>Appointment Slip</h1>
    </div>
    <div class="meta">
      Generated: ${escapeHtml(generated)}<br/>
      Appointment ID: ${escapeHtml(appt.id)}
    </div>
  </div>

  <div class="info">
    <div><span class="label">Patient:</span> <strong>${escapeHtml(userName)}</strong></div>
    <div><span class="label">Email:</span> ${escapeHtml(userEmail)}</div>
  </div>

  <h2>Appointment Details</h2>
  <div class="box">
    <div><span class="badge">${escapeHtml(appt.service)}</span></div>
    <div class="grid2">
      <div><span class="label">Date:</span> ${escapeHtml(appt.date)}</div>
      <div><span class="label">Time:</span> ${escapeHtml(appt.time)}</div>
      <div><span class="label">Status:</span> ${escapeHtml(appt.status)}</div>
      <div><span class="label">Appointment ID:</span> ${escapeHtml(appt.id)}</div>
      <div><span class="label">Handled By:</span> ${escapeHtml(appt.handledBy || "—")}</div>
    </div>
    ${appt.notes ? `<p style="margin-top:12px;"><span class="label" style="color:#64748b;font-weight:600;">Notes:</span> ${escapeHtml(appt.notes)}</p>` : ""}
  </div>

  <div class="footer">
    This document is auto-generated by the Barangay Health Center Management System.
  </div>

  <script>window.onload = function(){ setTimeout(function(){ window.print(); }, 250); };</script>
</body></html>`;

  openPrintWindow(html);
};

const HealthRecords = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("Appointments");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [appointments, setAppointments] = useState([]);
  const [medicalRecords, setMedicalRecords] = useState([]);

  const userProfile = (() => {
    try {
      const s = sessionStorage.getItem("userProfile");
      return s ? JSON.parse(s) : null;
    } catch { return null; }
  })();

  // Load appointments for this user from the API
  useEffect(() => {
    const loadAppointments = async () => {
      let data;
      if (userProfile?.email) {
        data = await appointmentStore.getByUser(userProfile.email);
      } else if (userProfile?.name) {
        data = await appointmentStore.getByUser(userProfile.name);
      } else {
        data = await appointmentStore.getAll();
      }
      setAppointments(data);
    };
    loadAppointments();
    // Re-check every 2 seconds so status changes from admin show up
    const interval = setInterval(loadAppointments, 2000);
    return () => clearInterval(interval);
  }, [userProfile?.email, userProfile?.name]);

  // Load admin-added health records for this user
  useEffect(() => {
    const loadRecords = async () => {
      try {
        const params = new URLSearchParams();
        if (userProfile?.email) params.set("email", userProfile.email);
        if (userProfile?.name) params.set("patient", userProfile.name);
        if (!params.toString()) return;
        const res = await apiFetch(`/api/health-records/user?${params.toString()}`);
        const json = await res.json();
        setMedicalRecords(json.data || []);
      } catch {
        setMedicalRecords([]);
      }
    };
    loadRecords();
    const interval = setInterval(loadRecords, 3000);
    return () => clearInterval(interval);
  }, [userProfile?.email, userProfile?.name]);

  const filteredAppointments = appointments.filter((a) => {
    const matchSearch =
      !searchQuery ||
      a.service.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus = statusFilter === "All Status" || a.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const tabs = [
    { label: "Appointments", icon: CalendarDays, count: appointments.length },
  ];

  return (
    <DashboardLayout>
      <section
        className="relative mb-6 overflow-hidden rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm sm:p-6"
      >
        <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-blue-50" />
        <div className="pointer-events-none absolute -left-10 -bottom-12 h-36 w-36 rounded-full bg-emerald-50" />
        <div className="relative flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/30 ring-1 ring-inset ring-white/30">
            <ClipboardList className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">My Health Records</h1>
            <p className="mt-0.5 text-[13px] text-slate-500">Track your appointments, health metrics, and medical history.</p>
          </div>
        </div>
      </section>

      <div className="mb-5 inline-flex items-center gap-1 rounded-xl border border-slate-200/70 bg-white p-1 shadow-sm">
        {tabs.map(({ label, icon: Icon, count }) => {
          const active = activeTab === label;
          return (
            <button
              key={label}
              type="button"
              onClick={() => setActiveTab(label)}
              className={`relative inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-[13px] font-medium transition-all ${
                active
                  ? "bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-md shadow-blue-500/30"
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
              {count !== null && count > 0 && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                    active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {activeTab === "Appointments" && (
        <>
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search appointments..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-slate-200/80 bg-white py-2.5 pl-9 pr-3 text-[13px] shadow-sm outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-200/80 bg-white px-3 py-2.5 text-[13px] text-slate-700 shadow-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10"
            >
              <option>All Status</option>
              <option>Scheduled</option>
              <option>In Progress</option>
              <option>Completed</option>
              <option>Cancelled</option>
            </select>
          </div>

          {filteredAppointments.length > 0 ? (
            <div className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-slate-100 bg-gradient-to-r from-slate-50 to-blue-50/40">
                      <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500">ID</th>
                      <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500">Service</th>
                      <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500">Date</th>
                      <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500">Time</th>
                      <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500">Status</th>
                      <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500">Handled By</th>
                      <th className="px-5 py-3 text-right text-[11px] font-semibold uppercase tracking-wide text-slate-500">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAppointments.map((a) => (
                      <tr key={a.id} className="border-b border-slate-50 last:border-b-0 transition hover:bg-blue-50/30">
                        <td className="px-5 py-3.5 text-[13px] font-medium text-slate-500">{a.id}</td>
                        <td className="px-5 py-3.5 text-[13px] font-semibold text-slate-900">{a.service}</td>
                        <td className="px-5 py-3.5 text-[13px] text-slate-600">{a.date}</td>
                        <td className="px-5 py-3.5 text-[13px] text-slate-500">{a.time}</td>
                        <td className="px-5 py-3.5">
                          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusColor[a.status] || "bg-slate-100 text-slate-500"}`}>
                            <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
                            {a.status}
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          {a.handledBy ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-medium text-indigo-700">
                              <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
                              {a.handledBy}
                            </span>
                          ) : (
                            <span className="text-[12px] text-slate-400">—</span>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => downloadAppointment(a, userProfile)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                            title="Download as PDF"
                          >
                            <Download className="h-3.5 w-3.5" />
                            <span>PDF</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/70 bg-white px-6 py-16 shadow-sm">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 text-blue-400 ring-1 ring-inset ring-blue-100">
                <CalendarDays className="h-8 w-8" />
              </div>
              <h2 className="mt-5 text-[15px] font-semibold text-slate-900">No appointments found</h2>
              <p className="mt-1.5 text-[13px] text-slate-500">You haven't scheduled any appointments yet.</p>
              <button
                type="button"
                onClick={() => navigate("/services")}
                className="mt-5 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 px-5 py-2.5 text-[13px] font-semibold text-white shadow-md shadow-blue-500/30 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-500/40"
              >
                Book First Appointment
              </button>
            </div>
          )}
        </>
      )}

      {activeTab === "Medical Records" && (
        <>
          {medicalRecords.length > 0 ? (
            <div className="space-y-3">
              {medicalRecords.map((r) => (
                <div key={r.id} className="group relative overflow-hidden rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-lg hover:shadow-emerald-900/5">
                  <div className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-emerald-500 to-teal-600" />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/30 ring-1 ring-inset ring-white/30">
                        <Activity className="h-[18px] w-[18px]" />
                      </div>
                      <div>
                        <p className="text-[14px] font-semibold text-slate-900">{r.type}</p>
                        <p className="text-[12px] text-slate-500">{r.date} {r.doctor && `· ${r.doctor}`}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-medium text-slate-400">{r.id}</span>
                      <button
                        type="button"
                        onClick={() => downloadMedicalRecord(r, userProfile)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-600 transition hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200"
                        title="Download as PDF"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>PDF</span>
                      </button>
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2 text-[12px] text-slate-600 sm:grid-cols-4">
                    <div><span className="text-slate-400">BP:</span> {r.bloodPressure || "—"}</div>
                    <div><span className="text-slate-400">Weight:</span> {r.weight || "—"}</div>
                    <div><span className="text-slate-400">Temp:</span> {r.temperature || "—"}</div>
                    <div><span className="text-slate-400">Doctor:</span> {r.doctor || "—"}</div>
                  </div>
                  {(r.createdBy || r.updatedBy) && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      {r.createdBy && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-medium text-blue-700">
                          <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                          Created by: {r.createdBy}
                        </span>
                      )}
                      {r.updatedBy && r.updatedBy !== r.createdBy && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-700">
                          <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                          Updated by: {r.updatedBy}
                        </span>
                      )}
                    </div>
                  )}
                  {(r.diagnosis || r.notes) && (
                    <div className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-[12px] text-slate-600">
                      {r.diagnosis && <p><span className="font-medium text-slate-500">Diagnosis:</span> {r.diagnosis}</p>}
                      {r.notes && <p className="mt-0.5"><span className="font-medium text-slate-500">Notes:</span> {r.notes}</p>}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/70 bg-white px-6 py-16 shadow-sm">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 text-emerald-400 ring-1 ring-inset ring-emerald-100">
                <Activity className="h-8 w-8" />
              </div>
              <h2 className="mt-5 text-[15px] font-semibold text-slate-900">No medical records yet</h2>
              <p className="mt-1.5 text-[13px] text-slate-500">Lalabas dito ang mga health records pagdaragdag ng admin.</p>
            </div>
          )}
        </>
      )}

      {activeTab === "Vaccinations" && (
        <div className="space-y-3">
          {vaccinations.map(({ name, date, dose, provider }) => (
            <div key={name} className="group relative flex flex-col gap-3 overflow-hidden rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-900/5 sm:flex-row sm:items-center sm:justify-between">
              <div className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-blue-500 to-indigo-600" />
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-md shadow-blue-500/30 ring-1 ring-inset ring-white/30">
                  <Syringe className="h-[18px] w-[18px]" />
                </div>
                <div>
                  <p className="text-[14px] font-semibold text-slate-900">{name}</p>
                  <p className="text-[12px] text-slate-500">{dose} &middot; {provider}</p>
                </div>
              </div>
              <p className="rounded-full bg-slate-50 px-3 py-1 text-[12px] font-medium text-slate-600">{date}</p>
            </div>
          ))}
        </div>
      )}

      <div className="mt-6 flex justify-end">
        <button
          type="button"
          onClick={() => downloadAllRecords(appointments, medicalRecords, userProfile)}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 px-5 py-2.5 text-[13px] font-semibold text-white shadow-md shadow-blue-500/30 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-500/40"
        >
          <Download className="h-4 w-4" />
          <span>Download All as PDF</span>
        </button>
      </div>
    </DashboardLayout>
  );
};

export default HealthRecords;
