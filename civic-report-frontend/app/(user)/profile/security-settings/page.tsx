// app/(user)/profile/security-settings/page.tsx


import {
  ShieldCheck,
  LockKeyhole,
  Smartphone,
  KeyRound,
  Eye,
} from "lucide-react";

export default function SecuritySettingsPage() {
  return (
    <main className="min-h-screen bg-[#f8fafc] pb-10">

      <section className="mx-auto max-w-6xl px-6 py-10">
        {/* Header */}
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
            Keamanan Akun
          </p>

          <h1 className="mt-4 text-5xl font-black tracking-tight text-slate-900">
            Pengaturan Keamanan
          </h1>

          <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-500">
            Kelola kata sandi akun, autentikasi, dan preferensi keamanan Anda.
          </p>
        </div>

        {/* Cards */}
        <div className="mt-10 grid gap-8">
          {/* Password */}
          <div className="rounded-[36px] border border-slate-200 bg-white p-8 shadow-sm">
            <div className="flex items-start justify-between gap-6">
              <div className="flex gap-5">
                <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-slate-900 text-white">
                  <LockKeyhole size={28} />
                </div>

                <div>
                  <h2 className="text-3xl font-black text-slate-900">
                    Kata Sandi
                  </h2>

                  <p className="mt-3 leading-7 text-slate-500">
                    Perbarui kata sandi akun Anda secara berkala agar akun tetap aman.
                  </p>
                </div>
              </div>

              <button className="rounded-2xl bg-slate-900 px-6 py-4 font-semibold text-white shadow-lg cursor-pointer">
                Ubah Kata Sandi
              </button>
            </div>

            <div className="mt-8 grid gap-5 md:grid-cols-2">
              <input
                type="password"
                placeholder="Kata Sandi Saat Ini"
                className="rounded-2xl border border-slate-200 px-5 py-4 outline-none"
              />

              <input
                type="password"
                placeholder="Kata Sandi Baru"
                className="rounded-2xl border border-slate-200 px-5 py-4 outline-none"
              />
            </div>
          </div>

          {/* 2FA */}
          <div className="rounded-[36px] border border-slate-200 bg-white p-8 shadow-sm">
            <div className="flex items-start justify-between gap-6">
              <div className="flex gap-5">
                <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-blue-600 text-white">
                  <Smartphone size={28} />
                </div>

                <div>
                  <h2 className="text-3xl font-black text-slate-900">
                    Autentikasi Dua Faktor
                  </h2>

                  <p className="mt-3 leading-7 text-slate-500">
                    Tambahkan lapisan keamanan ekstra menggunakan verifikasi email atau aplikasi autentikator.
                  </p>
                </div>
              </div>

              <button className="rounded-2xl border border-slate-200 bg-white px-6 py-4 font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer">
                Aktifkan
              </button>
            </div>
          </div>

          {/* Sessions */}
          <div className="rounded-[36px] border border-slate-200 bg-white p-8 shadow-sm">
            <div className="flex items-start justify-between gap-6">
              <div className="flex gap-5">
                <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-emerald-600 text-white">
                  <ShieldCheck size={28} />
                </div>

                <div>
                  <h2 className="text-3xl font-black text-slate-900">
                    Sesi Aktif
                  </h2>

                  <p className="mt-3 leading-7 text-slate-500">
                    Perangkat yang saat ini masuk ke akun Anda.
                  </p>
                </div>
              </div>

              <button className="rounded-2xl border border-red-200 bg-red-50 px-6 py-4 font-semibold text-red-600 hover:bg-red-100 cursor-pointer">
                Keluar dari Semua Sesi
              </button>
            </div>

            <div className="mt-8 rounded-3xl border border-slate-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Windows • Chrome Browser
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Jakarta, Indonesia • Aktif Sekarang
                  </p>
                </div>

                <div className="rounded-full bg-green-100 px-4 py-2 text-sm font-semibold text-green-700">
                  Perangkat Saat Ini
                </div>
              </div>
            </div>
          </div>

          {/* API Keys */}
          <div className="rounded-[36px] border border-slate-200 bg-white p-8 shadow-sm">
            <div className="flex items-start justify-between gap-6">
              <div className="flex gap-5">
                <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-violet-600 text-white">
                  <KeyRound size={28} />
                </div>

                <div>
                  <h2 className="text-3xl font-black text-slate-900">
                    Akses API
                  </h2>

                  <p className="mt-3 leading-7 text-slate-500">
                    Buat token aman untuk integrasi pihak ketiga.
                  </p>
                </div>
              </div>

              <button className="rounded-2xl bg-slate-900 px-6 py-4 font-semibold text-white shadow-lg cursor-pointer">
                Buat Token
              </button>
            </div>

            <div className="mt-8 flex items-center justify-between rounded-3xl border border-slate-200 p-6">
              <div>
                <p className="text-sm text-slate-500">
                  Token API Aktif
                </p>

                <h3 className="mt-2 text-lg font-bold text-slate-900">
                  sk_live_xxxxxxxxxxxxxxxxx
                </h3>
              </div>

              <button className="rounded-2xl border border-slate-200 bg-white p-4 hover:bg-slate-100 cursor-pointer">
                <Eye size={20} />
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}