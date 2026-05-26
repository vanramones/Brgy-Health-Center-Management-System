import { useState, useEffect } from "react";
import AdminLayout from "../../layouts/admin/AdminLayout";
import { apiFetch } from "../../services/auth";
import {
  Clock3,
  Pencil,
  Plus,
  Search,
  Stethoscope,
  ToggleLeft,
  ToggleRight,
  Trash2,
  X,
} from "lucide-react";

const categories = [
  "Primary Care",
  "Preventive Care",
  "Maternal Health",
  "Dental Care",
  "Screening",
  "Pediatric Care",
  "Reproductive Health",
];

// ── localStorage fallback helpers ──
const LS_SVC = "bhcms_services_local";
const getLocalServices = () => { try { const r = localStorage.getItem(LS_SVC); if (r) return JSON.parse(r); } catch {} return []; };
const saveLocalServices = (list) => localStorage.setItem(LS_SVC, JSON.stringify(list));

const AdminServices = () => {
  const [services, setServices] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ title: "", description: "", category: "", duration: "", price: "Free" });
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [offline, setOffline] = useState(false);

  const loadLocal = () => { setServices(getLocalServices()); };

  const fetchServices = async () => {
    try {
      const res = await apiFetch("/api/services");
      const json = await res.json();
      if (json.success) { setServices(json.data); setOffline(false); return; }
      throw new Error();
    } catch { setOffline(true); loadLocal(); }
  };

  useEffect(() => { fetchServices(); }, []);

  const filtered = services.filter(
    (s) =>
      !searchQuery ||
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const openAdd = () => {
    setEditing(null);
    setForm({ title: "", description: "", category: "", duration: "30 mins", price: "Free" });
    setModalOpen(true);
  };

  const openEdit = (s) => {
    setEditing(s);
    setForm({ title: s.title, description: s.description || "", category: s.category || "", duration: s.duration || "", price: s.price || "Free" });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditing(null);
    setForm({ title: "", description: "", category: "", duration: "", price: "Free" });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      const path = editing ? `/api/services/${editing.id}` : "/api/services";
      const method = editing ? "PUT" : "POST";
      const res = await apiFetch(path, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const json = await res.json();
      if (!json.success) throw new Error();
      closeModal();
      fetchServices();
    } catch {
      // Offline fallback
      const list = getLocalServices();
      if (editing) {
        const idx = list.findIndex((s) => s.id === editing.id);
        if (idx !== -1) list[idx] = { ...list[idx], ...form };
      } else {
        const maxId = list.reduce((m, s) => Math.max(m, s.id || 0), 0);
        list.push({ id: maxId + 1, ...form, available: true });
      }
      saveLocalServices(list);
      closeModal();
      loadLocal();
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (s) => {
    try {
      const res = await apiFetch(`/api/services/${s.id}/toggle`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ available: !s.available }) });
      const json = await res.json();
      if (!json.success) throw new Error();
      fetchServices();
    } catch {
      const list = getLocalServices();
      const idx = list.findIndex((x) => x.id === s.id);
      if (idx !== -1) { list[idx].available = !list[idx].available; saveLocalServices(list); loadLocal(); }
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await apiFetch(`/api/services/${id}`, { method: "DELETE" });
      const json = await res.json();
      if (!json.success) throw new Error();
      setDeleteConfirm(null);
      fetchServices();
    } catch {
      let list = getLocalServices();
      list = list.filter((s) => s.id !== id);
      saveLocalServices(list);
      setDeleteConfirm(null);
      loadLocal();
    }
  };

  return (
    <AdminLayout>
      {offline && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-[13px] text-amber-800">
          <span className="flex h-2 w-2 rounded-full bg-amber-500" />
          <span className="font-medium">Offline Mode</span> — Backend is unreachable. Data is saved locally.
        </div>
      )}

      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">Manage Services</h1>
          <p className="mt-0.5 text-[13px] text-slate-500">Add, edit, or disable health center services.</p>
        </div>
        <button type="button" onClick={openAdd} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-[13px] font-semibold text-white transition hover:bg-blue-700">
          <Plus className="h-4 w-4" />
          <span>Add Service</span>
        </button>
      </div>

      <div className="relative mb-4 w-full max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder="Search services..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((s) => (
          <article key={s.id} className={`flex flex-col rounded-2xl border bg-white p-5 transition hover:shadow-md ${s.available ? "border-slate-200/80" : "border-slate-200/80 opacity-70"}`}>
            <div className="flex items-start justify-between">
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${s.available ? "bg-blue-50 text-blue-600" : "bg-slate-100 text-slate-400"}`}>
                <Stethoscope className="h-[18px] w-[18px]" />
              </div>
              <button
                type="button"
                onClick={() => handleToggle(s)}
                title={s.available ? "Click to disable" : "Click to activate"}
                className="flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold transition hover:opacity-80"
              >
                {s.available ? (
                  <>
                    <ToggleRight className="h-4 w-4 text-emerald-600" />
                    <span className="text-emerald-600">Active</span>
                  </>
                ) : (
                  <>
                    <ToggleLeft className="h-4 w-4 text-slate-400" />
                    <span className="text-slate-400">Disabled</span>
                  </>
                )}
              </button>
            </div>

            <h2 className="mt-4 text-[15px] font-semibold text-slate-900">{s.title}</h2>
            {s.description && (
              <p className="mt-1 flex-1 text-[12px] leading-relaxed text-slate-500 line-clamp-2">{s.description}</p>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-50 px-2.5 py-1 text-[11px] text-slate-500">
                <Clock3 className="h-3 w-3" />
                {s.duration || "30 mins"}
              </span>
              {s.category && (
                <span className="rounded-full bg-slate-50 px-2.5 py-1 text-[11px] text-slate-500">{s.category}</span>
              )}
              <span className="rounded-full bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-emerald-600">{s.price || "Free"}</span>
            </div>

            <div className="mt-4 flex gap-2">
              <button type="button" onClick={() => openEdit(s)} className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white py-2.5 text-[13px] font-medium text-slate-700 transition hover:bg-slate-50">
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit</span>
              </button>
              <button type="button" onClick={() => setDeleteConfirm(s.id)} className="flex items-center justify-center rounded-lg border border-red-200 bg-white px-3 py-2.5 text-red-500 transition hover:bg-red-50">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </article>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="mt-10 text-center">
          <Stethoscope className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-[13px] text-slate-500">No services found.</p>
        </div>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">{editing ? "Edit Service" : "Add Service"}</h3>
              <button type="button" onClick={closeModal} className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form className="mt-5 space-y-4" onSubmit={handleSave}>
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Service Title *</label>
                <input type="text" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100" />
              </div>
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Description</label>
                <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Category</label>
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100">
                    <option value="">Select category</option>
                    {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Duration</label>
                  <input type="text" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} placeholder="e.g. 30 mins" className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100" />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Price</label>
                <input type="text" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="Free" className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100" />
              </div>
              <div className="flex gap-3 pt-1">
                <button type="button" onClick={closeModal} className="flex-1 rounded-lg border border-slate-200 bg-white py-2.5 text-[13px] font-medium text-slate-700 transition hover:bg-slate-50">Cancel</button>
                <button type="submit" disabled={saving} className="flex-1 rounded-lg bg-blue-600 py-2.5 text-[13px] font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60">{saving ? "Saving..." : editing ? "Update Service" : "Add Service"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl text-center">
            <Trash2 className="mx-auto h-10 w-10 text-red-400" />
            <h3 className="mt-3 text-lg font-bold text-slate-900">Delete Service?</h3>
            <p className="mt-1 text-[13px] text-slate-500">This action cannot be undone.</p>
            <div className="mt-5 flex gap-3">
              <button type="button" onClick={() => setDeleteConfirm(null)} className="flex-1 rounded-lg border border-slate-200 bg-white py-2.5 text-[13px] font-medium text-slate-700 transition hover:bg-slate-50">Cancel</button>
              <button type="button" onClick={() => handleDelete(deleteConfirm)} className="flex-1 rounded-lg bg-red-600 py-2.5 text-[13px] font-semibold text-white transition hover:bg-red-700">Delete</button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminServices;
