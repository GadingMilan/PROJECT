"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import UserNavbar from "@/components/layout/user-navbar";

import {
  MapPinned,
  MessageSquareMore,
  Clock3,
  ArrowRight,
  TrendingUp,
  CheckCircle2,
} from "lucide-react";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState({ active: 0, resolved: 0, pending: 0 });
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);

      // Fetch Stats
      fetch(`http://localhost:5000/api/reports/stats?citizenId=${parsedUser.id}`)
        .then((r) => r.json())
        .then((data) => setStats(data))
        .catch((e) => console.error(e));

      // Fetch Recent Reports
      fetch(`http://localhost:5000/api/reports?citizenId=${parsedUser.id}`)
        .then((r) => r.json())
        .then((data) => {
          setReports(data.slice(0, 4)); // Show recent 4 reports
          setLoading(false);
        })
        .catch((e) => {
          console.error(e);
          setLoading(false);
        });
    }
  }, []);

  return (
    <main className="min-h-screen bg-[#f8fafc] pb-10">
      <UserNavbar />

      <section className="mx-auto max-w-7xl px-6 py-10">
        {/* Hero */}
        <div className="relative overflow-hidden rounded-[40px] bg-gradient-to-br from-slate-900 via-slate-800 to-slate-700 p-10 text-white shadow-2xl">
          <div className="absolute right-[-100px] top-[-100px] h-[250px] w-[250px] rounded-full bg-white/10 blur-3xl" />

          <div className="relative max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-300">
              Dashboard Warga
            </p>

            <h1 className="mt-5 text-6xl font-black leading-tight tracking-tight">
              Selamat datang kembali, {user?.name || "Tamu"}.
            </h1>

            <p className="mt-6 text-lg leading-8 text-slate-300">
              Pantau laporan infrastruktur dan masalah publik yang terjadi di sekitar kota Anda secara real-time.
            </p>

            <button
              onClick={() => router.push("/my-reports")}
              className="mt-8 flex items-center gap-2 rounded-2xl bg-white px-7 py-4 font-semibold text-slate-900 shadow-xl transition hover:scale-[1.02] cursor-pointer"
            >
              Buat Laporan Baru
              <ArrowRight size={18} />
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <div className="rounded-[32px] border border-slate-200 bg-white p-7 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">
                  Laporan Aktif
                </p>

                <h2 className="mt-4 text-5xl font-black text-slate-900">
                  {stats.active}
                </h2>
              </div>

              <div className="rounded-2xl bg-blue-100 p-4 text-blue-700">
                <TrendingUp size={28} />
              </div>
            </div>
          </div>

          <div className="rounded-[32px] border border-slate-200 bg-white p-7 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">
                  Laporan Selesai
                </p>

                <h2 className="mt-4 text-5xl font-black text-slate-900">
                  {stats.resolved}
                </h2>
              </div>

              <div className="rounded-2xl bg-green-100 p-4 text-green-700">
                <CheckCircle2 size={28} />
              </div>
            </div>
          </div>

          <div className="rounded-[32px] border border-slate-200 bg-white p-7 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">
                  Menunggu Peninjauan
                </p>

                <h2 className="mt-4 text-5xl font-black text-slate-900">
                  {stats.pending}
                </h2>
              </div>

              <div className="rounded-2xl bg-yellow-100 p-4 text-yellow-700">
                <Clock3 size={28} />
              </div>
            </div>
          </div>
        </div>

        {/* Recent Reports */}
        <div className="mt-12">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-4xl font-black tracking-tight text-slate-900">
                Laporan Terbaru
              </h2>

              <p className="mt-3 text-lg text-slate-500">
                Keluhan infrastruktur dan publik terbaru yang Anda ajukan.
              </p>
            </div>

            <button
              onClick={() => router.push("/my-reports")}
              className="rounded-2xl border border-slate-200 bg-white px-6 py-4 font-medium text-slate-700 shadow-sm hover:bg-slate-100 cursor-pointer"
            >
              Lihat Semua
            </button>
          </div>

          {loading ? (
            <div className="mt-10 text-center py-10 text-slate-500 font-semibold">
              Memuat laporan terbaru...
            </div>
          ) : reports.length === 0 ? (
            <div className="mt-10 text-center py-16 rounded-[36px] border border-dashed border-slate-200 bg-white text-slate-400 font-semibold">
              Belum ada laporan yang diajukan.
            </div>
          ) : (
            <div className="mt-10 grid gap-8 lg:grid-cols-2">
              {reports.map((report) => (
                <div
                  key={report.id}
                  className="overflow-hidden rounded-[36px] border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl"
                >
                  {/* Image */}
                  <div className="relative h-[260px] overflow-hidden bg-slate-100">
                    {report.image ? (
                      <img
                        src={report.image}
                        alt={report.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center text-slate-400 bg-slate-100">
                        <MapPinned size={48} />
                      </div>
                    )}

                    <div className="absolute right-5 top-5 rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-900 shadow-lg">
                      {report.status === "Approved" ? "Disetujui" : report.status === "Pending" ? "Tertunda" : "Ditolak"}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-7">
                    <div className="flex items-center gap-4">
                      {user?.avatar ? (
                        <img
                          src={user.avatar}
                          alt={report.citizenName}
                          className="h-14 w-14 rounded-full object-cover shadow-sm"
                        />
                      ) : (
                        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-900 text-lg font-bold text-white uppercase shadow-sm">
                          {report.citizenName?.charAt(0) || "U"}
                        </div>
                      )}

                      <div>
                        <h3 className="font-bold text-slate-900">
                          {report.citizenName}
                        </h3>

                        <p className="text-sm text-slate-500">
                          Pelapor
                        </p>
                      </div>
                    </div>

                    <h2 className="mt-6 text-3xl font-black leading-tight text-slate-900">
                      {report.title}
                    </h2>

                    <p className="mt-4 leading-8 text-slate-500 line-clamp-3">
                      {report.description}
                    </p>

                    <div className="mt-6 flex flex-wrap items-center gap-5 text-sm text-slate-500">
                      <div className="flex items-center gap-2">
                        <MapPinned size={16} />
                        {report.location}
                      </div>

                      <div className="flex items-center gap-2">
                        <Clock3 size={16} />
                        {new Date(report.createdAt).toLocaleDateString()}
                      </div>
                    </div>

                    <div className="mt-8 flex items-center justify-between">
                      <p className="text-sm font-medium text-slate-400">
                        {report.id}
                      </p>

                      <button
                        onClick={() => router.push("/my-reports")}
                        className="rounded-2xl bg-slate-900 px-5 py-3 font-semibold text-white shadow-lg cursor-pointer"
                      >
                        Lihat Detail
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}