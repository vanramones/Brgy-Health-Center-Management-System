import { useState, useEffect } from "react";
import AdminLayout from "../../layouts/admin/AdminLayout";
import { apiFetch } from "../../services/auth";
import { ClipboardList, Download, Pencil, Plus, Search, Trash2, X } from "lucide-react";

const RECORD_TYPES = [
  "Checkup",
  "Blood Pressure",
  "Vaccination",
  "Dental",
  "Maternal Care",
  "Consultation",
  "Laboratory",
  "Other",
];

const emptyForm = {
  residentId: "",
  patient: "",
  patientEmail: "",
  type: "Checkup",
  date: new Date().toISOString().slice(0, 10),
  doctor: "",
  bloodPressure: "",
  weight: "",
  temperature: "",
  diagnosis: "",
  notes: "",
};

const AdminRecords = () => {
  const adminProfile = (() => {
    try {
      const s = sessionStorage.getItem("adminProfile");
      return s ? JSON.parse(s) : null;
    } catch { return null; }
  })();
  const adminName = adminProfile?.name || "Admin";

  const [records, setRecords] = useState([]);
  const [residents, setResidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [saving, setSaving] = useState(false);

  const loadRecords = async () => {
    try {
      const res = await apiFetch("/api/health-records");
      const json = await res.json();
      setRecords(json.data || []);
    } catch {
      setRecords([]);
    } finally {
      setLoading(false);
    }
  };

  const loadResidents = async () => {
    try {
      const res = await apiFetch("/api/residents");
      const json = await res.json();
      setResidents(json.data || []);
    } catch {
      setResidents([]);
    }
  };

  useEffect(() => {
    loadRecords();
    loadResidents();
  }, []);

  const openAdd = () => {
    setEditingId(null);
    setForm({ ...emptyForm });
    setShowModal(true);
  };

  const openEdit = (r) => {
    setEditingId(r.id);
    setForm({
      residentId: r.residentId || "",
      patient: r.patient || "",
      patientEmail: r.patientEmail || "",
      type: r.type || "Checkup",
      date: r.date || new Date().toISOString().slice(0, 10),
      doctor: r.doctor || "",
      bloodPressure: r.bloodPressure || "",
      weight: r.weight || "",
      temperature: r.temperature || "",
      diagnosis: r.diagnosis || "",
      notes: r.notes || "",
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingId(null);
    setForm({ ...emptyForm });
  };

  const handleResidentSelect = (residentId) => {
    const r = residents.find((x) => String(x.id) === String(residentId));
    if (r) {
      setForm((f) => ({ ...f, residentId: r.id, patient: r.fullname }));
    } else {
      setForm((f) => ({ ...f, residentId: "" }));
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.patient || !form.type || !form.date) return;

    setSaving(true);
    try {
      const payload = { ...form, residentId: form.residentId || null };
      if (editingId) {
        await apiFetch(`/api/health-records/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...payload, updatedBy: adminName }),
        });
      } else {
        await apiFetch("/api/health-records", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...payload, createdBy: adminName }),
        });
      }
      closeModal();
      await loadRecords();
    } catch {
      alert("Failed to save record. Make sure the backend server is running.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this health record?")) return;
    try {
      await apiFetch(`/api/health-records/${id}`, { method: "DELETE" });
      await loadRecords();
    } catch {
      alert("Failed to delete record.");
    }
  };

  const handleExport = () => {
    let csv = "ID,Patient,Email,Type,Date,Doctor,Blood Pressure,Weight,Temperature,Diagnosis,Notes\n";
    records.forEach((r) => {
      const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
      csv += [
        r.id, esc(r.patient), esc(r.patientEmail), esc(r.type), esc(r.date), esc(r.doctor),
        esc(r.bloodPressure), esc(r.weight), esc(r.temperature), esc(r.diagnosis), esc(r.notes),
      ].join(",") + "\n";
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `health-records-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const filtered = records.filter((r) => {
    const q = searchQuery.toLowerCase();
    const matchSearch =
      !q ||
      (r.patient || "").toLowerCase().includes(q) ||
      (r.type || "").toLowerCase().includes(q) ||
      (r.id || "").toLowerCase().includes(q) ||
      (r.doctor || "").toLowerCase().includes(q);
    const matchType = typeFilter === "All" || r.type === typeFilter;
    return matchSearch && matchType;
  });

  return (
    <AdminLayout>
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">Patient Health Records</h1>
          <p className="mt-0.5 text-[13px] text-slate-500">
            Track at i-manage ang medical records ng bawat resident. Total: <span className="font-semibold text-slate-700">{records.length}</span>
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-[13px] font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Download className="h-4 w-4" />
            <span>Export</span>
          </button>
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-[13px] font-semibold text-white transition hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            <span>Add Record</span>
          </button>
        </div>
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search records..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-[13px] text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
        >
          <option value="All">All Types</option>
          {RECORD_TYPES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60">
                <th className="px-5 py-3 text-[12px] font-medium text-slate-500">Record ID</th>
                <th className="px-5 py-3 text-[12px] font-medium text-slate-500">Patient</th>
                <th className="px-5 py-3 text-[12px] font-medium text-slate-500">Type</th>
                <th className="px-5 py-3 text-[12px] font-medium text-slate-500">Date</th>
                <th className="px-5 py-3 text-[12px] font-medium text-slate-500">Doctor</th>
                <th className="px-5 py-3 text-[12px] font-medium text-slate-500">BP</th>
                <th className="px-5 py-3 text-[12px] font-medium text-slate-500">Diagnosis</th>
                <th className="px-5 py-3 text-[12px] font-medium text-slate-500">Logged By</th>
                <th className="px-5 py-3 text-[12px] font-medium text-slate-500">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id} className="border-b border-slate-50 last:border-b-0 transition hover:bg-slate-50/50">
                  <td className="px-5 py-3.5 text-[13px] font-medium text-slate-500">{r.id}</td>
                  <td className="px-5 py-3.5 text-[13px] font-medium text-slate-900">{r.patient}</td>
                  <td className="px-5 py-3.5">
                    <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-600">
                      {r.type}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-[13px] text-slate-600">{r.date}</td>
                  <td className="px-5 py-3.5 text-[13px] text-slate-600">{r.doctor || "—"}</td>
                  <td className="px-5 py-3.5 text-[13px] text-slate-600">{r.bloodPressure || "—"}</td>
                  <td className="max-w-[200px] truncate px-5 py-3.5 text-[13px] text-slate-500">{r.diagnosis || r.notes || "—"}</td>
                  <td className="px-5 py-3.5">
                    {(r.updatedBy || r.createdBy) ? (
                      <span className="text-[12px] font-medium text-slate-700">{r.updatedBy || r.createdBy}</span>
                    ) : (
                      <span className="text-[12px] text-slate-400">—</span>
                    )}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(r)}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600"
                        title="Edit"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(r.id)}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-500"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {!loading && filtered.length === 0 && (
          <div className="flex flex-col items-center py-12">
            <ClipboardList className="h-10 w-10 text-slate-300" />
            <p className="mt-3 text-[13px] text-slate-500">
              {records.length === 0 ? "Wala pang records. Mag-click 'Add Record' para magsimula." : "No records match your search."}
            </p>
          </div>
        )}

        {loading && (
          <div className="flex items-center justify-center py-12">
            <p className="text-[13px] text-slate-400">Loading records...</p>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 py-6">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                {editingId ? `Edit Record ${editingId}` : "Add New Health Record"}
              </h3>
              <button type="button" onClick={closeModal} className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form className="mt-5 space-y-4" onSubmit={handleSave}>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Resident (optional)</label>
                  <select
                    value={form.residentId}
                    onChange={(e) => handleResidentSelect(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="">— Manual entry —</option>
                    {residents.map((r) => (
                      <option key={r.id} value={r.id}>{r.fullname}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Patient Name *</label>
                  <input
                    type="text"
                    required
                    value={form.patient}
                    onChange={(e) => setForm({ ...form, patient: e.target.value })}
                    placeholder="Full name"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Patient Email (optional)</label>
                <input
                  type="email"
                  value={form.patientEmail}
                  onChange={(e) => setForm({ ...form, patientEmail: e.target.value })}
                  placeholder="e.g. juan@example.com"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
                <p className="mt-1 text-[11px] text-slate-400">Kapag may email, makikita ng resident sa kanyang Health Records page.</p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Type *</label>
                  <select
                    required
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                  >
                    {RECORD_TYPES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Date *</label>
                  <input
                    type="date"
                    required
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Doctor</label>
                  <input
                    type="text"
                    value={form.doctor}
                    onChange={(e) => setForm({ ...form, doctor: e.target.value })}
                    placeholder="Dr. Reyes"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Blood Pressure</label>
                  <input
                    type="text"
                    value={form.bloodPressure}
                    onChange={(e) => setForm({ ...form, bloodPressure: e.target.value })}
                    placeholder="120/80"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Weight</label>
                  <input
                    type="text"
                    value={form.weight}
                    onChange={(e) => setForm({ ...form, weight: e.target.value })}
                    placeholder="65 kg"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Temperature</label>
                  <input
                    type="text"
                    value={form.temperature}
                    onChange={(e) => setForm({ ...form, temperature: e.target.value })}
                    placeholder="36.8 °C"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Diagnosis</label>
                <input
                  type="text"
                  value={form.diagnosis}
                  onChange={(e) => setForm({ ...form, diagnosis: e.target.value })}
                  placeholder="e.g. Normal vitals"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Notes</label>
                <textarea
                  rows={3}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Additional notes / follow-up instructions"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="flex gap-3 pt-1">
                <button type="button" onClick={closeModal} className="flex-1 rounded-lg border border-slate-200 bg-white py-2.5 text-[13px] font-medium text-slate-700 transition hover:bg-slate-50">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="flex-1 rounded-lg bg-blue-600 py-2.5 text-[13px] font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60">
                  {saving ? "Saving..." : editingId ? "Save Changes" : "Add Record"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminRecords;
