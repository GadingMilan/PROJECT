// app/(superadmin)/super-admin/profile/page.tsx

"use client";

import { useState, useEffect, useRef } from "react";
import {
  ShieldCheck,
  User2,
  Mail,
  Phone,
  MapPinned,
  Camera,
  LockKeyhole,
  BellRing,
  BadgeCheck,
  ArrowRight,
  Activity,
  Server,
  Globe,
} from "lucide-react";

export default function SuperAdminProfilePage() {
  const [activeTab, setActiveTab] = useState<"personal" | "security">("personal");
  const [user, setUser] = useState<any>(null);

  // Personal Info Form State
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [headquarters, setHeadquarters] = useState("");
  const [avatar, setAvatar] = useState("");

  // Security Form State
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const loadUser = () => {
      const stored = localStorage.getItem("user");
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          setUser(parsed);
          setName(parsed.name || "");
          setEmail(parsed.email || "");
          setPhone(parsed.phone || "");
          setHeadquarters(parsed.headquarters || "");
          setAvatar(parsed.avatar || "");
        } catch (e) {
          console.error("Error loading user profile:", e);
        }
      }
    };
    loadUser();
  }, []);

  const handleSaveChanges = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/superadmin/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name, phone, headquarters }),
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem("user", JSON.stringify(data.user));
        setUser(data.user);
        window.dispatchEvent(new Event("user-updated"));
        alert("Profile updated successfully!");
      } else {
        alert(data.message || "Failed to update profile");
      }
    } catch (e) {
      console.error("Error updating profile:", e);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("avatar", file);

    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/auth/upload-avatar", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem("user", JSON.stringify(data.user));
        setUser(data.user);
        setAvatar(data.user.avatar);
        window.dispatchEvent(new Event("user-updated"));
        alert("Avatar uploaded successfully!");
      } else {
        alert(data.message || "Failed to upload avatar");
      }
    } catch (err) {
      console.error("Error uploading avatar:", err);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");

    if (!password) {
      setPasswordError("Password is required");
      return;
    }
    if (password !== confirmPassword) {
      setPasswordError("Passwords do not match");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/superadmin/change-password", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        setPasswordSuccess("Password updated successfully!");
        setPassword("");
        setConfirmPassword("");
      } else {
        const data = await res.json();
        setPasswordError(data.message || "Failed to update password");
      }
    } catch (err) {
      console.error("Error changing password:", err);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/login";
  };

  return (
    <section className="mx-auto max-w-7xl">
      {/* HEADER */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-500">
          Super Administrator
        </p>

        <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-900">
          Profile Settings
        </h1>

        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">
          Manage your super admin account, security preferences,
          platform access permissions, and system integrations.
        </p>
      </div>

      {/* GRID */}
      <div className="mt-6 grid gap-4 xl:grid-cols-[280px_1fr]">
        {/* SIDEBAR */}
        <aside className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          {/* PROFILE */}
          <div className="flex flex-col items-center text-center">
            <div className="relative">
              {avatar ? (
                <img
                  src={avatar}
                  alt={name}
                  className="h-24 w-24 rounded-full object-cover shadow-md border border-slate-200"
                />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 text-3xl font-black text-white shadow-md">
                  {name ? name.charAt(0).toUpperCase() : "S"}
                </div>
              )}

              <input
                type="file"
                ref={fileInputRef}
                onChange={handleAvatarUpload}
                accept="image/*"
                className="hidden"
              />

              <button
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-0.5 right-0.5 flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-md hover:bg-slate-50 transition"
              >
                <Camera size={14} />
              </button>
            </div>

            <h2 className="mt-4 text-xl font-bold text-slate-900 leading-tight">
              {name || "Super Admin"}
            </h2>

            <p className="text-xs text-slate-500 mt-1">
              Full Municipality Access
            </p>

            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-3 py-1.5 text-xs font-bold text-indigo-700">
              <ShieldCheck size={14} />
              Verified Super Admin
            </div>
          </div>

          {/* MENU */}
          <div className="mt-6 space-y-2">
            <button
              onClick={() => setActiveTab("personal")}
              className={`w-full rounded-xl px-4 py-2.5 text-left text-xs font-semibold transition ${
                activeTab === "personal"
                  ? "bg-slate-900 text-white shadow-md"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              Personal Information
            </button>

            <button
              onClick={() => setActiveTab("security")}
              className={`flex w-full items-center justify-between rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                activeTab === "security"
                  ? "bg-slate-900 text-white shadow-md"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              Security Settings
              <ArrowRight size={14} />
            </button>

            <button
              onClick={handleLogout}
              className="w-full rounded-xl px-4 py-2.5 text-left text-xs font-medium text-red-600 transition hover:bg-red-50"
            >
              Logout
            </button>
          </div>

          {/* STATUS */}
          <div className="mt-6 rounded-xl bg-gradient-to-br from-slate-900 to-slate-800 p-4 text-white shadow-md">
            <div className="flex items-center gap-2">
              <div className="rounded-xl bg-white/10 p-2">
                <Activity size={18} />
              </div>

              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-slate-400">
                  System Status
                </p>

                <h3 className="text-base font-black">
                  Stable
                </h3>
              </div>
            </div>

            <div className="mt-4 space-y-2">
              {[
                "Realtime Monitoring Active",
                "Database Connected",
                "Cloud Services Online",
              ].map((item, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between rounded-xl bg-white/5 px-3 py-2 text-[10px]"
                >
                  <span>
                    {item}
                  </span>

                  <BadgeCheck
                    size={14}
                    className="text-green-400"
                  />
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* MAIN PANEL */}
        <div className="space-y-4">
          {activeTab === "personal" ? (
            /* PERSONAL INFO TAB */
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm animate-in fade-in duration-200">
              <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Personal Information
                  </h2>

                  <p className="text-xs text-slate-500 mt-1">
                    Update and manage your administrator profile info.
                  </p>
                </div>

                <button
                  onClick={handleSaveChanges}
                  className="rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-md transition hover:bg-slate-800 self-start xl:self-auto"
                >
                  Save Changes
                </button>
              </div>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {/* NAME */}
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-700">
                    Full Name
                  </label>

                  <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 px-4 py-2.5 bg-slate-50">
                    <User2
                      size={16}
                      className="text-slate-400"
                    />

                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-transparent outline-none text-xs text-slate-800"
                    />
                  </div>
                </div>

                {/* EMAIL (Read-only as it's the login key) */}
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-700">
                    Email Address
                  </label>

                  <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 px-4 py-2.5 bg-slate-100 opacity-60">
                    <Mail
                      size={16}
                      className="text-slate-400"
                    />

                    <input
                      type="email"
                      value={email}
                      disabled
                      className="w-full bg-transparent outline-none text-xs text-slate-500 cursor-not-allowed"
                    />
                  </div>
                </div>

                {/* PHONE */}
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-700">
                    Phone Number
                  </label>

                  <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 px-4 py-2.5 bg-slate-50">
                    <Phone
                      size={16}
                      className="text-slate-400"
                    />

                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-transparent outline-none text-xs text-slate-800"
                    />
                  </div>
                </div>

                {/* HEADQUARTERS */}
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-700">
                    Headquarters
                  </label>

                  <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 px-4 py-2.5 bg-slate-50">
                    <MapPinned
                      size={16}
                      className="text-slate-400"
                    />

                    <input
                      type="text"
                      value={headquarters}
                      onChange={(e) => setHeadquarters(e.target.value)}
                      className="w-full bg-transparent outline-none text-xs text-slate-800"
                    />
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* SECURITY SETTINGS TAB */
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm animate-in fade-in duration-200">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Security Settings
                </h2>

                <p className="text-xs text-slate-500 mt-1">
                  Change your administrator password to maintain platform security.
                </p>
              </div>

              {passwordError && (
                <div className="mt-4 rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-655 text-red-600">
                  {passwordError}
                </div>
              )}

              {passwordSuccess && (
                <div className="mt-4 rounded-xl bg-green-50 p-3 text-xs font-semibold text-green-655 text-green-600">
                  {passwordSuccess}
                </div>
              )}

              <form onSubmit={handleChangePassword} className="mt-4 space-y-4 max-w-xl">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-700">
                    New Password
                  </label>

                  <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 px-4 py-2.5 bg-slate-50">
                    <LockKeyhole
                      size={16}
                      className="text-slate-400"
                    />

                    <input
                      type="password"
                      placeholder="Enter new password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-transparent outline-none text-xs text-slate-800"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-700">
                    Confirm New Password
                  </label>

                  <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 px-4 py-2.5 bg-slate-50">
                    <LockKeyhole
                      size={16}
                      className="text-slate-400"
                    />

                    <input
                      type="password"
                      placeholder="Confirm new password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full bg-transparent outline-none text-xs text-slate-800"
                      required
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    className="rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-md transition hover:bg-slate-800"
                  >
                    Update Password
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* SYSTEM ACCESS */}
          <div className="grid gap-4 xl:grid-cols-2">
            {/* ACCESS */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-indigo-600 p-2.5 text-white">
                  <LockKeyhole size={20} />
                </div>

                <div>
                  <h2 className="text-base font-bold text-slate-900 leading-tight">
                    Security Access
                  </h2>

                  <p className="text-[10px] text-slate-500 mt-0.5">
                    Platform access permissions.
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-2">
                {[
                  "Full System Control",
                  "Admin Management Access",
                  "Realtime Monitoring",
                  "User Management Control",
                ].map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-2.5 text-xs"
                  >
                    <span className="font-medium text-slate-700">
                      {item}
                    </span>

                    <ShieldCheck
                      size={16}
                      className="text-green-500"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* SERVER */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-slate-900 p-2.5 text-white">
                  <Server size={20} />
                </div>

                <div>
                  <h2 className="text-base font-bold text-slate-900 leading-tight">
                    Platform Services
                  </h2>

                  <p className="text-[10px] text-slate-500 mt-0.5">
                    Connected infrastructure services.
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-2">
                {[
                  "Cloud Database",
                  "Realtime API",
                  "Notification Service",
                  "Global Monitoring",
                ].map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-2.5 text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <Globe
                        size={16}
                        className="text-slate-500"
                      />

                      <span className="font-medium text-slate-700">
                        {item}
                      </span>
                    </div>

                    <div className="h-2 w-2 rounded-full bg-green-500" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ALERT SETTINGS */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-orange-500 p-2.5 text-white">
                <BellRing size={20} />
              </div>

              <div>
                <h2 className="text-base font-bold text-slate-900 leading-tight">
                  Alert Preferences
                </h2>

                <p className="text-[10px] text-slate-500 mt-0.5">
                  Configure platform and municipality alerts.
                </p>
              </div>
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {[
                "Realtime Emergency Alerts",
                "Admin Activity Notifications",
                "Daily Analytics Reports",
                "Security Incident Monitoring",
              ].map((item, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-2.5 text-xs"
                >
                  <span className="font-semibold text-slate-700">
                    {item}
                  </span>

                  <div className="flex h-5 w-9 items-center rounded-full bg-green-500 px-0.5">
                    <div className="ml-auto h-5 w-5 rounded-full bg-white" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}