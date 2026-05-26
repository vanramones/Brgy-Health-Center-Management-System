import { useState, useEffect } from "react";
import AdminLayout from "../../layouts/admin/AdminLayout";
import { apiFetch } from "../../services/auth";
import { Eye, EyeOff, Pencil, Plus, Search, Trash2, UserPlus, Users, Wifi, X } from "lucide-react";

const emptyForm = { fullname: "", username: "", password: "" };

const AdminUsers = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [users, setUsers] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const loadUsers = async () => {
    try {
      const res = await apiFetch("/api/users");
      const json = await res.json();
      setUsers(json.data || []);
    } catch {
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const loadOnline = async () => {
    try {
      const res = await apiFetch("/api/sessions/online");
      const json = await res.json();
      setOnlineUsers(json.data || []);
    } catch {
      setOnlineUsers([]);
    }
  };

  useEffect(() => {
    loadUsers();
    loadOnline();
    const interval = setInterval(loadOnline, 5000);
    return () => clearInterval(interval);
  }, []);

  const isOnline = (user) => {
    return onlineUsers.some(
      (o) => o.name.toLowerCase() === (user.fullname || "").toLowerCase()
    );
  };

  const openAdd = () => {
    setEditingId(null);
    setForm({ ...emptyForm });
    setError("");
    setShowPassword(false);
    setShowModal(true);
  };

  const openEdit = (u) => {
    setEditingId(u.id);
    setForm({ fullname: u.fullname, username: u.username, password: "" });
    setError("");
    setShowPassword(false);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingId(null);
    setForm({ ...emptyForm });
    setError("");
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.fullname || !form.username) return;
    if (!editingId && !form.password) {
      setError("Password is required for new users.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      if (editingId) {
        const adminProfile = (() => { try { return JSON.parse(sessionStorage.getItem("adminProfile")); } catch { return null; } })();
        const res = await apiFetch(`/api/edit-user/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fullname: form.fullname,
            username: form.username,
            password: form.password || "KEEP_EXISTING",
            adminName: adminProfile?.name || "Admin",
          }),
        });
        const json = await res.json();
        if (!res.ok) {
          setError(json.message || "Failed to update.");
          setSaving(false);
          return;
        }
      } else {
        const res = await apiFetch("/api/add-user", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        const json = await res.json();
        if (!res.ok) {
          setError(json.message || "Failed to create.");
          setSaving(false);
          return;
        }
      }
      closeModal();
      await loadUsers();
    } catch {
      setError("Failed to save. Make sure the backend server is running.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user account?")) return;
    try {
      await apiFetch(`/api/delete-user/${id}`, { method: "DELETE" });
      await loadUsers();
    } catch {
      alert("Failed to delete.");
    }
  };

  const filtered = users.filter((u) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      (u.fullname || "").toLowerCase().includes(q) ||
      (u.username || "").toLowerCase().includes(q) ||
      String(u.id).includes(q)
    );
  });

  return (
    <AdminLayout>
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">User Accounts</h1>
          <p className="mt-0.5 text-[13px] text-slate-500">
            Manage all registered user accounts. Total:{" "}
            <span className="font-semibold text-slate-700">{users.length}</span>
            <span className="mx-2 text-slate-300">|</span>
            <span className="inline-flex items-center gap-1">
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-semibold text-emerald-600">{onlineUsers.length}</span> online now
            </span>
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-[13px] font-semibold text-white transition hover:bg-blue-700"
        >
          <UserPlus className="h-4 w-4" />
          <span>Add User</span>
        </button>
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name, username, or ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </div>

      {/* Online Users Summary */}
      {onlineUsers.length > 0 && (
        <div className="mb-4 rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4">
          <div className="flex items-center gap-2 mb-3">
            <Wifi className="h-4 w-4 text-emerald-600" />
            <h2 className="text-[13px] font-semibold text-emerald-800">Currently Online</h2>
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
              {onlineUsers.length}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {onlineUsers.map((o) => (
              <div key={o.email} className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-3 py-1.5">
                <span className="inline-block h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[12px] font-medium text-slate-700">{o.name}</span>
                <span className="text-[11px] text-slate-400">{o.email}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60">
                <th className="px-5 py-3 text-[12px] font-medium text-slate-500">ID</th>
                <th className="px-5 py-3 text-[12px] font-medium text-slate-500">Full Name</th>
                <th className="px-5 py-3 text-[12px] font-medium text-slate-500">Username</th>
                <th className="px-5 py-3 text-[12px] font-medium text-slate-500">Status</th>
                <th className="px-5 py-3 text-[12px] font-medium text-slate-500">Registered</th>
                <th className="px-5 py-3 text-[12px] font-medium text-slate-500">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => {
                const online = isOnline(u);
                return (
                  <tr key={u.id} className="border-b border-slate-50 last:border-b-0 transition hover:bg-slate-50/50">
                    <td className="px-5 py-3.5 text-[13px] font-medium text-slate-500">{u.id}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[11px] font-bold text-blue-600">
                            {(u.fullname || "U").split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                          </div>
                          {online && (
                            <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-400" title="Online" />
                          )}
                        </div>
                        <span className="text-[13px] font-medium text-slate-900">{u.fullname}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-[13px] text-slate-600">{u.username}</td>
                    <td className="px-5 py-3.5">
                      {online ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          Online
                        </span>
                      ) : (
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-500">
                          Offline
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-[13px] text-slate-500">
                      {u.created_at ? new Date(u.created_at).toLocaleDateString() : "—"}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(u)}
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600"
                          title="Edit user"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(u.id)}
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-500"
                          title="Delete user"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {!loading && filtered.length === 0 && (
          <div className="flex flex-col items-center py-12">
            <Users className="h-10 w-10 text-slate-300" />
            <p className="mt-3 text-[13px] text-slate-500">
              {users.length === 0 ? "No registered users yet. Click 'Add User' to get started." : "No users match your search."}
            </p>
          </div>
        )}

        {loading && (
          <div className="flex items-center justify-center py-12">
            <p className="text-[13px] text-slate-400">Loading user accounts...</p>
          </div>
        )}
      </div>

      {/* ── Add / Edit Modal ── */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                {editingId ? "Edit User Account" : "Add New User"}
              </h3>
              <button type="button" onClick={closeModal} className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            {error && (
              <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[13px] text-rose-600">
                {error}
              </div>
            )}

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

              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Username *</label>
                <input
                  type="text"
                  required
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  placeholder="e.g. juandelacruz"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-slate-700">
                  {editingId ? "New Password (leave blank to keep current)" : "Password *"}
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required={!editingId}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder={editingId ? "Leave blank to keep current password" : "Enter password"}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 pr-10 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-600"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex gap-3 pt-1">
                <button type="button" onClick={closeModal} className="flex-1 rounded-lg border border-slate-200 bg-white py-2.5 text-[13px] font-medium text-slate-700 transition hover:bg-slate-50">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="flex-1 rounded-lg bg-blue-600 py-2.5 text-[13px] font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60">
                  {saving ? "Saving..." : editingId ? "Save Changes" : "Add User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminUsers;
