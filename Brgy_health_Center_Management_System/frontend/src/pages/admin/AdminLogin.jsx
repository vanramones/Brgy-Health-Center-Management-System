import { useState } from "react";
import MainContainer from "../../layouts/main/MainContainer";
import { useNavigate } from "react-router-dom";
import { apiUrl } from "../../services/http";
import { setToken } from "../../services/auth";

const AdminLogin = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = ({ target }) => {
    const { name, value } = target;
    setFormData((current) => ({ ...current, [name]: value }));
    if (error) setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch(apiUrl("/api/admins/login"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: formData.username, password: formData.password }),
      });
      const json = await res.json();

      if (json.success && json.data) {
        // Store JWT token
        setToken(json.token);
        sessionStorage.setItem(
          "adminProfile",
          JSON.stringify({
            id: json.data.id,
            name: json.data.fullname,
            username: json.data.username,
            role: json.data.role,
          })
        );
        navigate("/admin/dashboard");
        setLoading(false);
        return;
      }

      setError(json.message || "Invalid admin credentials.");
    } catch {
      setError("Cannot connect to server. Please try again later.");
    }
    setLoading(false);
  };

  return (
    <MainContainer className="flex items-center justify-center bg-gradient-to-br from-[#0a2f7a] via-[#081a4b] to-[#050a1f] px-4 py-10">
      <section className="grid w-full max-w-6xl grid-cols-1 items-center gap-10 md:grid-cols-2 md:gap-14">
        {/* ── Left Panel ── */}
        <div className="text-white">
          <div className="inline-flex items-center gap-x-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-medium">
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-white/10">
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 22s7-4.5 7-11V6l-7-3-7 3v5c0 6.5 7 11 7 11Z" stroke="currentColor" strokeWidth="1.5" />
                <path d="M9.5 12.5 11 14l3.5-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span>Admin Portal</span>
          </div>

          <h1 className="mt-10 text-4xl font-bold leading-tight tracking-tight md:text-5xl">
            Health Center
            <br />
            Administration Panel
          </h1>

          <p className="mt-5 max-w-xl text-sm text-white/70 md:text-base">
            Manage appointments, monitor services, and oversee daily health center
            operations from one secure dashboard.
          </p>

          <div className="mt-8 flex max-w-xl flex-col gap-y-3">
            <div className="flex items-start gap-x-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              <span className="mt-0.5 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/10">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 22s7-4.5 7-11V6l-7-3-7 3v5c0 6.5 7 11 7 11Z" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M9.5 12.5 11 14l3.5-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <div>
                <p className="text-sm font-medium">Role-based access restricted to authorized health center administrators.</p>
              </div>
            </div>

            <div className="flex items-start gap-x-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              <span className="mt-0.5 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/10">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M7 10V8a5 5 0 0 1 10 0v2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  <path d="M6.5 10h11A1.5 1.5 0 0 1 19 11.5v7A1.5 1.5 0 0 1 17.5 20h-11A1.5 1.5 0 0 1 5 18.5v-7A1.5 1.5 0 0 1 6.5 10Z" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              </span>
              <div>
                <p className="text-sm font-medium">Secure credential verification for all administrative actions.</p>
              </div>
            </div>
          </div>

          <p className="mt-10 text-xs text-white/60">
            Barangay Health Center · Administrative Access Only
          </p>
        </div>

        {/* ── Right Panel – Login Card ── */}
        <div className="flex w-full md:justify-end">
          <div className="w-full max-w-md rounded-2xl bg-white px-6 py-7 shadow-2xl shadow-black/30 md:px-8 md:py-8">
            <div className="inline-flex items-center gap-x-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-600">
              <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-purple-600/10 text-purple-700">
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 22s7-4.5 7-11V6l-7-3-7 3v5c0 6.5 7 11 7 11Z" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M9.5 12.5 11 14l3.5-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <span>Admin Access</span>
            </div>

            <h2 className="mt-5 text-2xl font-bold text-slate-900">Admin Sign In</h2>
            <p className="mt-1 text-sm text-slate-500">Enter your administrator credentials to continue.</p>

            <form className="mt-6 flex flex-col gap-y-4" onSubmit={handleSubmit}>
              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-[13px] text-red-600">
                  {error}
                </div>
              )}

              {/* Username */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">Username</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M20 21v-1a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                      <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" stroke="currentColor" strokeWidth="1.5" />
                    </svg>
                  </span>
                  <input
                    className="w-full rounded-lg border border-slate-200 bg-white px-10 py-2.5 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/40"
                    name="username"
                    type="text"
                    placeholder="Enter admin username"
                    value={formData.username}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">Password</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M7 10V8a5 5 0 0 1 10 0v2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                      <path d="M6.5 10h11A1.5 1.5 0 0 1 19 11.5v7A1.5 1.5 0 0 1 17.5 20h-11A1.5 1.5 0 0 1 5 18.5v-7A1.5 1.5 0 0 1 6.5 10Z" stroke="currentColor" strokeWidth="1.5" />
                    </svg>
                  </span>
                  <input
                    className="w-full rounded-lg border border-slate-200 bg-white px-10 py-2.5 pr-10 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/40"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter admin password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition" tabIndex={-1}>
                    {showPassword ? (
                      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><path d="m1 1 22 22" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    ) : (
                      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.5"/></svg>
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="cursor-pointer rounded-lg bg-gradient-to-r from-purple-600 to-purple-700 py-2.5 font-medium text-white transition-all duration-200 hover:from-purple-700 hover:to-purple-800 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <span className="inline-flex items-center justify-center gap-x-2">
                  {loading ? "Signing in..." : "Sign in to Admin"}
                  {!loading && (
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M5 12h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                      <path d="m13 6 6 6-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </span>
              </button>

              <p className="mt-1 text-center text-[11px] text-slate-400">
                This portal is for authorized administrators only.
              </p>
            </form>
          </div>
        </div>
      </section>
    </MainContainer>
  );
};

export default AdminLogin;
