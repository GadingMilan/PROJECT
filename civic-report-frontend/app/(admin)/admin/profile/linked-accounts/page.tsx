// app/(admin)/admin/profile/linked-accounts/page.tsx

"use client";

import Link from "next/link";
import { FaGithub, FaGoogle } from "react-icons/fa";

import {
  ArrowLeft,
  Mail,
  Link2,
} from "lucide-react";

export default function AdminLinkedAccountsPage() {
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
          Layanan Terhubung
        </p>

        <h1 className="mt-4 text-5xl font-black tracking-tight text-slate-900">
          Akun Terhubung
        </h1>

        <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-500">
          Kelola layanan eksternal yang terhubung dengan akun administrator Anda.
        </p>
      </div>

      {/* Accounts */}
      <div className="space-y-6">
        {/* Google */}
        <div className="flex items-center justify-between rounded-[32px] border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex items-center gap-5">
            <div className="rounded-3xl bg-slate-100 p-5">
              <FaGoogle className="text-red-500" size={32} />
            </div>

            <div>
              <h2 className="text-2xl font-black text-slate-900">
                Akun Google
              </h2>

              <p className="mt-2 text-slate-500">
                admin@gmail.com terhubung
              </p>
            </div>
          </div>

          <button className="rounded-2xl border border-red-200 bg-red-50 px-6 py-3 font-semibold text-red-600 transition hover:bg-red-100 cursor-pointer">
            Putuskan
          </button>
        </div>

        {/* GitHub */}
        <div className="flex items-center justify-between rounded-[32px] border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex items-center gap-5">
            <div className="rounded-3xl bg-slate-100 p-5">
              <FaGithub size={32} />
            </div>

            <div>
              <h2 className="text-2xl font-black text-slate-900">
                GitHub
              </h2>

              <p className="mt-2 text-slate-500">
                Tidak ada akun GitHub yang terhubung
              </p>
            </div>
          </div>

          <button className="rounded-2xl bg-slate-900 px-6 py-3 font-semibold text-white shadow-lg transition hover:bg-slate-800 cursor-pointer">
            Hubungkan
          </button>
        </div>

        {/* Email */}
        <div className="flex items-center justify-between rounded-[32px] border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex items-center gap-5">
            <div className="rounded-3xl bg-slate-100 p-5">
              <Mail size={32} />
            </div>

            <div>
              <h2 className="text-2xl font-black text-slate-900">
                Email Pemulihan
              </h2>

              <p className="mt-2 text-slate-500">
                admin-recovery@gmail.com
              </p>
            </div>
          </div>

          <button className="rounded-2xl border border-slate-200 bg-white px-6 py-3 font-semibold text-slate-700 transition hover:bg-slate-100 cursor-pointer">
            Ubah Email
          </button>
        </div>

        {/* API */}
        <div className="flex items-center justify-between rounded-[32px] border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex items-center gap-5">
            <div className="rounded-3xl bg-slate-100 p-5">
              <Link2 size={32} />
            </div>

            <div>
              <h2 className="text-2xl font-black text-slate-900">
                Integrasi Eksternal
              </h2>

              <p className="mt-2 text-slate-500">
                Integrasi sistem kotamadya
              </p>
            </div>
          </div>

          <button className="rounded-2xl bg-slate-900 px-6 py-3 font-semibold text-white shadow-lg transition hover:bg-slate-800 cursor-pointer">
            Kelola
          </button>
        </div>
      </div>
    </main>
  );
}