import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../layouts/main/DashboardLayout";
import { appointmentStore } from "../../services/appointmentStore";
import { apiFetch } from "../../services/auth";
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  Search,
  Stethoscope,
  X,
} from "lucide-react";

const timeSlots = [
  "8:00 AM", "8:30 AM", "9:00 AM", "9:30 AM", "10:00 AM", "10:30 AM",
  "11:00 AM", "11:30 AM", "1:00 PM", "1:30 PM", "2:00 PM", "2:30 PM",
  "3:00 PM", "3:30 PM", "4:00 PM",
];

const Services = () => {
  const navigate = useNavigate();
  const [allServices, setAllServices] = useState([]);
  const [categories, setCategories] = useState(["All"]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  // Booking modal state
  const [bookingService, setBookingService] = useState(null);
  const [bookingForm, setBookingForm] = useState({ date: "", time: "", notes: "" });
  const [bookingSuccess, setBookingSuccess] = useState(null);

  const userProfile = (() => {
    try {
      const s = sessionStorage.getItem("userProfile");
      return s ? JSON.parse(s) : null;
    } catch { return null; }
  })();

  useEffect(() => {
    const load = async () => {
      try {
        const res = await apiFetch("/api/services");
        const json = await res.json();
        if (json.success) {
          setAllServices(json.data);
          const cats = ["All", ...new Set(json.data.map((s) => s.category).filter(Boolean))];
          setCategories(cats);
        }
      } catch { /* silent */ }
    };
    load();
  }, []);

  const filtered = allServices.filter((service) => {
    const matchesCategory =
      activeCategory === "All" || service.category === activeCategory;
    const matchesSearch =
      !searchQuery ||
      service.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (service.description || "").toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const openBooking = (service) => {
    setBookingService(service);
    setBookingForm({ date: "", time: "", notes: "" });
    setBookingSuccess(null);
  };

  const closeBooking = () => {
    setBookingService(null);
    setBookingForm({ date: "", time: "", notes: "" });
    setBookingSuccess(null);
  };

  const [bookingLoading, setBookingLoading] = useState(false);

  const handleBook = async (e) => {
    e.preventDefault();
    if (!bookingForm.date || !bookingForm.time) return;

    setBookingLoading(true);
    const dateObj = new Date(bookingForm.date + "T00:00:00");
    const formattedDate = dateObj.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

    const created = await appointmentStore.add({
      patient: userProfile?.name || "Guest User",
      patientEmail: userProfile?.email || "",
      service: bookingService.title,
      date: formattedDate,
      time: bookingForm.time,
      notes: bookingForm.notes,
    });

    setBookingLoading(false);
    if (created) {
      setBookingSuccess(created);
    } else {
      alert("Failed to book appointment. Make sure the backend server is running.");
    }
  };

  // Minimum date = today
  const todayISO = new Date().toISOString().split("T")[0];

  return (
    <DashboardLayout>
      <section className="relative mb-6 overflow-hidden rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm sm:p-6">
        <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-blue-50" />
        <div className="pointer-events-none absolute -left-10 -bottom-12 h-36 w-36 rounded-full bg-emerald-50" />
        <div className="relative flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/30 ring-1 ring-inset ring-white/30">
            <Stethoscope className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">Health Services</h1>
            <p className="mt-0.5 text-[13px] text-slate-500">Browse available services at your barangay health center and book an appointment.</p>
          </div>
        </div>
      </section>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search services..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-slate-200/80 bg-white py-2.5 pl-9 pr-3 text-[13px] shadow-sm outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10"
          />
        </div>
      </div>

      <div className="mb-5 flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActiveCategory(cat)}
            className={`rounded-full px-4 py-1.5 text-[12px] font-medium transition-all ${
              activeCategory === cat
                ? "bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-md shadow-blue-500/30"
                : "border border-slate-200/80 bg-white text-slate-600 hover:border-blue-200 hover:text-blue-600"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((service) => (
          <article
            key={service.id}
            className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-900/5"
          >
            <div className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-blue-50/70 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
            <div className="relative flex items-start justify-between">
              <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ring-1 ring-inset ring-white/30 shadow-sm ${service.available ? "bg-gradient-to-br from-blue-500 to-indigo-600 text-white" : "bg-slate-100 text-slate-400"}`}>
                <Stethoscope className="h-[18px] w-[18px]" />
              </div>
              <span
                className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                  service.available
                    ? "bg-emerald-50 text-emerald-600"
                    : "bg-slate-100 text-slate-400"
                }`}
              >
                {service.available ? "Available" : "Unavailable"}
              </span>
            </div>

            <h2 className="mt-4 text-[15px] font-semibold text-slate-900">
              {service.title}
            </h2>
            {service.description && (
              <p className="mt-1.5 flex-1 text-[13px] leading-relaxed text-slate-500">
                {service.description}
              </p>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-50 px-2.5 py-1 text-[11px] text-slate-500">
                <Clock3 className="h-3 w-3" />
                {service.duration || "30 mins"}
              </span>
              <span className="rounded-full bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-emerald-600">
                {service.price || "Free"}
              </span>
              {service.category && (
                <span className="rounded-full bg-slate-50 px-2.5 py-1 text-[11px] text-slate-500">
                  {service.category}
                </span>
              )}
            </div>

            <button
              type="button"
              disabled={!service.available}
              onClick={() => service.available && openBooking(service)}
              className={`relative mt-4 flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-[13px] font-semibold transition-all ${
                service.available
                  ? "bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-md shadow-blue-500/30 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-500/40"
                  : "cursor-not-allowed bg-slate-100 text-slate-400"
              }`}
            >
              <CalendarDays className="h-3.5 w-3.5" />
              <span>
                {service.available ? "Book This Service" : "Currently Unavailable"}
              </span>
            </button>
          </article>
        ))}
      </section>

      {filtered.length === 0 && (
        <div className="mt-10 text-center">
          <p className="text-sm text-slate-400">
            No services found matching your search.
          </p>
        </div>
      )}

      {/* ── Booking Modal ── */}
      {bookingService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            {!bookingSuccess ? (
              <>
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-slate-900">Book Appointment</h3>
                  <button type="button" onClick={closeBooking} className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600">
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="mt-4 flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <Stethoscope className="h-[18px] w-[18px]" />
                  </div>
                  <div>
                    <p className="text-[14px] font-semibold text-slate-900">{bookingService.title}</p>
                    <p className="text-[12px] text-slate-500">{bookingService.duration || "30 mins"} · {bookingService.price || "Free"}</p>
                  </div>
                </div>

                <form className="mt-5 space-y-4" onSubmit={handleBook}>
                  <div>
                    <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Patient Name</label>
                    <input
                      type="text"
                      readOnly
                      value={userProfile?.name || "Guest User"}
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-[13px] text-slate-600 outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Preferred Date</label>
                    <input
                      type="date"
                      min={todayISO}
                      required
                      value={bookingForm.date}
                      onChange={(e) => setBookingForm({ ...bookingForm, date: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Preferred Time</label>
                    <select
                      required
                      value={bookingForm.time}
                      onChange={(e) => setBookingForm({ ...bookingForm, time: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                    >
                      <option value="">Select a time slot</option>
                      {timeSlots.map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Notes (optional)</label>
                    <textarea
                      rows={3}
                      placeholder="Any additional information..."
                      value={bookingForm.notes}
                      onChange={(e) => setBookingForm({ ...bookingForm, notes: e.target.value })}
                      className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                  <div className="flex gap-3 pt-1">
                    <button type="button" onClick={closeBooking} className="flex-1 rounded-lg border border-slate-200 bg-white py-2.5 text-[13px] font-medium text-slate-700 transition hover:bg-slate-50">
                      Cancel
                    </button>
                    <button type="submit" disabled={bookingLoading} className="flex-1 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 py-2.5 text-[13px] font-semibold text-white shadow-md shadow-blue-500/30 transition hover:shadow-lg hover:shadow-blue-500/40 disabled:opacity-60">
                      {bookingLoading ? "Booking..." : "Confirm Booking"}
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <div className="flex flex-col items-center py-4 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900">Appointment Booked!</h3>
                <p className="mt-1.5 text-[13px] text-slate-500">
                  Your appointment for <span className="font-medium text-slate-700">{bookingSuccess.service}</span> has been scheduled.
                </p>
                <div className="mt-4 w-full rounded-xl bg-slate-50 p-4 text-left">
                  <div className="grid grid-cols-2 gap-y-2 text-[13px]">
                    <span className="text-slate-500">Reference ID</span>
                    <span className="font-medium text-slate-900">{bookingSuccess.id}</span>
                    <span className="text-slate-500">Date</span>
                    <span className="font-medium text-slate-900">{bookingSuccess.date}</span>
                    <span className="text-slate-500">Time</span>
                    <span className="font-medium text-slate-900">{bookingSuccess.time}</span>
                    <span className="text-slate-500">Status</span>
                    <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-600 w-fit">{bookingSuccess.status}</span>
                  </div>
                </div>
                <div className="mt-5 flex w-full gap-3">
                  <button type="button" onClick={closeBooking} className="flex-1 rounded-lg border border-slate-200 bg-white py-2.5 text-[13px] font-medium text-slate-700 transition hover:bg-slate-50">
                    Book Another
                  </button>
                  <button type="button" onClick={() => navigate("/health-records")} className="flex-1 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 py-2.5 text-[13px] font-semibold text-white shadow-md shadow-blue-500/30 transition hover:shadow-lg hover:shadow-blue-500/40">
                    View My Appointments
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default Services;
