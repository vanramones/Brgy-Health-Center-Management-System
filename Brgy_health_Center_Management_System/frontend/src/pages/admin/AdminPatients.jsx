import { useState, useEffect } from "react";
import AdminLayout from "../../layouts/admin/AdminLayout";
import { apiFetch } from "../../services/auth";
import { Activity, Pencil, Search, Trash2, UserPlus, Users, X } from "lucide-react";

const statusColor = {
  Active: "bg-emerald-50 text-emerald-600",
  Inactive: "bg-slate-100 text-slate-500",
};

const emptyForm = { fullname: "", age: "", gender: "Male", contact: "", address: "", status: "Active" };

const AdminPatients = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [residents, setResidents] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [saving, setSaving] = useState(false);

  // Health view modal
  const [healthResident, setHealthResident] = useState(null);
  const [healthRecords, setHealthRecords] = useState([]);
  const [healthAppointments, setHealthAppointments] = useState([]);
  const [healthLoading, setHealthLoading] = useState(false);

  const openHealth = async (r) => {
    setHealthResident(r);
    setHealthLoading(true);
    setHealthRecords([]);
    setHealthAppointments([]);
    try {
      const [recRes, apptRes] = await Promise.all([
        apiFetch(`/api/health-records/resident/${r.id}`).then((x) => x.json()).catch(() => ({ data: [] })),
        apiFetch(`/api/appointments`).then((x) => x.json()).catch(() => ({ data: [] })),
      ]);
      setHealthRecords(recRes.data || []);
      const all = apptRes.data || [];
      setHealthAppointments(all.filter((a) => (a.patient || "").toLowerCase() === (r.fullname || "").toLowerCase()));
    } finally {
      setHealthLoading(false);
    }
  };

  const closeHealth = () => {
    setHealthResident(null);
    setHealthRecords([]);
    setHealthAppointments([]);
  };

  const loadResidents = async () => {
    try {
      const res = await apiFetch("/api/residents");
      const json = await res.json();
      setResidents(json.data || []);
    } catch {
      setResidents([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadResidents();
  }, []);

  // Open Add modal
  const openAdd = () => {
    setEditingId(null);
    setForm({ ...emptyForm });
    setShowModal(true);
  };

  // Open Edit modal
  const openEdit = (r) => {
    setEditingId(r.id);
    setForm({
      fullname: r.fullname,
      age: String(r.age),
      gender: r.gender,
      contact: r.contact || "",
      address: r.address || "",
      status: r.status || "Active",
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingId(null);
    setForm({ ...emptyForm });
  };

  // Save (add or edit)
  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.fullname || !form.age || !form.gender) return;

    setSaving(true);
    try {
      if (editingId) {
        // Edit
        await apiFetch(`/api/residents/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...form, age: Number(form.age) }),
        });
      } else {
        // Add
        await apiFetch("/api/residents", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...form, age: Number(form.age) }),
        });
      }
      closeModal();
      await loadResidents();
    } catch {
      alert("Failed to save. Make sure the backend server is running.");
    } finally {
      setSaving(false);
    }
  };

  // Delete
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this resident?")) return;
    try {
      await apiFetch(`/api/residents/${id}`, { method: "DELETE" });
      await loadResidents();
    } catch {
      alert("Failed to delete.");
    }
  };

  const filtered = residents.filter((r) => {
    const matchSearch =
      !searchQuery ||
      r.fullname.toLowerCase().includes(searchQuery.toLowerCase()) ||
      String(r.id).includes(searchQuery);
    const matchStatus = statusFilter === "All" || r.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <AdminLayout>
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">Resident Management</h1>
          <p className="mt-0.5 text-[13px] text-slate-500">
            Manage registered residents. Total: <span className="font-semibold text-slate-700">{residents.length}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-[13px] font-semibold text-white transition hover:bg-blue-700"
        >
          <UserPlus className="h-4 w-4" />
          <span>Add Resident</span>
        </button>
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name or ID..."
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
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60">
                <th className="px-5 py-3 text-[12px] font-medium text-slate-500">ID</th>
                <th className="px-5 py-3 text-[12px] font-medium text-slate-500">Full Name</th>
                <th className="px-5 py-3 text-[12px] font-medium text-slate-500">Age</th>
                <th className="px-5 py-3 text-[12px] font-medium text-slate-500">Gender</th>
                <th className="px-5 py-3 text-[12px] font-medium text-slate-500">Contact</th>
                <th className="px-5 py-3 text-[12px] font-medium text-slate-500">Address</th>
                <th className="px-5 py-3 text-[12px] font-medium text-slate-500">Status</th>
                <th className="px-5 py-3 text-[12px] font-medium text-slate-500">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id} className="border-b border-slate-50 last:border-b-0 transition hover:bg-slate-50/50">
                  <td className="px-5 py-3.5 text-[13px] font-medium text-slate-500">{r.id}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[11px] font-bold text-blue-600">
                        {r.fullname.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                      </div>
                      <span className="text-[13px] font-medium text-slate-900">{r.fullname}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-[13px] text-slate-600">{r.age}</td>
                  <td className="px-5 py-3.5 text-[13px] text-slate-600">{r.gender}</td>
                  <td className="px-5 py-3.5 text-[13px] text-slate-600">{r.contact || "—"}</td>
                  <td className="px-5 py-3.5 text-[13px] text-slate-600 max-w-[180px] truncate">{r.address || "—"}</td>
                  <td className="px-5 py-3.5">
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusColor[r.status] || "bg-slate-100 text-slate-500"}`}>
                      {r.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openHealth(r)}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-emerald-50 hover:text-emerald-600"
                        title="View health records"
                      >
                        <Activity className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(r)}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600"
                        title="Edit resident"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(r.id)}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-500"
                        title="Delete resident"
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
            <Users className="h-10 w-10 text-slate-300" />
            <p className="mt-3 text-[13px] text-slate-500">
              {residents.length === 0 ? "No residents yet. Click 'Add Resident' to get started." : "No residents match your search."}
            </p>
          </div>
        )}

        {loading && (
          <div className="flex items-center justify-center py-12">
            <p className="text-[13px] text-slate-400">Loading residents...</p>
          </div>
        )}
      </div>

      {/* ── Add / Edit Modal ── */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                {editingId ? "Edit Resident" : "Add New Resident"}
              </h3>
              <button type="button" onClick={closeModal} className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form className="mt-5 space-y-4" onSubmit={handleSave}>
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Full Name *</label>
                <input
                  type="text"
                  required
                  value={form.fullname}
                  onChange={(e) => setForm({ ...form, fullname: e.target.value })}
                  placeholder="e.g. Juan Dela Cruz"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Age *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    max="150"
                    value={form.age}
                    onChange={(e) => setForm({ ...form, age: e.target.value })}
                    placeholder="e.g. 30"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Gender *</label>
                  <select
                    required
                    value={form.gender}
                    onChange={(e) => setForm({ ...form, gender: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Contact Number</label>
                <input
                  type="text"
                  value={form.contact}
                  onChange={(e) => setForm({ ...form, contact: e.target.value })}
                  placeholder="e.g. 0917-123-4567"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Address</label>
                <input
                  type="text"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="e.g. 123 Rizal St, Barangay San Jose"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {editingId && (
                <div>
                  <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              )}

              <div className="flex gap-3 pt-1">
                <button type="button" onClick={closeModal} className="flex-1 rounded-lg border border-slate-200 bg-white py-2.5 text-[13px] font-medium text-slate-700 transition hover:bg-slate-50">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="flex-1 rounded-lg bg-blue-600 py-2.5 text-[13px] font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60">
                  {saving ? "Saving..." : editingId ? "Save Changes" : "Add Resident"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Health View Modal ── */}
      {healthResident && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 py-6">
          <div className="w-full max-w-3xl rounded-2xl bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <Activity className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{healthResident.fullname}</h3>
                  <p className="text-[12px] text-slate-500">
                    {healthResident.age} y/o · {healthResident.gender} · ID #{healthResident.id}
                  </p>
                </div>
              </div>
              <button type="button" onClick={closeHealth} className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3">
                <p className="text-[11px] font-medium uppercase text-slate-500">Records</p>
                <p className="mt-1 text-xl font-bold text-slate-900">{healthRecords.length}</p>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3">
                <p className="text-[11px] font-medium uppercase text-slate-500">Appointments</p>
                <p className="mt-1 text-xl font-bold text-slate-900">{healthAppointments.length}</p>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3">
                <p className="text-[11px] font-medium uppercase text-slate-500">Latest BP</p>
                <p className="mt-1 text-xl font-bold text-slate-900">
                  {healthRecords.find((x) => x.bloodPressure)?.bloodPressure || "—"}
                </p>
              </div>
            </div>

            <div className="mt-5">
              <h4 className="mb-2 text-[13px] font-semibold text-slate-700">Health Records</h4>
              {healthLoading ? (
                <p className="text-[13px] text-slate-400">Loading...</p>
              ) : healthRecords.length === 0 ? (
                <p className="rounded-lg border border-dashed border-slate-200 px-3 py-4 text-[13px] text-slate-400">Wala pang health records para sa resident na ito.</p>
              ) : (
                <div className="space-y-2">
                  {healthRecords.map((r) => (
                    <div key={r.id} className="rounded-xl border border-slate-200/80 bg-white p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-600">{r.type}</span>
                          <span className="text-[12px] text-slate-500">{r.date}</span>
                        </div>
                        <span className="text-[11px] text-slate-400">{r.id}</span>
                      </div>
                      <div className="mt-2 grid grid-cols-2 gap-2 text-[12px] text-slate-600 sm:grid-cols-4">
                        <div><span className="text-slate-400">Doctor:</span> {r.doctor || "—"}</div>
                        <div><span className="text-slate-400">BP:</span> {r.bloodPressure || "—"}</div>
                        <div><span className="text-slate-400">Weight:</span> {r.weight || "—"}</div>
                        <div><span className="text-slate-400">Temp:</span> {r.temperature || "—"}</div>
                      </div>
                      {(r.diagnosis || r.notes) && (
                        <div className="mt-2 text-[12px] text-slate-600">
                          {r.diagnosis && <p><span className="text-slate-400">Diagnosis:</span> {r.diagnosis}</p>}
                          {r.notes && <p className="mt-0.5"><span className="text-slate-400">Notes:</span> {r.notes}</p>}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-5">
              <h4 className="mb-2 text-[13px] font-semibold text-slate-700">Appointment History</h4>
              {healthLoading ? (
                <p className="text-[13px] text-slate-400">Loading...</p>
              ) : healthAppointments.length === 0 ? (
                <p className="rounded-lg border border-dashed border-slate-200 px-3 py-4 text-[13px] text-slate-400">Walang appointment history.</p>
              ) : (
                <div className="overflow-hidden rounded-xl border border-slate-200/80">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-slate-50/60">
                        <th className="px-3 py-2 text-[11px] font-medium text-slate-500">ID</th>
                        <th className="px-3 py-2 text-[11px] font-medium text-slate-500">Service</th>
                        <th className="px-3 py-2 text-[11px] font-medium text-slate-500">Date</th>
                        <th className="px-3 py-2 text-[11px] font-medium text-slate-500">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {healthAppointments.map((a) => (
                        <tr key={a.appointment_id || a.id} className="border-t border-slate-100">
                          <td className="px-3 py-2 text-[12px] text-slate-500">{a.appointment_id}</td>
                          <td className="px-3 py-2 text-[12px] text-slate-700">{a.service}</td>
                          <td className="px-3 py-2 text-[12px] text-slate-500">{a.date} {a.time}</td>
                          <td className="px-3 py-2 text-[12px] text-slate-600">{a.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end">
              <button type="button" onClick={closeHealth} className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-[13px] font-medium text-slate-700 transition hover:bg-slate-50">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminPatients;
