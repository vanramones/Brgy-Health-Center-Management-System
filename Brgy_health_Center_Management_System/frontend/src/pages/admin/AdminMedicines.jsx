import { useState, useEffect } from "react";
import AdminLayout from "../../layouts/admin/AdminLayout";
import { apiFetch } from "../../services/auth";
import { ImagePlus, Pencil, Pill, Plus, Search, Trash2, X } from "lucide-react";

const statusColor = {
  Available: "bg-emerald-50 text-emerald-600",
  "Low Stock": "bg-amber-50 text-amber-600",
  "Out of Stock": "bg-rose-50 text-rose-500",
};

const categories = [
  "Pain Relief",
  "Antibiotics",
  "Vitamins & Supplements",
  "Cough & Cold",
  "Gastrointestinal",
  "Skin Care",
  "First Aid",
  "Maternal Care",
  "Child Care",
  "Other",
];

const emptyForm = { name: "", category: "", quantity: "", unit: "pcs", expiry_date: "", description: "" };

const BACKEND = import.meta.env.VITE_BACKEND_API_PORT || "http://localhost:3000";

const AdminMedicines = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [saving, setSaving] = useState(false);

  const loadMedicines = async () => {
    try {
      const res = await apiFetch("/api/medicines");
      const json = await res.json();
      setMedicines(json.data || []);
    } catch {
      setMedicines([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMedicines();
  }, []);

  const openAdd = () => {
    setEditingId(null);
    setForm({ ...emptyForm });
    setImageFile(null);
    setImagePreview("");
    setShowModal(true);
  };

  const openEdit = (m) => {
    setEditingId(m.id);
    setForm({
      name: m.name,
      category: m.category || "",
      quantity: String(m.quantity),
      unit: m.unit || "pcs",
      expiry_date: m.expiry_date || "",
      description: m.description || "",
    });
    setImageFile(null);
    setImagePreview(m.image ? `${BACKEND}${m.image}` : "");
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingId(null);
    setForm({ ...emptyForm });
    setImageFile(null);
    setImagePreview("");
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name || form.quantity === "") return;

    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("name", form.name);
      fd.append("category", form.category);
      fd.append("quantity", Number(form.quantity));
      fd.append("unit", form.unit);
      fd.append("expiry_date", form.expiry_date);
      fd.append("description", form.description);
      if (imageFile) fd.append("image", imageFile);

      if (editingId) {
        await apiFetch(`/api/medicines/${editingId}`, { method: "PUT", body: fd });
      } else {
        await apiFetch("/api/medicines", { method: "POST", body: fd });
      }
      closeModal();
      await loadMedicines();
    } catch {
      alert("Failed to save. Make sure the backend server is running.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this medicine?")) return;
    try {
      await apiFetch(`/api/medicines/${id}`, { method: "DELETE" });
      await loadMedicines();
    } catch {
      alert("Failed to delete.");
    }
  };

  const filtered = medicines.filter((m) => {
    const matchSearch =
      !searchQuery ||
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (m.category || "").toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus = statusFilter === "All" || m.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <AdminLayout>
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">Medicine Inventory</h1>
          <p className="mt-0.5 text-[13px] text-slate-500">
            Manage medicines and supplies. Total: <span className="font-semibold text-slate-700">{medicines.length}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-[13px] font-semibold text-white transition hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          <span>Add Medicine</span>
        </button>
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name or category..."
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
          <option value="Available">Available</option>
          <option value="Low Stock">Low Stock</option>
          <option value="Out of Stock">Out of Stock</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60">
                <th className="px-5 py-3 text-[12px] font-medium text-slate-500">Name</th>
                <th className="px-5 py-3 text-[12px] font-medium text-slate-500">Category</th>
                <th className="px-5 py-3 text-[12px] font-medium text-slate-500">Qty</th>
                <th className="px-5 py-3 text-[12px] font-medium text-slate-500">Unit</th>
                <th className="px-5 py-3 text-[12px] font-medium text-slate-500">Expiry</th>
                <th className="px-5 py-3 text-[12px] font-medium text-slate-500">Status</th>
                <th className="px-5 py-3 text-[12px] font-medium text-slate-500">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((m) => (
                <tr key={m.id} className="border-b border-slate-50 last:border-b-0 transition hover:bg-slate-50/50">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      {m.image ? (
                        <img src={`${BACKEND}${m.image}`} alt={m.name} className="h-10 w-10 shrink-0 rounded-lg object-cover border border-slate-200" />
                      ) : (
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                          <Pill className="h-4 w-4" />
                        </div>
                      )}
                      <div>
                        <p className="text-[13px] font-medium text-slate-900">{m.name}</p>
                        {m.description && <p className="text-[11px] text-slate-400 max-w-[200px] truncate">{m.description}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="rounded-full bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                      {m.category || "—"}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-[13px] font-semibold text-slate-800">{m.quantity}</td>
                  <td className="px-5 py-3.5 text-[13px] text-slate-600">{m.unit}</td>
                  <td className="px-5 py-3.5 text-[13px] text-slate-500">{m.expiry_date || "—"}</td>
                  <td className="px-5 py-3.5">
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusColor[m.status] || "bg-slate-100 text-slate-500"}`}>
                      {m.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => openEdit(m)} className="rounded-lg p-1.5 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600" title="Edit">
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button type="button" onClick={() => handleDelete(m.id)} className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-500" title="Delete">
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
            <Pill className="h-10 w-10 text-slate-300" />
            <p className="mt-3 text-[13px] text-slate-500">
              {medicines.length === 0 ? "No medicines yet. Click 'Add Medicine' to get started." : "No medicines match your search."}
            </p>
          </div>
        )}

        {loading && (
          <div className="flex items-center justify-center py-12">
            <p className="text-[13px] text-slate-400">Loading medicines...</p>
          </div>
        )}
      </div>

      {/* ── Add / Edit Modal ── */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                {editingId ? "Edit Medicine" : "Add New Medicine"}
              </h3>
              <button type="button" onClick={closeModal} className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form className="mt-5 space-y-4" onSubmit={handleSave}>
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Medicine Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Paracetamol 500mg"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="">Select category</option>
                  {categories.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Quantity *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                    placeholder="e.g. 100"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Unit</label>
                  <select
                    value={form.unit}
                    onChange={(e) => setForm({ ...form, unit: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="pcs">pcs</option>
                    <option value="tablets">tablets</option>
                    <option value="capsules">capsules</option>
                    <option value="bottles">bottles</option>
                    <option value="boxes">boxes</option>
                    <option value="sachets">sachets</option>
                    <option value="tubes">tubes</option>
                    <option value="vials">vials</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Expiry Date</label>
                <input
                  type="date"
                  value={form.expiry_date}
                  onChange={(e) => setForm({ ...form, expiry_date: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Description</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Short description or dosage info..."
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100 resize-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Medicine Image</label>
                <div className="flex items-center gap-4">
                  {imagePreview ? (
                    <img src={imagePreview} alt="Preview" className="h-20 w-20 rounded-lg object-cover border border-slate-200" />
                  ) : (
                    <div className="flex h-20 w-20 items-center justify-center rounded-lg border-2 border-dashed border-slate-200 text-slate-300">
                      <ImagePlus className="h-6 w-6" />
                    </div>
                  )}
                  <div className="flex-1">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-[13px] font-medium text-slate-700 transition hover:bg-slate-50">
                      <ImagePlus className="h-4 w-4" />
                      <span>{imagePreview ? "Change Image" : "Upload Image"}</span>
                      <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                    </label>
                    <p className="mt-1.5 text-[11px] text-slate-400">JPG, PNG, WebP. Max 5MB.</p>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-1">
                <button type="button" onClick={closeModal} className="flex-1 rounded-lg border border-slate-200 bg-white py-2.5 text-[13px] font-medium text-slate-700 transition hover:bg-slate-50">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="flex-1 rounded-lg bg-blue-600 py-2.5 text-[13px] font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60">
                  {saving ? "Saving..." : editingId ? "Save Changes" : "Add Medicine"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminMedicines;
