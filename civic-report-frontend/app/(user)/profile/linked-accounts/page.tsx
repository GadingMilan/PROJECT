// app/(user)/profile/linked-accounts/page.tsx

import {
  Link2,
  CheckCircle2,
} from "lucide-react";

import {
  FaGithub,
  FaGoogle,
  FaFacebook,
  FaLinkedin,
} from "react-icons/fa";

const linkedAccounts = [
  {
    name: "Google",
    icon: FaGoogle,
    connected: true,
    color: "bg-red-500",
  },
  {
    name: "GitHub",
    icon: FaGithub,
    connected: true,
    color: "bg-slate-900",
  },
  {
    name: "Facebook",
    icon: FaFacebook,
    connected: false,
    color: "bg-blue-600",
  },
  {
    name: "LinkedIn",
    icon: FaLinkedin,
    connected: false,
    color: "bg-sky-600",
  },
];

export default function LinkedAccountsPage() {
  return (
    <main className="min-h-screen bg-[#f8fafc] pb-10">

      <section className="mx-auto max-w-6xl px-6 py-10">
        {/* Header */}
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
            Layanan Terhubung
          </p>

          <h1 className="mt-4 text-5xl font-black tracking-tight text-slate-900">
            Akun Terhubung
          </h1>

          <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-500">
            Hubungkan akun sosial dan eksternal Anda untuk autentikasi dan integrasi yang lebih mudah.
          </p>
        </div>

        {/* Accounts */}
        <div className="mt-10 grid gap-8 md:grid-cols-2">
          {linkedAccounts.map((account) => {
            const Icon = account.icon;

            return (
              <div
                key={account.name}
                className="rounded-[36px] border border-slate-200 bg-white p-8 shadow-sm"
              >
                <div className="flex items-start justify-between gap-6">
                  <div className="flex gap-5">
                    <div
                      className={`flex h-16 w-16 items-center justify-center rounded-3xl text-white ${account.color}`}
                    >
                      <Icon size={30} />
                    </div>

                    <div>
                      <h2 className="text-3xl font-black text-slate-900">
                        {account.name}
                      </h2>

                      <p className="mt-3 leading-7 text-slate-500">
                        Hubungkan akun {account.name} Anda dengan aman.
                      </p>
                    </div>
                  </div>

                  {account.connected ? (
                    <div className="flex items-center gap-2 rounded-full bg-green-100 px-4 py-2 text-sm font-semibold text-green-700">
                      <CheckCircle2 size={16} />
                      Terhubung
                    </div>
                  ) : (
                    <div className="rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-500">
                      Belum Terhubung
                    </div>
                  )}
                </div>

                <div className="mt-8">
                  {account.connected ? (
                    <button className="w-full rounded-2xl border border-red-200 bg-red-50 px-6 py-4 font-semibold text-red-600 hover:bg-red-100 cursor-pointer">
                      Putuskan Sambungan
                    </button>
                  ) : (
                    <button className="flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-6 py-4 font-semibold text-white shadow-lg cursor-pointer">
                      <Link2 size={18} />
                      Hubungkan Akun
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}