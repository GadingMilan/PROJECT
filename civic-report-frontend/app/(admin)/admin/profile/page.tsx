// app/(admin)/admin/profile/page.tsx

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  Camera,
  Mail,
  Phone,
  ShieldCheck,
  MapPinned,
  LockKeyhole,
  Link2,
  ChevronRight,
  User2,
  BadgeCheck,
  Bell,
} from "lucide-react";

export default function AdminProfilePage() {
  const [user, setUser] = useState<any>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const loadAdmin = () => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      setName(parsedUser.name || "");
      setPhone(parsedUser.phone || "");
      setAddress(parsedUser.address || "");
    }
  };

  useEffect(() => {
    loadAdmin();
    window.addEventListener("profile_updated", loadAdmin);
    return () => {
      window.removeEventListener("profile_updated", loadAdmin);
    };
  }, []);

  const handleSave = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      const response = await fetch("http://localhost:5000/api/auth/update-profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          email: user.email,
          name,
          phone,
          address,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        alert(data.message || "Gagal memperbarui profil");
        return;
      }

      // Update state and localStorage
      localStorage.setItem("user", JSON.stringify(data.user));
      setUser(data.user);

      // Trigger custom event to notify Navbar dynamically
      window.dispatchEvent(new Event("profile_updated"));

      alert("Profil admin berhasil diperbarui!");
    } catch (error) {
      console.error(error);
      alert("Gagal menyimpan perubahan profil");
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarClick = () => {
    document.getElementById("admin-avatar-input")?.click();
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    const formData = new FormData();
    formData.append("avatar", file);

    try {
      setUploading(true);
      const token = localStorage.getItem("token");

      const response = await fetch("http://localhost:5000/api/auth/upload-avatar", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) {
        alert(data.message || "Gagal mengunggah foto profil");
        return;
      }

      // Update local storage and dispatch event
      localStorage.setItem("user", JSON.stringify(data.user));
      window.dispatchEvent(new Event("profile_updated"));

      alert("Foto profil admin berhasil diperbarui!");
    } catch (error) {
      console.error(error);
      alert("Gagal mengunggah foto profil");
    } finally {
      setUploading(false);
    }
  };

  return (
    <main className="min-h-screen">
      {/* HEADER */}
      <section className="rounded-[40px] border border-slate-200 bg-white p-10 shadow-sm">
        <div className="flex flex-col gap-10 xl:flex-row xl:items-center xl:justify-between">
          {/* LEFT */}
          <div className="flex flex-col gap-8 md:flex-row md:items-center">
            {/* Avatar */}
            <div className="relative">
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="h-40 w-40 rounded-full object-cover shadow-2xl border"
                />
              ) : (
                <div className="flex h-40 w-40 items-center justify-center rounded-full bg-gradient-to-br from-slate-900 to-slate-700 text-6xl font-black text-white shadow-2xl">
                  {user?.name?.charAt(0) || "A"}
                </div>
              )}

              <input
                type="file"
                id="admin-avatar-input"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />

              <button
                onClick={handleAvatarClick}
                disabled={uploading}
                className="absolute bottom-2 right-2 flex h-14 w-14 items-center justify-center rounded-full border-4 border-white bg-white shadow-xl transition hover:scale-105 cursor-pointer"
              >
                <Camera size={20} />
              </button>
            </div>

            {/* Info */}
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-5xl font-black tracking-tight text-slate-900">
                  {user?.name || "Pengguna Admin"}
                </h1>

                <div className="inline-flex items-center gap-2 rounded-full bg-green-100 px-4 py-2 text-sm font-bold text-green-700">
                  <BadgeCheck size={16} />
                  Admin Terverifikasi
                </div>
              </div>

              <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-500">
                Kelola sistem kotamadya, laporan warga, pemantauan real-time, dan pengaturan administrasi publik.
              </p>

              {/* Stats */}
              <div className="mt-8 flex flex-wrap gap-4">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4">
                  <p className="text-sm font-semibold text-slate-400">
                    Peran / Role
                  </p>

                  <h3 className="mt-1 text-lg font-black text-slate-900 capitalize">
                    {user?.role === "admin" ? "Admin" : user?.role === "superadmin" ? "Super Admin" : user?.role || "Administrator"}
                  </h3>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT ACTION */}
          <div className="flex flex-col gap-4">
            <button
              onClick={handleSave}
              disabled={loading}
              className="rounded-2xl bg-slate-900 px-7 py-4 font-semibold text-white shadow-xl transition hover:bg-slate-800 cursor-pointer disabled:opacity-50"
            >
              {loading ? "Menyimpan..." : "Simpan Perubahan"}
            </button>

            <button
              onClick={() => {
                localStorage.clear();
                window.location.href = "/login";
              }}
              className="rounded-2xl border border-red-200 bg-red-50 px-7 py-4 font-semibold text-red-600 transition hover:bg-red-100 cursor-pointer"
            >
              Keluar Akun
            </button>
          </div>
        </div>
      </section>

      {/* CONTENT */}
      <section className="mt-8 grid gap-8 xl:grid-cols-[1fr_380px]">
        {/* LEFT */}
        <div className="space-y-8">
          {/* PERSONAL INFO */}
          <div className="rounded-[36px] border border-slate-200 bg-white p-8 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
                  Detail Administrator
                </p>

                <h2 className="mt-3 text-4xl font-black text-slate-900">
                  Informasi Pribadi
                </h2>
              </div>

              <div className="rounded-2xl bg-slate-900 p-4 text-white">
                <User2 size={28} />
              </div>
            </div>

            {/* FORM */}
            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {/* NAME */}
              <div>
                <label className="mb-3 block text-sm font-semibold text-slate-700">
                  Nama Lengkap
                </label>

                <div className="flex items-center gap-3 rounded-2xl border border-slate-200 px-5 py-4 transition focus-within:border-slate-900">
                  <User2 size={20} className="text-slate-400" />

                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-transparent outline-none font-semibold text-slate-700"
                  />
                </div>
              </div>

              {/* EMAIL */}
              <div>
                <label className="mb-3 block text-sm font-semibold text-slate-700">
                  Alamat Email
                </label>

                <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-100 px-5 py-4 transition focus-within:border-slate-900">
                  <Mail size={20} className="text-slate-400" />

                  <input
                    type="email"
                    disabled
                    value={user?.email || ""}
                    className="w-full bg-transparent outline-none font-semibold text-slate-500 cursor-not-allowed"
                  />
                </div>
              </div>

              {/* PHONE */}
              <div>
                <label className="mb-3 block text-sm font-semibold text-slate-700">
                  Nomor Telepon
                </label>

                <div className="flex items-center gap-3 rounded-2xl border border-slate-200 px-5 py-4 transition focus-within:border-slate-900">
                  <Phone size={20} className="text-slate-400" />

                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-transparent outline-none font-semibold text-slate-700"
                  />
                </div>
              </div>

              {/* LOCATION */}
              <div>
                <label className="mb-3 block text-sm font-semibold text-slate-700">
                  Alamat Kantor
                </label>

                <div className="flex items-center gap-3 rounded-2xl border border-slate-200 px-5 py-4 transition focus-within:border-slate-900">
                  <MapPinned size={20} className="text-slate-400" />

                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full bg-transparent outline-none font-semibold text-slate-700"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT */}
        <div className="space-y-8">
          {/* STATUS */}
          <div className="rounded-[36px] border border-slate-200 bg-white p-8 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="rounded-2xl bg-green-500 p-4 text-white">
                <ShieldCheck size={28} />
              </div>

              <div>
                <h2 className="text-3xl font-black text-slate-900">
                  Status Akun
                </h2>

                <p className="mt-2 text-slate-500">
                  Verifikasi akun administrator.
                </p>
              </div>
            </div>

            <div className="mt-8 rounded-3xl border border-green-200 bg-green-50 p-6">
              <div className="flex items-center gap-3">
                <div className="h-4 w-4 rounded-full bg-green-500" />

                <h3 className="text-xl font-black text-green-700">
                  Terverifikasi Penuh
                </h3>
              </div>

              <p className="mt-3 leading-7 text-green-700">
                Akun administrator Anda memiliki izin akses kotamadya penuh.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}