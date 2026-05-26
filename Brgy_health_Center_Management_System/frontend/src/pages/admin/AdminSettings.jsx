import { useState } from "react";
import AdminLayout from "../../layouts/admin/AdminLayout";
import { Bell, Globe, Lock, Shield, Users } from "lucide-react";

const AdminSettings = () => {
  const [activeTab, setActiveTab] = useState("General");

  const tabs = [
    { label: "General", icon: Globe },
    { label: "Security", icon: Shield },
    { label: "Notifications", icon: Bell },
    { label: "Staff Accounts", icon: Users },
  ];

  return (
    <AdminLayout>
      <div className="mb-5">
        <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">Settings</h1>
        <p className="mt-0.5 text-[13px] text-slate-500">
          Configure system preferences and manage admin settings.
        </p>
      </div>

      <div className="mb-5 flex items-center gap-6 border-b border-slate-200">
        {tabs.map(({ label, icon: Icon }) => (
          <button
            key={label}
            type="button"
            onClick={() => setActiveTab(label)}
            className={`inline-flex items-center gap-2 border-b-2 px-1 pb-3 text-[13px] font-medium transition ${
              activeTab === label
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            <Icon className="h-4 w-4" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {activeTab === "General" && (
        <section className="space-y-4">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
            <h3 className="text-[15px] font-semibold text-slate-900">Health Center Information</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Center Name</label>
                <input
                  type="text"
                  defaultValue="Barangay Health Center"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Contact Number</label>
                <input
                  type="text"
                  defaultValue="(02) 8888-1234"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Address</label>
                <input
                  type="text"
                  defaultValue="123 Barangay St., City, Province"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>
            <button
              type="button"
              className="mt-4 rounded-lg bg-blue-600 px-5 py-2.5 text-[13px] font-semibold text-white transition hover:bg-blue-700"
            >
              Save Changes
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
            <h3 className="text-[15px] font-semibold text-slate-900">Operating Hours</h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Weekdays</label>
                <input
                  type="text"
                  defaultValue="8:00 AM - 5:00 PM"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Saturday</label>
                <input
                  type="text"
                  defaultValue="8:00 AM - 12:00 PM"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {activeTab === "Security" && (
        <section className="space-y-4">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <Lock className="h-[18px] w-[18px]" />
              </div>
              <div>
                <h3 className="text-[15px] font-semibold text-slate-900">Change Admin Password</h3>
                <p className="text-[12px] text-slate-500">Update the admin account password.</p>
              </div>
            </div>
            <div className="mt-5 max-w-md space-y-3">
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-slate-700">Current Password</label>
                <input type="password" placeholder="Enter current password" className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100" />
              </div>
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-slate-700">New Password</label>
                <input type="password" placeholder="Enter new password" className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100" />
              </div>
              <button type="button" className="rounded-lg bg-blue-600 px-5 py-2.5 text-[13px] font-semibold text-white transition hover:bg-blue-700">
                Update Password
              </button>
            </div>
          </div>
        </section>
      )}

      {activeTab === "Notifications" && (
        <section className="space-y-3">
          {[
            { title: "New Patient Registration", desc: "Get notified when a new patient registers.", enabled: true },
            { title: "Appointment Alerts", desc: "Receive alerts for upcoming appointments.", enabled: true },
            { title: "System Updates", desc: "Be informed about system maintenance and updates.", enabled: false },
          ].map(({ title, desc, enabled }) => (
            <div key={title} className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-5">
              <div>
                <p className="text-[14px] font-semibold text-slate-900">{title}</p>
                <p className="mt-0.5 text-[12px] text-slate-500">{desc}</p>
              </div>
              <label className="relative inline-flex cursor-pointer items-center">
                <input type="checkbox" defaultChecked={enabled} className="peer sr-only" />
                <div className="h-6 w-11 rounded-full bg-slate-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow-sm after:transition-all peer-checked:bg-blue-600 peer-checked:after:translate-x-full" />
              </label>
            </div>
          ))}
        </section>
      )}

      {activeTab === "Staff Accounts" && (
        <section>
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/60">
                    <th className="px-5 py-3 text-[12px] font-medium text-slate-500">Name</th>
                    <th className="px-5 py-3 text-[12px] font-medium text-slate-500">Role</th>
                    <th className="px-5 py-3 text-[12px] font-medium text-slate-500">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { name: "Admin", role: "Administrator", status: "Active" },
                    { name: "Dr. Reyes", role: "Doctor", status: "Active" },
                    { name: "Nurse Santos", role: "Nurse", status: "Active" },
                  ].map(({ name, role, status }) => (
                    <tr key={name} className="border-b border-slate-50 last:border-b-0">
                      <td className="px-5 py-3.5 text-[13px] font-medium text-slate-900">{name}</td>
                      <td className="px-5 py-3.5 text-[13px] text-slate-600">{role}</td>
                      <td className="px-5 py-3.5">
                        <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-600">{status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}
    </AdminLayout>
  );
};

export default AdminSettings;
