import { useState, useEffect, useCallback, createContext, useContext } from "react";
import { CheckCircle2, AlertTriangle, Info, XCircle, X } from "lucide-react";

const ToastContext = createContext(null);

const iconMap = {
  success: CheckCircle2,
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
};

const colorMap = {
  success: "from-emerald-500 to-teal-600 shadow-emerald-500/30",
  error: "from-rose-500 to-red-600 shadow-rose-500/30",
  warning: "from-amber-500 to-orange-500 shadow-amber-500/30",
  info: "from-blue-500 to-indigo-600 shadow-blue-500/30",
};

const bgMap = {
  success: "border-emerald-100 bg-emerald-50",
  error: "border-rose-100 bg-rose-50",
  warning: "border-amber-100 bg-amber-50",
  info: "border-blue-100 bg-blue-50",
};

const textMap = {
  success: "text-emerald-800",
  error: "text-rose-800",
  warning: "text-amber-800",
  info: "text-blue-800",
};

let toastId = 0;

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = "info", duration = 4000) => {
    const id = ++toastId;
    setToasts((prev) => [...prev, { id, message, type, duration, removing: false }]);
    return id;
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) =>
      prev.map((t) => (t.id === id ? { ...t, removing: true } : t))
    );
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 300);
  }, []);

  const toast = useCallback(
    {
      success: (msg, dur) => addToast(msg, "success", dur),
      error: (msg, dur) => addToast(msg, "error", dur),
      warning: (msg, dur) => addToast(msg, "warning", dur),
      info: (msg, dur) => addToast(msg, "info", dur),
    },
    [addToast]
  );

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="fixed right-4 top-4 z-[9999] flex flex-col gap-2.5 pointer-events-none" style={{ maxWidth: 380 }}>
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} onRemove={removeToast} />
        ))}
      </div>
    </ToastContext.Provider>
  );
};

const ToastItem = ({ toast: t, onRemove }) => {
  const Icon = iconMap[t.type] || Info;

  useEffect(() => {
    if (t.duration > 0) {
      const timer = setTimeout(() => onRemove(t.id), t.duration);
      return () => clearTimeout(timer);
    }
  }, [t.id, t.duration, onRemove]);

  return (
    <div
      className={`pointer-events-auto flex items-start gap-3 rounded-2xl border p-4 shadow-lg transition-all duration-300 ${bgMap[t.type]} ${
        t.removing ? "translate-x-full opacity-0" : "translate-x-0 opacity-100 animate-slide-in-right"
      }`}
    >
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${colorMap[t.type]} text-white shadow-md ring-1 ring-inset ring-white/30`}
      >
        <Icon className="h-4 w-4" />
      </div>
      <p className={`flex-1 pt-0.5 text-[13px] font-medium leading-relaxed ${textMap[t.type]}`}>
        {t.message}
      </p>
      <button
        type="button"
        onClick={() => onRemove(t.id)}
        className="shrink-0 rounded-lg p-1 text-slate-400 transition hover:bg-white/60 hover:text-slate-600"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
};

export default ToastProvider;
