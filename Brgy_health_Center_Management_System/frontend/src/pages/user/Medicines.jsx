import { useState, useEffect } from "react";
import DashboardLayout from "../../layouts/main/DashboardLayout";
import { apiFetch } from "../../services/auth";
import { Pill, Search, AlertTriangle, Package } from "lucide-react";

const BACKEND = import.meta.env.VITE_BACKEND_API_PORT || "http://localhost:3000";

const statusColor = {
  Available: "bg-emerald-50 text-emerald-600",
  "Low Stock": "bg-amber-50 text-amber-600",
  "Out of Stock": "bg-rose-50 text-rose-500",
};

const Medicines = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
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
    load();
  }, []);

  const categories = [...new Set(medicines.map((m) => m.category).filter(Boolean))];

  const filtered = medicines.filter((m) => {
    const matchSearch =
      !searchQuery ||
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (m.description || "").toLowerCase().includes(searchQuery.toLowerCase());
    const matchCategory = categoryFilter === "All" || m.category === categoryFilter;
    return matchSearch && matchCategory;
  });

  const available = medicines.filter((m) => m.status === "Available").length;
  const lowStock = medicines.filter((m) => m.status === "Low Stock").length;
  const outOfStock = medicines.filter((m) => m.status === "Out of Stock").length;

  return (
    <DashboardLayout>
      <section className="relative mb-6 overflow-hidden rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm sm:p-6">
        <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-emerald-50" />
        <div className="pointer-events-none absolute -left-10 -bottom-12 h-36 w-36 rounded-full bg-blue-50" />
        <div className="relative flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/30 ring-1 ring-inset ring-white/30">
            <Pill className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">Medicines &amp; Supplies</h1>
            <p className="mt-0.5 text-[13px] text-slate-500">View available medicines and supplies at the health center.</p>
          </div>
        </div>
      </section>

      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Total Items", value: medicines.length, accent: "from-slate-700 to-slate-900", chip: "bg-slate-100 text-slate-600", icon: Package },
          { label: "Available", value: available, accent: "from-emerald-500 to-teal-600", chip: "bg-emerald-50 text-emerald-600", icon: Pill },
          { label: "Low Stock", value: lowStock, accent: "from-amber-500 to-orange-500", chip: "bg-amber-50 text-amber-600", icon: AlertTriangle },
          { label: "Out of Stock", value: outOfStock, accent: "from-rose-500 to-pink-600", chip: "bg-rose-50 text-rose-500", icon: Package },
        ].map(({ label, value, accent, chip, icon: Icon }) => (
          <div
            key={label}
            className="group relative overflow-hidden rounded-2xl border border-slate-200/70 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-900/5"
          >
            <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${accent}`} />
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">{label}</p>
              <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${chip}`}>
                <Icon className="h-3.5 w-3.5" />
              </span>
            </div>
            <p className={`mt-2 bg-gradient-to-br ${accent} bg-clip-text text-[26px] font-bold leading-none text-transparent`}>{value}</p>
          </div>
        ))}
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search medicines..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-slate-200/80 bg-white py-2.5 pl-9 pr-3 text-[13px] shadow-sm outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-xl border border-slate-200/80 bg-white px-3 py-2.5 text-[13px] text-slate-700 shadow-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10"
        >
          <option value="All">All Categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((m) => (
          <article
            key={m.id}
            className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-xl hover:shadow-emerald-900/5"
          >
            <div className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-emerald-50/70 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
            {m.image ? (
              <div className="relative">
                <img src={`${BACKEND}${m.image}`} alt={m.name} className="h-36 w-full rounded-xl object-cover ring-1 ring-slate-200/60" />
                <span className={`absolute top-2 right-2 rounded-full px-2.5 py-1 text-[11px] font-semibold shadow-sm ${statusColor[m.status] || "bg-slate-100 text-slate-500"}`}>
                  {m.status}
                </span>
              </div>
            ) : (
              <div className="relative flex items-start justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm ring-1 ring-inset ring-white/30">
                  <Pill className="h-[18px] w-[18px]" />
                </div>
                <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusColor[m.status] || "bg-slate-100 text-slate-500"}`}>
                  {m.status}
                </span>
              </div>
            )}

            <h2 className="mt-3 text-[15px] font-semibold text-slate-900">{m.name}</h2>

            {m.description && (
              <p className="mt-1 text-[12px] text-slate-500 line-clamp-2">{m.description}</p>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-2">
              {m.category && (
                <span className="rounded-full bg-slate-50 px-2.5 py-1 text-[11px] text-slate-600">
                  {m.category}
                </span>
              )}
              <span className="rounded-full bg-slate-50 px-2.5 py-1 text-[11px] text-slate-600">
                {m.quantity} {m.unit}
              </span>
              {m.expiry_date && (
                <span className="rounded-full bg-slate-50 px-2.5 py-1 text-[11px] text-slate-500">
                  Exp: {m.expiry_date}
                </span>
              )}
            </div>
          </article>
        ))}
      </div>

      {!loading && filtered.length === 0 && (
        <div className="mt-10 flex flex-col items-center text-center">
          <Pill className="h-10 w-10 text-slate-300" />
          <p className="mt-3 text-[13px] text-slate-500">
            {medicines.length === 0
              ? "No medicines available at the moment."
              : "No medicines match your search."}
          </p>
        </div>
      )}

      {loading && (
        <div className="mt-10 flex items-center justify-center">
          <p className="text-[13px] text-slate-400">Loading medicines...</p>
        </div>
      )}
    </DashboardLayout>
  );
};

export default Medicines;
