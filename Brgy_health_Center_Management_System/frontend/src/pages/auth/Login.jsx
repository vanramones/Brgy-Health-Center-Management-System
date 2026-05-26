import { useState } from "react";
import MainContainer from "../../layouts/main/MainContainer";
import { Link, useNavigate } from "react-router-dom";
import { apiUrl } from "../../services/http";
import { setToken } from "../../services/auth";

const Login = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    keepSignedIn: false,
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = ({ target }) => {
    const { name, type, checked, value } = target;

    setFormData((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch(apiUrl("/api/login-user"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: formData.email,
          password: formData.password,
        }),
      });

      const json = await res.json();

      if (!res.ok) {
        setError(json.message || "Login failed. Please try again.");
        setLoading(false);
        return;
      }

      const user = json.data;

      // Store JWT token
      setToken(json.token);
      sessionStorage.setItem(
        "userProfile",
        JSON.stringify({
          id: user.id,
          name: user.fullname,
          email: user.username,
        })
      );

      // Register online session
      try {
        fetch(apiUrl("/api/sessions/heartbeat"), {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${json.token}`,
          },
          body: JSON.stringify({ email: user.username, name: user.fullname }),
        });
      } catch (_) {}

      navigate("/dashboard");
    } catch {
      setError("Cannot connect to server. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <MainContainer className={'auth-bg relative flex items-center justify-center px-4 py-10 overflow-hidden'}>
      {/* Decorative floating orbs */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-blue-500/20 blur-3xl animate-float" />
      <div className="pointer-events-none absolute -right-32 -bottom-32 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl animate-float" style={{ animationDelay: '2s' }} />
      <div className="pointer-events-none absolute right-1/4 top-1/4 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl animate-float" style={{ animationDelay: '4s' }} />
      <div className="noise-overlay" />

      <section className="relative w-full max-w-6xl grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-14 items-center">
        <div className="text-white animate-fade-up">
          <div className="inline-flex items-center gap-x-2 rounded-full glass-dark px-4 py-2 text-xs font-medium text-white">
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 shadow-lg shadow-blue-500/40">
              <svg viewBox="0 0 24 24" className="w-3 h-3 text-white" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7Z" stroke="currentColor" strokeWidth="1.8" />
                <path d="M12 12.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z" stroke="currentColor" strokeWidth="1.8" />
              </svg>
            </span>
            <span>Barangay Health Center</span>
          </div>

          <h1 className="mt-10 text-4xl md:text-5xl font-bold leading-[1.1] tracking-tight">
            Community care made
            <br />
            <span className="bg-gradient-to-r from-white via-blue-100 to-indigo-200 bg-clip-text text-transparent animate-gradient">
              simple, secure,
            </span>
            <br />
            and always accessible.
          </h1>

          <p className="mt-5 text-sm md:text-base text-white/75 max-w-xl leading-relaxed">
            Manage appointments, services, and patient records in one place built for your barangay team.
          </p>

          <div className="mt-8 flex flex-col gap-y-3 max-w-xl">
            <div className="flex items-start gap-x-3 rounded-2xl glass-dark px-4 py-3.5 transition hover:bg-white/[0.08] animate-fade-up delay-100">
              <span className="mt-0.5 inline-flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-blue-400/40 to-indigo-500/40 ring-1 ring-white/20">
                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 22s8-4 8-10V7l-8-3-8 3v5c0 6 8 10 8 10Z" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M9.5 12.5 11 14l3.5-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <div>
                <p className="text-sm font-medium">Protected access for health workers and administrators</p>
                <p className="text-xs text-white/65 mt-0.5">Role-based entry and safer sign-in experience.</p>
              </div>
            </div>

            <div className="flex items-start gap-x-3 rounded-2xl glass-dark px-4 py-3.5 transition hover:bg-white/[0.08] animate-fade-up delay-200">
              <span className="mt-0.5 inline-flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400/40 to-teal-500/40 ring-1 ring-white/20">
                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M20 12a8 8 0 1 1-8-8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  <path d="M12 6v6l4 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <div>
                <p className="text-sm font-medium">Faster patient flow with streamlined appointment tracking</p>
                <p className="text-xs text-white/65 mt-0.5">Keep records consistent and easy to find.</p>
              </div>
            </div>
          </div>

          <div className="mt-10 flex items-center gap-2 text-xs text-white/60">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400 pulse-dot" />
            <span>Serving your community with reliable digital health operations.</span>
          </div>
        </div>

        <div className="w-full flex md:justify-end animate-fade-up delay-150">
          <div className="relative w-full max-w-md rounded-3xl bg-white shadow-2xl shadow-black/40 px-6 py-7 md:px-8 md:py-8 ring-1 ring-white/10">
            <div className="absolute -inset-px rounded-3xl bg-gradient-to-br from-blue-200/30 via-transparent to-indigo-200/30 pointer-events-none -z-10 blur" />
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-x-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs text-blue-700 border border-blue-100">
                <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
                  <svg viewBox="0 0 24 24" className="w-2.5 h-2.5" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 21s7-4.5 7-11V6l-7-3-7 3v5c0 6.5 7 11 7 11Z" stroke="currentColor" strokeWidth="2" />
                  </svg>
                </span>
                <span className="font-medium">Health Center Portal</span>
              </div>
              <Link to={'/'} className="text-xs text-slate-500 hover:text-slate-700 transition">Home</Link>
            </div>

            <h2 className="mt-6 text-3xl font-bold tracking-tight text-slate-900">Welcome <span className="text-gradient-brand">back</span></h2>
            <p className="mt-1.5 text-sm text-slate-500">Sign in to continue to your dashboard.</p>

            <form className="mt-6 flex flex-col gap-y-4" onSubmit={handleSubmit}>
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-[13px] font-medium text-red-600">
                  {error}
                </div>
              )}
              {/* Username */}
              <div>
                <label className="text-xs font-medium text-slate-700 block mb-1.5">Email address</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M4 6h16v12H4V6Z" stroke="currentColor" strokeWidth="1.5" />
                      <path d="m4 7 8 6 8-6" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                    </svg>
                  </span>
                  <input
                    className="bg-white w-full rounded-xl border border-slate-200 px-10 py-3 text-sm outline-none transition focus:ring-4 focus:ring-blue-500/15 focus:border-blue-500"
                    name="email"
                    type="email"
                    placeholder="healthworker@barangay.gov.ph"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium text-slate-700 block">Password</label>
                  <button type="button" className="text-xs text-blue-600 hover:text-blue-700">Forgot password?</button>
                </div>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M7 10V8a5 5 0 0 1 10 0v2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                      <path d="M6.5 10h11A1.5 1.5 0 0 1 19 11.5v7A1.5 1.5 0 0 1 17.5 20h-11A1.5 1.5 0 0 1 5 18.5v-7A1.5 1.5 0 0 1 6.5 10Z" stroke="currentColor" strokeWidth="1.5" />
                    </svg>
                  </span>
                  <input
                    className="bg-white w-full rounded-xl border border-slate-200 px-10 py-3 pr-10 text-sm outline-none transition focus:ring-4 focus:ring-blue-500/15 focus:border-blue-500"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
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

              <label className="inline-flex items-center gap-x-2 text-xs text-slate-600 select-none">
                <input type="checkbox" name="keepSignedIn" checked={formData.keepSignedIn} onChange={handleChange} className="rounded border-slate-300 text-blue-600 focus:ring-blue-500/30" />
                Keep me signed in
              </label>

              <button
                type="submit"
                disabled={loading}
                className="btn-premium bg-gradient-to-r from-blue-500 to-indigo-600 text-white cursor-pointer py-3 rounded-xl font-semibold shadow-lg shadow-blue-500/30 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-500/40 transition-all duration-200 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <span className="inline-flex items-center justify-center gap-x-2">
                  {loading ? "Signing in..." : "Sign in"}
                  {!loading && (
                    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M5 12h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                      <path d="m13 6 6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </span>
              </button>

              <span className="text-slate-600 text-center mt-1 text-sm">
                Don't have an account?
                <Link to={'/signup'} className="text-blue-600 underline ms-2 hover:text-blue-700">Sign up</Link>
              </span>

              <p className="text-[10px] text-slate-400 text-center leading-relaxed">
                By signing in, you agree to use this system for authorized health center operations.
              </p>
            </form>
          </div>
        </div>
      </section>
    </MainContainer>
  );
}

export default Login;