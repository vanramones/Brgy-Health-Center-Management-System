import { useState, useEffect, useRef } from "react";
import { Bell, Check, CheckCheck, Trash2, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../services/auth";

const timeAgo = (dateStr) => {
  const now = new Date();
  const date = new Date(dateStr);
  const diff = Math.floor((now - date) / 1000);
  if (diff < 60) return "Just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
};

const NotificationBell = ({ type = "admin", email = "" }) => {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  const fetchNotifications = async () => {
    try {
      const path =
        type === "admin"
          ? "/api/notifications/admin"
          : `/api/notifications/user?email=${encodeURIComponent(email)}`;
      const res = await apiFetch(path);
      const json = await res.json();
      if (json.success) {
        setNotifications(json.data || []);
        setUnread(json.unread || 0);
      }
    } catch {
      /* silent */
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 15000);
    return () => clearInterval(interval);
  }, [type, email]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const markAsRead = async (id) => {
    try {
      await apiFetch(`/api/notifications/${id}/read`, { method: "PUT" });
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: 1 } : n))
      );
      setUnread((prev) => Math.max(0, prev - 1));
    } catch {
      /* silent */
    }
  };

  const markAllAsRead = async () => {
    try {
      await apiFetch("/api/notifications/mark-all-read", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, email }),
      });
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: 1 })));
      setUnread(0);
    } catch {
      /* silent */
    }
  };

  const deleteNotification = async (id) => {
    try {
      await apiFetch(`/api/notifications/${id}`, { method: "DELETE" });
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      setUnread((prev) => {
        const deleted = notifications.find((n) => n.id === id);
        return deleted && !deleted.is_read ? Math.max(0, prev - 1) : prev;
      });
    } catch {
      /* silent */
    }
  };

  // Smart link resolver: use explicit link, or infer from title/message
  const resolveLink = (notif) => {
    if (notif.link) return notif.link;
    const text = `${notif.title} ${notif.message}`.toLowerCase();
    if (type === "admin") {
      if (text.includes("appointment")) return "/admin/appointments";
      if (text.includes("record") || text.includes("health")) return "/admin/records";
      if (text.includes("medicine") || text.includes("stock") || text.includes("inventory")) return "/admin/medicines";
      if (text.includes("service")) return "/admin/services";
      return "/admin/dashboard";
    }
    // user side
    if (text.includes("appointment")) return "/health-records";
    if (text.includes("record") || text.includes("health")) return "/health-records";
    if (text.includes("medicine")) return "/medicines";
    if (text.includes("service")) return "/services";
    return "/dashboard";
  };

  const handleClick = (notif) => {
    if (!notif.is_read) markAsRead(notif.id);
    const link = resolveLink(notif);
    navigate(link);
    setOpen(false);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="group relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-500 shadow-sm transition-all hover:-translate-y-0.5 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 hover:shadow-md"
        aria-label="Notifications"
      >
        <Bell className="h-[18px] w-[18px] transition-transform group-hover:scale-110" />
        {unread > 0 && (
          <>
            <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-red-600 px-1 text-[10px] font-bold text-white shadow-md shadow-rose-500/40 ring-2 ring-white">
              {unread > 99 ? "99+" : unread}
            </span>
            <span className="absolute -right-1 -top-1 flex h-5 w-5 rounded-full bg-rose-500 opacity-60 pulse-dot" />
          </>
        )}
      </button>

      {open && (
        <div className="animate-slide-down absolute right-0 top-12 z-50 w-[380px] overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-2xl shadow-slate-900/15">
          <div className="relative flex items-center justify-between overflow-hidden border-b border-slate-100 bg-gradient-to-r from-blue-50 via-indigo-50/60 to-white px-4 py-3.5">
            <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-blue-100/60 blur-2xl" />
            <div className="relative flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-md shadow-blue-500/30 ring-1 ring-inset ring-white/30">
                <Bell className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-[14px] font-bold text-slate-900">Notifications</h3>
                <p className="text-[11px] text-slate-500">{unread > 0 ? `${unread} unread` : "All caught up"}</p>
              </div>
            </div>
            <div className="relative flex items-center gap-1">
              {unread > 0 && (
                <button
                  type="button"
                  onClick={markAllAsRead}
                  className="flex items-center gap-1 rounded-lg bg-white px-2 py-1 text-[11px] font-medium text-blue-600 shadow-sm transition hover:bg-blue-50"
                  title="Mark all as read"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  <span>Mark all</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1 text-slate-400 transition hover:bg-white hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="max-h-[420px] overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center py-12">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 text-blue-400 ring-1 ring-inset ring-blue-100">
                  <Bell className="h-6 w-6" />
                </div>
                <p className="mt-3 text-[13px] font-medium text-slate-600">No notifications yet</p>
                <p className="mt-0.5 text-[11px] text-slate-400">You're all caught up!</p>
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className={`group relative flex cursor-pointer gap-3 border-b border-slate-50 px-4 py-3.5 transition last:border-b-0 hover:bg-blue-50/40 ${
                    !n.is_read ? "bg-blue-50/30" : ""
                  }`}
                  onClick={() => handleClick(n)}
                >
                  {!n.is_read && (
                    <span className="absolute inset-y-3 left-0 w-1 rounded-r-full bg-gradient-to-b from-blue-500 to-indigo-600" />
                  )}
                  <div className="mt-0.5 flex-shrink-0">
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-xl ring-1 ring-inset ring-white/30 ${
                        !n.is_read
                          ? "bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-md shadow-blue-500/30"
                          : "bg-slate-100 text-slate-400"
                      }`}
                    >
                      <Bell className="h-4 w-4" />
                    </div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p
                        className={`text-[13px] leading-tight ${
                          !n.is_read
                            ? "font-semibold text-slate-900"
                            : "font-medium text-slate-700"
                        }`}
                      >
                        {n.title}
                      </p>
                      <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition group-hover:opacity-100">
                        {!n.is_read && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              markAsRead(n.id);
                            }}
                            className="rounded p-1 text-slate-400 hover:bg-blue-50 hover:text-blue-600"
                            title="Mark as read"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteNotification(n.id);
                          }}
                          className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-500"
                          title="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="mt-0.5 text-[12px] leading-relaxed text-slate-500 line-clamp-2">
                      {n.message}
                    </p>
                    <div className="mt-1.5 flex items-center justify-between">
                      <p className="text-[11px] text-slate-400">
                        {timeAgo(n.created_at)}
                      </p>
                      <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-600 opacity-0 transition group-hover:opacity-100">
                        View &rarr;
                      </span>
                    </div>
                  </div>
                  {!n.is_read && (
                    <div className="mt-2 flex-shrink-0">
                      <div className="h-2 w-2 rounded-full bg-blue-500 pulse-dot" />
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
