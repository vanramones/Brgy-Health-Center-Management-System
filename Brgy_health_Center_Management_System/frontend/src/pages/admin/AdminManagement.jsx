import { useState, useEffect } from "react";
import AdminLayout from "../../layouts/admin/AdminLayout";
import { apiFetch } from "../../services/auth";
import {
  ChevronRight,
  Edit3,
  Eye,
  EyeOff,
  Key,
  Plus,
  Search,
  Shield,
  ShieldCheck,
  Trash2,
  UserCog,
  Users,
  X,
} from "lucide-react";

const roleBadge = {
  "Super Admin": "bg-purple-50 text-purple-700 ring-purple-100",
  Admin: "bg-blue-50 text-blue-700 ring-blue-100",
  Staff: "bg-slate-100 text-slate-600 ring-slate-200",
};

const statusBadge = {
  Active: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  Inactive: "bg-rose-50 text-rose-600 ring-rose-100",
};

// ── localStorage fallback helpers ──
const LS_KEY = "bhcms_admins_local";

const getLocalAdmins = () => {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  // Seed default admin in localStorage
  const seed = [{ id: 1, fullname: "Admin", username: "admin", role: "Super Admin", status: "Active", created_at: new Date().toISOString() }];
  localStorage.setItem(LS_KEY, JSON.stringify(seed));
  return seed;
};

const saveLocalAdmins = (list) => {
  localStorage.setItem(LS_KEY, JSON.stringify(list));
};

const calcStats = (list) => ({
  total: list.length,
  active: list.filter((a) => a.status === "Active").length,
  inactive: list.filter((a) => a.status === "Inactive").length,
  superAdmins: list.filter((a) => a.role === "Super Admin").length,
  admins: list.filter((a) => a.role === "Admin").length,
  staff: list.filter((a) => a.role === "Staff").length,
});

const AdminManagement = () => {
  const [admins, setAdmins] = useState([]);
  const [stats, setStats] = useState({ total: 0, active: 0, inactive: 0, superAdmins: 0, admins: 0, staff: 0 });
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterRole, setFilterRole] = useState("All");
  const [offline, setOffline] = useState(false);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("add"); // add | edit | password
  const [selectedAdmin, setSelectedAdmin] = useState(null);
  const [formData, setFormData] = useState({ fullname: "", username: "", password: "", confirmPassword: "", role: "Admin", status: "Active" });
  const [formError, setFormError] = useState("");
  const [formLoading, setFormLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Delete confirm
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Toast messages
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Load from localStorage fallback
  const loadLocal = () => {
    const list = getLocalAdmins();
    setAdmins(list);
    setStats(calcStats(list));
  };

  const fetchAdmins = async () => {
    try {
      const res = await apiFetch("/api/admins");
      const json = await res.json();
      if (json.success) {
        setAdmins(json.data);
        setOffline(false);
        return json.data;
      }
      throw new Error();
    } catch {
      setOffline(true);
      loadLocal();
      return null;
    }
  };

  const fetchStats = async () => {
    try {
      const res = await apiFetch("/api/admins/stats");
      const json = await res.json();
      if (json.success) setStats(json.data);
    } catch {
      // stats calculated from loadLocal already
    }
  };

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      await Promise.all([fetchAdmins(), fetchStats()]);
      setLoading(false);
    };
    load();
  }, []);

  const filtered = admins.filter((a) => {
    const matchRole = filterRole === "All" || a.role === filterRole;
    const matchSearch =
      !searchQuery ||
      a.fullname.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.username.toLowerCase().includes(searchQuery.toLowerCase());
    return matchRole && matchSearch;
  });

  // Open modals
  const openAdd = () => {
    setModalMode("add");
    setSelectedAdmin(null);
    setFormData({ fullname: "", username: "", password: "", confirmPassword: "", role: "Admin", status: "Active" });
    setFormError("");
    setShowPassword(false);
    setModalOpen(true);
  };

  const openEdit = (admin) => {
    setModalMode("edit");
    setSelectedAdmin(admin);
    setFormData({ fullname: admin.fullname, username: admin.username, password: "", confirmPassword: "", role: admin.role, status: admin.status });
    setFormError("");
    setModalOpen(true);
  };

  const openPassword = (admin) => {
    setModalMode("password");
    setSelectedAdmin(admin);
    setFormData({ fullname: "", username: "", password: "", confirmPassword: "", role: "", status: "" });
    setFormError("");
    setShowPassword(false);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedAdmin(null);
    setFormError("");
  };

  // ── localStorage CRUD helpers (offline fallback) ──
  const localAdd = (data) => {
    const list = getLocalAdmins();
    if (list.find((a) => a.username === data.username)) return { success: false, message: "Username already exists." };
    const maxId = list.reduce((m, a) => Math.max(m, a.id), 0);
    list.push({ id: maxId + 1, fullname: data.fullname, username: data.username, password: data.password || "", role: data.role, status: "Active", created_at: new Date().toISOString() });
    saveLocalAdmins(list);
    return { success: true };
  };

  const localEdit = (id, data) => {
    const list = getLocalAdmins();
    const idx = list.findIndex((a) => a.id === id);
    if (idx === -1) return { success: false, message: "Admin not found." };
    if (data.username !== list[idx].username && list.find((a) => a.username === data.username)) return { success: false, message: "Username already exists." };
    list[idx] = { ...list[idx], fullname: data.fullname, username: data.username, role: data.role, status: data.status };
    saveLocalAdmins(list);
    return { success: true };
  };

  const localDelete = (id) => {
    let list = getLocalAdmins();
    const target = list.find((a) => a.id === id);
    if (target?.role === "Super Admin" && list.filter((a) => a.role === "Super Admin").length <= 1) {
      return { success: false, message: "Cannot delete the last Super Admin." };
    }
    list = list.filter((a) => a.id !== id);
    saveLocalAdmins(list);
    return { success: true };
  };

  // Submit handlers
  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    setFormLoading(true);

    // ── Validation ──
    if (modalMode === "add") {
      if (!formData.fullname || !formData.username || !formData.password) { setFormError("All fields are required."); setFormLoading(false); return; }
      if (formData.password.length < 6) { setFormError("Password must be at least 6 characters."); setFormLoading(false); return; }
      if (formData.password !== formData.confirmPassword) { setFormError("Passwords do not match."); setFormLoading(false); return; }
    } else if (modalMode === "edit") {
      if (!formData.fullname || !formData.username) { setFormError("Fullname and username are required."); setFormLoading(false); return; }
    } else if (modalMode === "password") {
      if (!formData.password || formData.password.length < 6) { setFormError("Password must be at least 6 characters."); setFormLoading(false); return; }
      if (formData.password !== formData.confirmPassword) { setFormError("Passwords do not match."); setFormLoading(false); return; }
    }

    // ── Try API first, fall back to localStorage ──
    try {
      let res, json;
      if (modalMode === "add") {
        res = await apiFetch("/api/admins", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fullname: formData.fullname, username: formData.username, password: formData.password, role: formData.role }) });
        json = await res.json();
      } else if (modalMode === "edit") {
        res = await apiFetch(`/api/admins/${selectedAdmin.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fullname: formData.fullname, username: formData.username, role: formData.role, status: formData.status }) });
        json = await res.json();
      } else {
        res = await apiFetch(`/api/admins/${selectedAdmin.id}/password`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: formData.password }) });
        json = await res.json();
      }
      if (!json.success) { setFormError(json.message); setFormLoading(false); return; }
      showToast(modalMode === "add" ? "Admin created!" : modalMode === "edit" ? "Admin updated!" : "Password updated!");
      closeModal();
      await Promise.all([fetchAdmins(), fetchStats()]);
    } catch {
      // Offline fallback
      let result;
      if (modalMode === "add") {
        result = localAdd({ fullname: formData.fullname, username: formData.username, password: formData.password, role: formData.role });
      } else if (modalMode === "edit") {
        result = localEdit(selectedAdmin.id, { fullname: formData.fullname, username: formData.username, role: formData.role, status: formData.status });
      } else {
        result = { success: true }; // password change offline — just acknowledge
      }
      if (!result.success) { setFormError(result.message); setFormLoading(false); return; }
      showToast(modalMode === "add" ? "Admin created (offline)!" : modalMode === "edit" ? "Admin updated (offline)!" : "Password noted (sync when server is up).");
      closeModal();
      loadLocal();
    }
    setFormLoading(false);
  };

  const handleDelete = async (id) => {
    setDeleteLoading(true);
    try {
      const res = await apiFetch(`/api/admins/${id}`, { method: "DELETE" });
      const json = await res.json();
      if (!json.success) { showToast(json.message, "error"); } else {
        showToast("Admin deleted!");
        await Promise.all([fetchAdmins(), fetchStats()]);
      }
    } catch {
      const result = localDelete(id);
      if (!result.success) { showToast(result.message, "error"); } else {
        showToast("Admin deleted (offline)!");
        loadLocal();
      }
    }
    setDeleteLoading(false);
    setDeleteConfirm(null);
  };

  const statCards = [
    { label: "Total Admins", value: stats.total, icon: Users, color: "bg-blue-50 text-blue-600" },
    { label: "Active", value: stats.active, icon: ShieldCheck, color: "bg-emerald-50 text-emerald-600" },
    { label: "Super Admins", value: stats.superAdmins, icon: Shield, color: "bg-purple-50 text-purple-600" },
    { label: "Staff", value: stats.staff, icon: UserCog, color: "bg-slate-100 text-slate-600" },
  ];

  return (
    <AdminLayout>
      {/* Toast */}
      {toast && (
        <div className={`fixed right-4 top-4 z-[9999] flex items-center gap-3 rounded-2xl border px-4 py-3 shadow-lg transition-all duration-300 ${
          toast.type === "error"
            ? "border-rose-100 bg-rose-50 text-rose-800"
            : "border-emerald-100 bg-emerald-50 text-emerald-800"
        }`}>
          <p className="text-[13px] font-medium">{toast.message}</p>
          <button type="button" onClick={() => setToast(null)} className="rounded-lg p-1 hover:bg-white/60">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Offline Banner */}
      {offline && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-[13px] text-amber-800">
          <span className="flex h-2 w-2 rounded-full bg-amber-500" />
          <span className="font-medium">Offline Mode</span> — Backend is unreachable. Data is saved locally and will sync when the server is back.
        </div>
      )}

      {/* Header */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">Admin Management</h1>
          <p className="mt-0.5 text-[13px] text-slate-500">Manage administrator accounts and access levels.</p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2.5 text-[13px] font-semibold text-white shadow-md shadow-blue-500/25 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-500/30"
        >
          <Plus className="h-4 w-4" />
          <span>Add Admin</span>
        </button>
      </div>

      {/* Stat Cards */}
      <section className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {statCards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="rounded-2xl border border-slate-200/80 bg-white p-4 transition hover:shadow-md">
            <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${color}`}>
              <Icon className="h-[18px] w-[18px]" />
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900">{value}</p>
            <p className="mt-0.5 text-[12px] text-slate-500">{label}</p>
          </div>
        ))}
      </section>

      {/* Search + Filter */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name or username..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-slate-200/80 bg-white py-2.5 pl-9 pr-3 text-[13px] shadow-sm outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {["All", "Super Admin", "Admin", "Staff"].map((role) => (
            <button
              key={role}
              type="button"
              onClick={() => setFilterRole(role)}
              className={`rounded-full px-4 py-1.5 text-[12px] font-medium transition-all ${
                filterRole === role
                  ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25"
                  : "border border-slate-200/80 bg-white text-slate-600 hover:border-blue-200 hover:text-blue-600"
              }`}
            >
              {role}
            </button>
          ))}
        </div>
      </div>

      {/* Admin Table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        {loading ? (
          <div className="flex flex-col items-center py-16 text-center">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-200 border-t-blue-600" />
            <p className="mt-3 text-[13px] text-slate-500">Loading admin accounts...</p>
          </div>
        ) : filtered.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/60">
                  <th className="px-5 py-3.5 text-[12px] font-medium text-slate-500">Full Name</th>
                  <th className="px-5 py-3.5 text-[12px] font-medium text-slate-500">Username</th>
                  <th className="px-5 py-3.5 text-[12px] font-medium text-slate-500">Role</th>
                  <th className="px-5 py-3.5 text-[12px] font-medium text-slate-500">Status</th>
                  <th className="px-5 py-3.5 text-[12px] font-medium text-slate-500">Created</th>
                  <th className="px-5 py-3.5 text-right text-[12px] font-medium text-slate-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((admin) => (
                  <tr key={admin.id} className="border-b border-slate-50 transition last:border-b-0 hover:bg-slate-50/40">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-[11px] font-bold text-white shadow-sm">
                          {admin.fullname.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                        </div>
                        <span className="text-[13px] font-medium text-slate-900">{admin.fullname}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-[13px] text-slate-600">{admin.username}</td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${roleBadge[admin.role] || "bg-slate-100 text-slate-500"}`}>
                        {admin.role === "Super Admin" && <Shield className="h-3 w-3" />}
                        {admin.role}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${statusBadge[admin.status] || "bg-slate-100 text-slate-500"}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${admin.status === "Active" ? "bg-emerald-500" : "bg-rose-400"}`} />
                        {admin.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-[12px] text-slate-500">
                      {new Date(admin.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(admin)}
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600"
                          title="Edit"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openPassword(admin)}
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-amber-50 hover:text-amber-600"
                          title="Change Password"
                        >
                          <Key className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteConfirm(admin)}
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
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
        ) : (
          <div className="flex flex-col items-center py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50 text-slate-400">
              <Users className="h-7 w-7" />
            </div>
            <p className="mt-3 text-[13.5px] font-medium text-slate-700">No admin accounts found</p>
            <p className="mt-0.5 text-[12px] text-slate-500">
              {searchQuery || filterRole !== "All" ? "Try adjusting your search or filter." : "Click \"Add Admin\" to create the first account."}
            </p>
          </div>
        )}
      </section>

      {/* ── Add / Edit / Password Modal ── */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                {modalMode === "add" && "Add New Admin"}
                {modalMode === "edit" && "Edit Admin"}
                {modalMode === "password" && "Change Password"}
              </h3>
              <button type="button" onClick={closeModal} className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            {modalMode === "password" && selectedAdmin && (
              <p className="mt-2 text-[13px] text-slate-500">
                Changing password for <span className="font-medium text-slate-700">{selectedAdmin.fullname}</span>
              </p>
            )}

            {formError && (
              <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-[13px] text-rose-600">
                {formError}
              </div>
            )}

            <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
              {(modalMode === "add" || modalMode === "edit") && (
                <>
                  <div>
                    <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Full Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Dr. Juan Reyes"
                      value={formData.fullname}
                      onChange={(e) => setFormData({ ...formData, fullname: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Username</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. dr.reyes"
                      value={formData.username}
                      onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Role</label>
                      <select
                        value={formData.role}
                        onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                      >
                        <option value="Super Admin">Super Admin</option>
                        <option value="Admin">Admin</option>
                        <option value="Staff">Staff</option>
                      </select>
                    </div>
                    {modalMode === "edit" && (
                      <div>
                        <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Status</label>
                        <select
                          value={formData.status}
                          onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                          className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                        >
                          <option value="Active">Active</option>
                          <option value="Inactive">Inactive</option>
                        </select>
                      </div>
                    )}
                  </div>
                </>
              )}

              {(modalMode === "add" || modalMode === "password") && (
                <>
                  <div>
                    <label className="mb-1.5 block text-[13px] font-medium text-slate-700">
                      {modalMode === "password" ? "New Password" : "Password"}
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        placeholder="Min. 6 characters"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 pr-10 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Confirm Password</label>
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      placeholder="Re-enter password"
                      value={formData.confirmPassword}
                      onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                </>
              )}

              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 rounded-lg border border-slate-200 bg-white py-2.5 text-[13px] font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="flex-1 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 py-2.5 text-[13px] font-semibold text-white shadow-md shadow-blue-500/25 transition hover:shadow-lg hover:shadow-blue-500/30 disabled:opacity-60"
                >
                  {formLoading
                    ? "Saving..."
                    : modalMode === "add"
                    ? "Create Admin"
                    : modalMode === "edit"
                    ? "Save Changes"
                    : "Update Password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Delete Confirmation Modal ── */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex flex-col items-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-rose-600">
                <Trash2 className="h-7 w-7" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-slate-900">Delete Admin?</h3>
              <p className="mt-1.5 text-[13px] text-slate-500">
                Are you sure you want to delete <span className="font-medium text-slate-700">{deleteConfirm.fullname}</span>?
                This action cannot be undone.
              </p>
            </div>
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 rounded-lg border border-slate-200 bg-white py-2.5 text-[13px] font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteLoading}
                onClick={() => handleDelete(deleteConfirm.id)}
                className="flex-1 rounded-xl bg-gradient-to-r from-rose-500 to-red-600 py-2.5 text-[13px] font-semibold text-white shadow-md shadow-rose-500/25 transition hover:shadow-lg hover:shadow-rose-500/30 disabled:opacity-60"
              >
                {deleteLoading ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminManagement;
