import { Link, useNavigate } from "react-router-dom";
import MainContainer from "../../layouts/main/MainContainer";
import { useState } from "react";
import { apiUrl } from "../../services/http";

const Signup = () => {
    const navigate = useNavigate();

    const [signupForm, setSignupForm] = useState({
        firstName: "",
        lastName: "",
        email: "",
        password: "",
        confirmPassword: ""
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const handleFormSubmit = async (event) => {
        event.preventDefault();

        try {
            if (Object.values(signupForm).every((data) => data !== "")) {
                if (signupForm.password === signupForm.confirmPassword) {

                    // Destructuring with REST syntax
                    const { confirmPassword: _confirmPassword, ...formData } = signupForm;

                    const payload = {
                        fullname: `${formData.firstName} ${formData.lastName}`.trim(),
                        username: formData.email,
                        password: formData.password
                    };

                    const response = await fetch(
                        apiUrl("/api/add-user"), {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json',
                            },
                            body: JSON.stringify(payload)
                        }  
                    );

                    const contentType = response.headers.get('content-type') || '';
                    const result = contentType.includes('application/json')
                        ? await response.json()
                        : { message: await response.text() };

                    if (!response.ok) {
                        throw new Error(result.message || 'Signup failed.');
                    }

                    alert(result.message || 'Account created!');
                    navigate('/login');
                }   
                else {
                    alert("Password Mismatch");
                }
            }
            else {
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
    }

  return (
    <MainContainer className={'auth-bg relative flex items-center justify-center px-4 py-10 overflow-hidden'}>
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

                <h1 className="mt-14 text-4xl md:text-5xl font-bold leading-[1.1] tracking-tight">
                    Join your
                    <br />
                    <span className="bg-gradient-to-r from-white via-blue-100 to-indigo-200 bg-clip-text text-transparent animate-gradient">barangay health</span>
                    <br />
                    community today.
                </h1>

                <p className="mt-5 text-sm md:text-base text-white/75 max-w-xl leading-relaxed">
                    Create your account to book appointments, access health services, and stay connected with your local health center.
                </p>

                <div className="mt-10 flex flex-col gap-3 max-w-md">
                    {[
                        { title: "Free for all residents", desc: "No fees to create an account or use core services." },
                        { title: "Secure by default", desc: "Your personal information stays private and protected." },
                        { title: "Track your health", desc: "Access your records, appointments, and medicines anytime." },
                    ].map((item, i) => (
                        <div key={item.title} className={`flex items-start gap-x-3 rounded-2xl glass-dark px-4 py-3 animate-fade-up delay-${(i+1)*100}`}>
                            <span className="mt-0.5 inline-flex items-center justify-center w-7 h-7 rounded-lg bg-gradient-to-br from-emerald-400/40 to-teal-500/40 ring-1 ring-white/20">
                                <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="m5 12 5 5L20 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </span>
                            <div>
                                <p className="text-sm font-medium">{item.title}</p>
                                <p className="text-xs text-white/65 mt-0.5">{item.desc}</p>
                            </div>
                        </div>
                    ))}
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
                                    <path d="M12 21s7-4.5 7-11V6l-7-3-7 3v4c0 6.5 7 11 7 11Z" stroke="currentColor" strokeWidth="2" />
                                </svg>
                            </span>
                            <span className="font-medium">Health Center Portal</span>
                        </div>
                        <Link to={'/login'} className="text-xs text-blue-600 hover:text-blue-700 transition">Sign in</Link>
                    </div>

                    <h2 className="mt-6 text-3xl font-bold tracking-tight text-slate-900">Create <span className="text-gradient-brand">Account</span></h2>
                    <p className="mt-1.5 text-sm text-slate-500">Sign up to access the health center portal.</p>

                    <form className="mt-6 flex flex-col gap-y-4" onSubmit={handleFormSubmit}>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="text-xs font-medium text-slate-700 block mb-1.5">First Name</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                                        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M20 21v-1a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                                            <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" stroke="currentColor" strokeWidth="1.5" />
                                        </svg>
                                    </span>
                                    <input
                                        className="bg-white w-full rounded-xl border border-slate-200 px-10 py-2.5 text-sm outline-none transition focus:ring-4 focus:ring-blue-500/15 focus:border-blue-500"
                                        type="text"
                                        placeholder="Juan"
                                        value={signupForm.firstName}
                                        onChange={(event) => setSignupForm({ ...signupForm, firstName: event.target.value })}
                                        // required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="text-xs font-medium text-slate-700 block mb-1.5">Last Name</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                                        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M20 21v-1a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                                            <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" stroke="currentColor" strokeWidth="1.5" />
                                        </svg>
                                    </span>
                                    <input
                                        className="bg-white w-full rounded-xl border border-slate-200 px-10 py-2.5 text-sm outline-none transition focus:ring-4 focus:ring-blue-500/15 focus:border-blue-500"
                                        type="text"
                                        placeholder="Dela Cruz"
                                        value={signupForm.lastName}
                                        onChange={(event) => setSignupForm({ ...signupForm, lastName: event.target.value })}
                                        // required
                                    />
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-medium text-slate-700 block mb-1.5">Email Address</label>
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                                    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M4 6h16v12H4V6Z" stroke="currentColor" strokeWidth="1.5" />
                                        <path d="m4 7 8 6 8-6" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                                    </svg>
                                </span>
                                <input
                                    className="bg-white w-full rounded-xl border border-slate-200 px-10 py-2.5 text-sm outline-none transition focus:ring-4 focus:ring-blue-500/15 focus:border-blue-500"
                                    type="email"
                                    placeholder="your.email@example.com"
                                    value={signupForm.email}
                                    onChange={(event) => setSignupForm({ ...signupForm, email: event.target.value })}
                                    // required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-medium text-slate-700 block mb-1.5">Password</label>
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                                    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M7 10V8a5 5 0 0 1 10 0v2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                                        <path d="M6.5 10h11A1.5 1.5 0 0 1 19 11.5v7A1.5 1.5 0 0 1 17.5 20h-11A1.5 1.5 0 0 1 5 18.5v-7A1.5 1.5 0 0 1 6.5 10Z" stroke="currentColor" strokeWidth="1.5" />
                                    </svg>
                                </span>
                                <input
                                    className="bg-white w-full rounded-xl border border-slate-200 px-10 py-2.5 pr-10 text-sm outline-none transition focus:ring-4 focus:ring-blue-500/15 focus:border-blue-500"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="At least 6 characters"
                                    value={signupForm.password}
                                    onChange={(event) => setSignupForm({ ...signupForm, password: event.target.value })}
                                    // required
                                />
                                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition" tabIndex={-1}>
                                    {showPassword ? (
                                        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><path d="m1 1 22 22" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                                    ) : (
                                        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.5"/></svg>
                                    )}
                                </button>
                            </div>
                            <p className="mt-1 text-[10px] text-slate-400">Must be at least 6 characters long</p>
                        </div>

                        <div>
                            <label className="text-xs font-medium text-slate-700 block mb-1.5">Confirm Password</label>
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                                    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M7 10V8a5 5 0 0 1 10 0v2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                                        <path d="M6.5 10h11A1.5 1.5 0 0 1 19 11.5v7A1.5 1.5 0 0 1 17.5 20h-11A1.5 1.5 0 0 1 5 18.5v-7A1.5 1.5 0 0 1 6.5 10Z" stroke="currentColor" strokeWidth="1.5" />
                                    </svg>
                                </span>
                                <input
                                    className="bg-white w-full rounded-xl border border-slate-200 px-10 py-2.5 pr-10 text-sm outline-none transition focus:ring-4 focus:ring-blue-500/15 focus:border-blue-500"
                                    type={showConfirm ? "text" : "password"}
                                    placeholder="Re-enter your password"
                                    value={signupForm.confirmPassword}
                                    onChange={(event) => setSignupForm({ ...signupForm, confirmPassword: event.target.value })}
                                    // required
                                />
                                <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition" tabIndex={-1}>
                                    {showConfirm ? (
                                        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><path d="m1 1 22 22" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                                    ) : (
                                        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.5"/></svg>
                                    )}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="btn-premium bg-gradient-to-r from-blue-500 to-indigo-600 text-white cursor-pointer py-3 rounded-xl font-semibold shadow-lg shadow-blue-500/30 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-500/40 transition-all duration-200 active:scale-[0.99]"
                        >
                            <span className="inline-flex items-center justify-center gap-x-2">
                                Create Account
                                <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M5 12h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                                    <path d="m13 6 6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </span>
                        </button>

                        <span className="text-slate-600 text-center mt-1 text-sm">
                            Already have an account?
                            <Link to={'/login'} className="text-blue-600 underline ms-2 hover:text-blue-700">Sign in</Link>
                        </span>
                    </form>
                </div>
            </div>
        </section>
    </MainContainer>
  );
}

export default Signup;