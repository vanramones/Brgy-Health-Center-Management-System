import { useState } from "react";
import MainContainer from "../../layouts/main/MainContainer";
import { Link } from "react-router-dom";
import { apiFetch } from "../../services/auth";

const AdminSignup = () => {
  const [signupForm, setSignupForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const handleFormSubmit = async (event) => {
    event.preventDefault();

    try {
      if (Object.values(signupForm).every((data) => data !== "")) {
        if (signupForm.password === signupForm.confirmPassword) {
          const { confirmPassword: _confirmPassword, ...formData } = signupForm;

          const payload = {
            fullname: `${formData.firstName} ${formData.lastName}`.trim(),
            username: formData.email,
            password: formData.password,
          };

          const response = await apiFetch("/api/add-user", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });

          const contentType = response.headers.get("content-type") || "";
          const result = contentType.includes("application/json")
            ? await response.json()
            : { message: await response.text() };

          if (!response.ok) {
            throw new Error(result.message || "Signup failed.");
          }

          alert(result.message || "Admin account created!");
          setSignupForm({
            firstName: "",
            lastName: "",
            email: "",
            password: "",
            confirmPassword: "",
          });
        } else {
          alert("Password Mismatch");
        }
      } else {
        alert("All fields are required!");
      }
    } catch (error) {
      console.log(error);
      if (error instanceof TypeError && error.message === "Failed to fetch") {
        alert("Cannot connect to backend. Make sure backend server and MySQL are running.");
        return;
      }
      alert(error.message);
    }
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

          <h1 className="mt-14 text-4xl font-bold leading-tight tracking-tight md:text-5xl">
            Register a new
            <br />
            administrator
            <br />
            account.
          </h1>

          <p className="mt-5 max-w-xl text-sm text-white/70 md:text-base">
            Create an admin account to manage appointments, oversee services, and
            maintain health center operations.
          </p>

          <p className="mt-12 text-xs text-white/60">
            Barangay Health Center · Administrative Access Only
          </p>
        </div>

        {/* ── Right Panel – Signup Card ── */}
        <div className="flex w-full md:justify-end">
          <div className="w-full max-w-md rounded-2xl bg-white px-6 py-7 shadow-2xl shadow-black/30 md:px-8 md:py-8">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-x-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-600">
                <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-purple-600/10 text-purple-700">
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 22s7-4.5 7-11V6l-7-3-7 3v5c0 6.5 7 11 7 11Z" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M9.5 12.5 11 14l3.5-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <span>Admin Access</span>
              </div>
              <Link to="/admin/login" className="text-xs text-purple-600 hover:text-purple-700">
                Sign in
              </Link>
            </div>

            <h2 className="mt-5 text-2xl font-bold text-slate-900">Create Admin Account</h2>
            <p className="mt-1 text-sm text-slate-500">Register to access the admin panel.</p>

            <form className="mt-6 flex flex-col gap-y-4" onSubmit={handleFormSubmit}>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">First Name</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M20 21v-1a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                        <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" stroke="currentColor" strokeWidth="1.5" />
                      </svg>
                    </span>
                    <input
                      className="w-full rounded-lg border border-slate-200 bg-white px-10 py-2.5 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/40"
                      type="text"
                      placeholder="Juan"
                      value={signupForm.firstName}
                      onChange={(e) => setSignupForm({ ...signupForm, firstName: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">Last Name</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M20 21v-1a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                        <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" stroke="currentColor" strokeWidth="1.5" />
                      </svg>
                    </span>
                    <input
                      className="w-full rounded-lg border border-slate-200 bg-white px-10 py-2.5 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/40"
                      type="text"
                      placeholder="Dela Cruz"
                      value={signupForm.lastName}
                      onChange={(e) => setSignupForm({ ...signupForm, lastName: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">Admin Email</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M4 6h16v12H4V6Z" stroke="currentColor" strokeWidth="1.5" />
                      <path d="m4 7 8 6 8-6" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                    </svg>
                  </span>
                  <input
                    className="w-full rounded-lg border border-slate-200 bg-white px-10 py-2.5 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/40"
                    type="email"
                    placeholder="admin@healthcenter.gov.ph"
                    value={signupForm.email}
                    onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })}
                  />
                </div>
              </div>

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
                    className="w-full rounded-lg border border-slate-200 bg-white px-10 py-2.5 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/40"
                    type="password"
                    placeholder="At least 6 characters"
                    value={signupForm.password}
                    onChange={(e) => setSignupForm({ ...signupForm, password: e.target.value })}
                  />
                </div>
                <p className="mt-1 text-[10px] text-slate-400">Must be at least 6 characters long</p>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">Confirm Password</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M7 10V8a5 5 0 0 1 10 0v2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                      <path d="M6.5 10h11A1.5 1.5 0 0 1 19 11.5v7A1.5 1.5 0 0 1 17.5 20h-11A1.5 1.5 0 0 1 5 18.5v-7A1.5 1.5 0 0 1 6.5 10Z" stroke="currentColor" strokeWidth="1.5" />
                    </svg>
                  </span>
                  <input
                    className="w-full rounded-lg border border-slate-200 bg-white px-10 py-2.5 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/40"
                    type="password"
                    placeholder="Re-enter your password"
                    value={signupForm.confirmPassword}
                    onChange={(e) => setSignupForm({ ...signupForm, confirmPassword: e.target.value })}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="cursor-pointer rounded-lg bg-gradient-to-r from-purple-600 to-purple-700 py-2.5 font-medium text-white transition-all duration-200 hover:from-purple-700 hover:to-purple-800 active:scale-[0.99]"
              >
                <span className="inline-flex items-center justify-center gap-x-2">
                  Create Admin Account
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M5 12h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    <path d="m13 6 6 6-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </button>

              <span className="mt-1 text-center text-sm text-slate-600">
                Already have an admin account?
                <Link to="/admin/login" className="ms-2 text-purple-600 underline hover:text-purple-700">
                  Sign in
                </Link>
              </span>
            </form>
          </div>
        </div>
      </section>
    </MainContainer>
  );
};

export default AdminSignup;
