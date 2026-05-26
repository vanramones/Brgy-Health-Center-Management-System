import { useState } from "react";
import DashboardLayout from "../../layouts/main/DashboardLayout";
import { apiFetch } from "../../services/auth";
import {
  CalendarDays,
  Camera,
  Check,
  CreditCard,
  Lock,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Shield,
  UserRound,
  X,
} from "lucide-react";

const tabs = [
  { label: "Personal Info", icon: UserRound },
  { label: "Account Info", icon: CreditCard },
  { label: "Security", icon: Shield },
];

const getProfile = () => {
  try {
    const s = sessionStorage.getItem("userProfile");
    return s ? JSON.parse(s) : {};
  } catch {
    return {};
  }
};

const Profile = () => {
  const [activeTab, setActiveTab] = useState("Personal Info");
  const [editing, setEditing] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");

  const userProfile = getProfile();
  const fullName = userProfile?.name || "Guest User";
  const email = userProfile?.email || "user@barangay.gov.ph";
  const initials = fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join("");

  const nameParts = fullName.split(" ");
  const [firstName, setFirstName] = useState(nameParts[0] || "");
  const [lastName, setLastName] = useState(nameParts.slice(1).join(" ") || "");
  const [phone, setPhone] = useState(userProfile?.phone || "");
  const [address, setAddress] = useState(userProfile?.address || "");
  const [birthDate, setBirthDate] = useState(userProfile?.birthDate || "");

  const [pwCurrent, setPwCurrent] = useState("");
  const [pwNew, setPwNew] = useState("");
  const [pwConfirm, setPwConfirm] = useState("");
  const [pwMsg, setPwMsg] = useState({ text: "", ok: false });
  const [pwSaving, setPwSaving] = useState(false);

  const handleSaveProfile = () => {
    const newName = `${firstName} ${lastName}`.trim() || fullName;
    const updated = { ...userProfile, name: newName, phone, address, birthDate };
    sessionStorage.setItem("userProfile", JSON.stringify(updated));
    setEditing(false);
    setSaveMsg("Profile updated successfully!");
    setTimeout(() => setSaveMsg(""), 3000);
  };

  const handleCancelEdit = () => {
    const p = getProfile();
    const parts = (p.name || "Guest User").split(" ");
    setFirstName(parts[0] || "");
    setLastName(parts.slice(1).join(" ") || "");
    setPhone(p.phone || "");
    setAddress(p.address || "");
    setBirthDate(p.birthDate || "");
    setEditing(false);
  };

  const handlePasswordChange = async () => {
    if (!pwCurrent || !pwNew || !pwConfirm) {
      setPwMsg({ text: "Please fill in all password fields.", ok: false });
      return;
    }
    if (pwNew !== pwConfirm) {
      setPwMsg({ text: "New passwords do not match.", ok: false });
      return;
    }
    if (pwNew.length < 6) {
      setPwMsg({ text: "Password must be at least 6 characters.", ok: false });
      return;
    }

    setPwSaving(true);
    try {
      const res = await apiFetch("/api/change-password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: email,
          currentPassword: pwCurrent,
          newPassword: pwNew,
        }),
      });
      const json = await res.json();
      if (res.ok) {
        setPwMsg({ text: json.message || "Password updated successfully!", ok: true });
        setPwCurrent("");
        setPwNew("");
        setPwConfirm("");
      } else {
        setPwMsg({ text: json.message || "Failed to update password.", ok: false });
      }
    } catch {
      setPwMsg({ text: "Server error. Try again later.", ok: false });
    } finally {
      setPwSaving(false);
      setTimeout(() => setPwMsg({ text: "", ok: false }), 4000);
    }
  };

  const displayName = `${firstName} ${lastName}`.trim() || fullName;
  const displayInitials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join("");

  return (
    <DashboardLayout>
      <section className="relative mb-6 overflow-hidden rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm sm:p-6">
        <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-blue-50" />
        <div className="pointer-events-none absolute -left-10 -bottom-12 h-36 w-36 rounded-full bg-emerald-50" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/30 ring-1 ring-inset ring-white/30">
              <UserRound className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">My Profile</h1>
              <p className="mt-0.5 text-[13px] text-slate-500">Manage your personal information and account settings.</p>
            </div>
          </div>
          {!editing ? (
            <button type="button" onClick={() => { setEditing(true); setActiveTab("Personal Info"); }} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 px-4 py-2.5 text-[13px] font-semibold text-white shadow-md shadow-blue-500/30 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-500/40">
              <Pencil className="h-3.5 w-3.5" />
              <span>Edit Profile</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button type="button" onClick={handleCancelEdit} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[13px] font-medium text-slate-700 transition hover:bg-slate-50">
                <X className="h-3.5 w-3.5" />
                <span>Cancel</span>
              </button>
              <button type="button" onClick={handleSaveProfile} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-4 py-2.5 text-[13px] font-semibold text-white shadow-md shadow-emerald-500/30 transition hover:shadow-lg hover:shadow-emerald-500/40">
                <Check className="h-3.5 w-3.5" />
                <span>Save Changes</span>
              </button>
            </div>
          )}
        </div>
      </section>

      {saveMsg && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-[13px] font-medium text-emerald-700">
          <Check className="h-4 w-4" />
          <span>{saveMsg}</span>
        </div>
      )}

      <div className="mb-5 inline-flex items-center gap-1 rounded-xl border border-slate-200/70 bg-white p-1 shadow-sm">
        {tabs.map(({ label, icon: Icon }) => {
          const active = activeTab === label;
          return (
            <button
              key={label}
              type="button"
              onClick={() => setActiveTab(label)}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-[13px] font-medium transition-all ${
                active
                  ? "bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-md shadow-blue-500/30"
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === "Personal Info" && (
        <>
          <section
            className="relative mb-6 overflow-hidden rounded-3xl px-6 py-7 text-white shadow-[0_20px_60px_-20px_rgba(28,64,179,0.5)] sm:px-8"
            style={{ background: "linear-gradient(135deg, #0b1e63 0%, #1c40b3 45%, #2553d6 75%, #3b6df0 100%)" }}
          >
            <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-gradient-to-br from-white/15 to-transparent blur-2xl" />
            <div className="pointer-events-none absolute -bottom-10 right-24 h-36 w-36 rounded-full bg-emerald-400/20 blur-2xl" />
            <div className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:radial-gradient(rgba(255,255,255,0.5)_1px,transparent_1px)] [background-size:18px_18px]" />
            <div className="relative flex items-center gap-5">
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-white/25 to-white/10 text-2xl font-bold text-white ring-2 ring-white/30 backdrop-blur">
                {displayInitials || "GU"}
              </div>
              <div>
                <h2 className="text-xl font-bold tracking-tight">{displayName}</h2>
                <p className="mt-0.5 text-[13px] text-blue-100">{email}</p>
                <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-white/85 backdrop-blur">
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-300 pulse-dot" />
                  <span>Resident</span>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200/70 bg-white p-6 shadow-sm">
            <h3 className="mb-4 text-[15px] font-semibold text-slate-900">Personal Information</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-slate-700">First Name</label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  readOnly={!editing}
                  className={`w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-[13px] text-slate-900 outline-none transition ${editing ? "bg-white focus:border-blue-400 focus:ring-2 focus:ring-blue-100" : "bg-slate-50"}`}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Last Name</label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  readOnly={!editing}
                  className={`w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-[13px] text-slate-900 outline-none transition ${editing ? "bg-white focus:border-blue-400 focus:ring-2 focus:ring-blue-100" : "bg-slate-50"}`}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Email Address</label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    readOnly
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3.5 text-[13px] text-slate-900 outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Phone Number</label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    readOnly={!editing}
                    placeholder="Not set"
                    className={`w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3.5 text-[13px] text-slate-900 placeholder:text-slate-400 outline-none transition ${editing ? "bg-white focus:border-blue-400 focus:ring-2 focus:ring-blue-100" : "bg-slate-50"}`}
                  />
                </div>
              </div>
            </div>

            <div className="mt-4">
              <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Address</label>
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  readOnly={!editing}
                  placeholder="Not set"
                  className={`w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3.5 text-[13px] text-slate-900 placeholder:text-slate-400 outline-none transition ${editing ? "bg-white focus:border-blue-400 focus:ring-2 focus:ring-blue-100" : "bg-slate-50"}`}
                />
              </div>
            </div>

            <div className="mt-4 max-w-sm">
              <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Birth Date</label>
              <div className="relative">
                <CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type={editing ? "date" : "text"}
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  readOnly={!editing}
                  placeholder="Not set"
                  className={`w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3.5 text-[13px] text-slate-900 placeholder:text-slate-400 outline-none transition ${editing ? "bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10" : "bg-slate-50"}`}
                />
              </div>
            </div>
          </section>
        </>
      )}

      {activeTab === "Account Info" && (
        <section className="space-y-4">
          <div className="rounded-2xl border border-slate-200/70 bg-white p-6 shadow-sm">
            <h3 className="text-[15px] font-semibold text-slate-900">Account Details</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-[12px] font-medium text-slate-500">Full Name</p>
                <p className="mt-1 text-[14px] text-slate-900">{displayName}</p>
              </div>
              <div>
                <p className="text-[12px] font-medium text-slate-500">Email</p>
                <p className="mt-1 text-[14px] text-slate-900">{email}</p>
              </div>
              <div>
                <p className="text-[12px] font-medium text-slate-500">Role</p>
                <p className="mt-1 text-[14px] text-slate-900">Resident</p>
              </div>
              <div>
                <p className="text-[12px] font-medium text-slate-500">Account Status</p>
                <span className="mt-1 inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-[12px] font-semibold text-emerald-600">Active</span>
              </div>
              {phone && (
                <div>
                  <p className="text-[12px] font-medium text-slate-500">Phone</p>
                  <p className="mt-1 text-[14px] text-slate-900">{phone}</p>
                </div>
              )}
              {address && (
                <div>
                  <p className="text-[12px] font-medium text-slate-500">Address</p>
                  <p className="mt-1 text-[14px] text-slate-900">{address}</p>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {activeTab === "Security" && (
        <section className="space-y-4">
          <div className="rounded-2xl border border-slate-200/70 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-md shadow-amber-500/30 ring-1 ring-inset ring-white/30">
                <Lock className="h-[18px] w-[18px]" />
              </div>
              <div>
                <h3 className="text-[15px] font-semibold text-slate-900">Change Password</h3>
                <p className="text-[12px] text-slate-500">Update your password to keep your account secure.</p>
              </div>
            </div>

            {pwMsg.text && (
              <div className={`mt-4 rounded-lg border px-4 py-2.5 text-[13px] font-medium ${pwMsg.ok ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-red-200 bg-red-50 text-red-600"}`}>
                {pwMsg.text}
              </div>
            )}

            <div className="mt-5 max-w-md space-y-3">
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Current Password</label>
                <input
                  type="password"
                  placeholder="Enter current password"
                  value={pwCurrent}
                  onChange={(e) => setPwCurrent(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-slate-700">New Password</label>
                <input
                  type="password"
                  placeholder="Enter new password"
                  value={pwNew}
                  onChange={(e) => setPwNew(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Confirm New Password</label>
                <input
                  type="password"
                  placeholder="Confirm new password"
                  value={pwConfirm}
                  onChange={(e) => setPwConfirm(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
              </div>
              <button
                type="button"
                disabled={pwSaving}
                onClick={handlePasswordChange}
                className="rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 px-5 py-2.5 text-[13px] font-semibold text-white shadow-md shadow-blue-500/30 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-500/40 disabled:opacity-60"
              >
                {pwSaving ? "Updating..." : "Update Password"}
              </button>
            </div>
          </div>
        </section>
      )}
    </DashboardLayout>
  );
};

export default Profile;
