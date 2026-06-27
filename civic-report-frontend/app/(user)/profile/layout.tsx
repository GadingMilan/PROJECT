// app/(user)/profile/layout.tsx

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import UserNavbar from "@/components/layout/user-navbar";
import { ShieldCheck, Camera } from "lucide-react";

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  avatar?: string;
}

export default function ProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);

  const loadUser = () => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  };

  useEffect(() => {
    loadUser();

    // Listen for custom events to sync layout dynamically
    window.addEventListener("profile_updated", loadUser);
    return () => {
      window.removeEventListener("profile_updated", loadUser);
    };
  }, []);

  const handleAvatarClick = () => {
    document.getElementById("avatar-upload-input")?.click();
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    const formData = new FormData();
    formData.append("avatar", file);

    try {
      setLoading(true);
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

      // Update local storage
      localStorage.setItem("user", JSON.stringify(data.user));

      // Trigger custom event to notify user-navbar and other parts to reload user info
      window.dispatchEvent(new Event("profile_updated"));

      alert("Foto profil diperbarui!");
    } catch (error) {
      console.error(error);
      alert("Gagal mengunggah file");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f8fafc] pb-10">
      <UserNavbar />

      <section className="mx-auto max-w-7xl px-6 py-10">
        {/* Header */}
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
            Manajemen Akun
          </p>

          <h1 className="mt-4 text-5xl font-black tracking-tight text-slate-900">
            Profil Saya
          </h1>

          <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-500">
            Kelola informasi pribadi, preferensi keamanan, dan pengaturan akun sipil Anda.
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[350px_1fr]">
          {/* Sidebar */}
          <aside className="h-fit rounded-[36px] border border-slate-200 bg-white p-8 shadow-sm">
            {/* Profile */}
            <div className="flex flex-col items-center text-center">
              <div className="relative">
                {user?.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="h-32 w-32 rounded-full object-cover shadow-xl"
                  />
                ) : (
                  <div className="flex h-32 w-32 items-center justify-center rounded-full bg-slate-900 text-5xl font-black text-white shadow-xl">
                    {user?.name?.charAt(0) ?? "W"}
                  </div>
                )}

                <input
                  type="file"
                  id="avatar-upload-input"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                />

                <button
                  onClick={handleAvatarClick}
                  disabled={loading}
                  className="absolute bottom-0 right-0 flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-lg transition hover:scale-105 cursor-pointer"
                >
                  <Camera size={18} />
                </button>
              </div>

              <h2 className="mt-6 text-3xl font-black text-slate-900">
                {user?.name ?? "Tamu"}
              </h2>

              <p className="mt-2 text-slate-500">
                {user?.role === "admin" ? "Anggota Panel Admin" : "Warga Terverifikasi"}
              </p>

              <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-green-100 px-4 py-2 text-sm font-semibold text-green-700">
                <ShieldCheck size={16} />
                Akun Terverifikasi
              </div>
            </div>

            {/* Menu */}
            <div className="mt-10 space-y-3">
              <Link href="/profile">
                <button
                  className={`w-full rounded-2xl px-5 py-4 text-left font-semibold transition cursor-pointer ${
                    pathname === "/profile"
                      ? "bg-slate-900 text-white"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  Informasi Pribadi
                </button>
              </Link>

              <Link href="/profile/security-settings">
                <button
                  className={`w-full rounded-2xl px-5 py-4 text-left font-semibold transition cursor-pointer ${
                    pathname === "/profile/security-settings"
                      ? "bg-slate-900 text-white"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  Pengaturan Keamanan
                </button>
              </Link>

              <Link href="/profile/linked-accounts">
                <button
                  className={`w-full rounded-2xl px-5 py-4 text-left font-semibold transition cursor-pointer ${
                    pathname === "/profile/linked-accounts"
                      ? "bg-slate-900 text-white"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  Akun Terhubung
                </button>
              </Link>

              <button
                onClick={() => {
                  localStorage.clear();
                  window.location.href = "/login";
                }}
                className="w-full rounded-2xl px-5 py-4 text-left font-medium text-red-600 transition hover:bg-red-50 cursor-pointer"
              >
                Keluar
              </button>
            </div>
          </aside>

          {/* Content */}
          <div className="space-y-8">
            {children}
          </div>
        </div>
      </section>
    </main>
  );
}