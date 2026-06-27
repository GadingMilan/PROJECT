// app/(admin)/admin/profile/security-settings/page.tsx

"use client";

import Link from "next/link";

import {
  ArrowLeft,
  LockKeyhole,
  ShieldCheck,
  Smartphone,
  KeyRound,
} from "lucide-react";

export default function AdminSecuritySettingsPage() {
  return (
    <main className="space-y-8">
      {/* Back */}
      <Link
        href="/admin/profile"
        className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 font-semibold text-slate-700 shadow-sm transition hover:bg-slate-100 cursor-pointer"
      >
        <ArrowLeft size={18} />
        Kembali ke Profil
      </Link>

      {/* Header */}
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
          Keamanan Admin
        </p>

        <h1 className="mt-4 text-5xl font-black tracking-tight text-slate-900">
          Pengaturan Keamanan
        </h1>

        <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-500">
          Kelola perlindungan kata sandi, autentikasi, dan preferensi keamanan akun.
        </p>
      </div>

      {/* Password */}
      <div className="rounded-[32px] border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="rounded-2xl bg-slate-900 p-4 text-white">
            <LockKeyhole size={28} />
          </div>

          <div>
            <h2 className="text-3xl font-black text-slate-900">
              Ubah Kata Sandi
            </h2>

            <p className="mt-2 text-slate-500">
              Perbarui kata sandi administrator Anda.
            </p>
          </div>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <input
            type="password"
            placeholder="Kata Sandi Saat Ini"
            className="rounded-2xl border border-slate-200 px-5 py-4 outline-none transition focus:border-slate-900"
          />

          <input
            type="password"
            placeholder="Kata Sandi Baru"
            className="rounded-2xl border border-slate-200 px-5 py-4 outline-none transition focus:border-slate-900"
          />

          <input
            type="password"
            placeholder="Konfirmasi Kata Sandi Baru"
            className="rounded-2xl border border-slate-200 px-5 py-4 outline-none transition focus:border-slate-900 md:col-span-2"
          />
        </div>

        <button className="mt-8 rounded-2xl bg-slate-900 px-7 py-4 font-semibold text-white shadow-xl transition hover:bg-slate-800 cursor-pointer">
          Perbarui Kata Sandi
        </button>
      </div>

      {/* 2FA */}
      <div className="rounded-[32px] border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="rounded-2xl bg-green-500 p-4 text-white">
            <ShieldCheck size={28} />
          </div>

          <div>
            <h2 className="text-3xl font-black text-slate-900">
              Autentikasi Dua Faktor
            </h2>

            <p className="mt-2 text-slate-500">
              Tambahkan lapisan keamanan ekstra.
            </p>
          </div>
        </div>

        <div className="mt-8 flex items-center justify-between rounded-3xl border border-slate-200 p-6">
          <div className="flex items-center gap-4">
            <div className="rounded-2xl bg-slate-100 p-4">
              <Smartphone size={24} />
            </div>

            <div>
              <h3 className="text-xl font-black text-slate-900">
                Aplikasi Autentikator
              </h3>

              <p className="mt-1 text-slate-500">
                Google Authenticator / Authy
              </p>
            </div>
          </div>

          <button className="rounded-2xl bg-slate-900 px-6 py-3 font-semibold text-white cursor-pointer">
            Aktifkan
          </button>
        </div>
      </div>

      {/* API Keys */}
      <div className="rounded-[32px] border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="rounded-2xl bg-blue-500 p-4 text-white">
            <KeyRound size={28} />
          </div>

          <div>
            <h2 className="text-3xl font-black text-slate-900">
              Sesi & Akses
            </h2>

            <p className="mt-2 text-slate-500">
              Kelola sesi admin yang aktif.
            </p>
          </div>
        </div>

        <div className="mt-8 space-y-5">
          {[1, 2].map((item) => (
            <div
              key={item}
              className="flex items-center justify-between rounded-3xl border border-slate-200 p-6"
            >
              <div>
                <h3 className="text-lg font-black text-slate-900">
                  Chrome di Windows
                </h3>

                <p className="mt-1 text-slate-500">
                  Jakarta, Indonesia
                </p>
              </div>

              <button className="rounded-2xl border border-red-200 bg-red-50 px-5 py-3 font-semibold text-red-600 transition hover:bg-red-100 cursor-pointer">
                Keluar dari Sesi
              </button>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}