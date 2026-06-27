// app/(superadmin)/super-admin/dashboard/page.tsx

"use client";

import { useState, useEffect } from "react";
import {
  Activity,
  ShieldCheck,
  Users,
  UserCog,
  TrendingUp,
  CircleDollarSign,
  Server,
  BellRing,
} from "lucide-react";

export default function SuperAdminDashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const user = localStorage.getItem("user");
    if (!token || !user) {
      window.location.href = "/login";
      return;
    }
    const parsed = JSON.parse(user);
    if (parsed.role !== "superadmin") {
      window.location.href = "/login";
      return;
    }

    const fetchStats = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/superadmin/stats", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (response.ok) {
          const data = await response.json();
          setStats(data);
        }
      } catch (err) {
        console.error("Error fetching stats:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <section className="mx-auto max-w-7xl">
      {/* HEADER */}
      <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-500">
            Pusat Kontrol Platform
          </p>

          <h1 className="mt-2 text-4xl font-black tracking-tight text-slate-900">
            Dasbor Super Admin
          </h1>

          <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-500">
            Pantau seluruh platform kotamadya, kelola administrator, pengguna, dan analisis aktivitas sistem secara real-time.
          </p>
        </div>

        <div className="rounded-3xl bg-gradient-to-br from-indigo-600 to-violet-600 p-6 text-white shadow-xl">
          <p className="text-xs uppercase tracking-[0.2em] text-indigo-100">
            Kesehatan Sistem
          </p>

          <h2 className="mt-2 text-4xl font-black">
            {stats?.systemHealth || "99.9%"}
          </h2>

          <p className="mt-2 max-w-sm text-xs text-indigo-100 leading-5">
            Semua layanan platform berjalan normal.
          </p>
        </div>
      </div>

      {/* STATS */}
      <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          {
            title: "Total Pengguna",
            value: stats?.totalUsers?.toLocaleString() || "0",
            icon: Users,
          },
          {
            title: "Total Admin",
            value: stats?.totalAdmins?.toLocaleString() || "0",
            icon: UserCog,
          },
          {
            title: "Laporan Dikirim",
            value: stats?.reportsSubmitted?.toLocaleString() || "0",
            icon: Activity,
          },
          {
            title: "Pertumbuhan Bulanan",
            value: stats?.monthlyGrowth || "+0%",
            icon: TrendingUp,
          },
        ].map((item, index) => {
          const Icon = item.icon;

          return (
            <div
              key={index}
              className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div className="rounded-xl bg-slate-900 p-3 text-white">
                  <Icon size={18} />
                </div>

                <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-bold text-green-700">
                  Langsung
                </span>
              </div>

              <h2 className="mt-5 text-3xl font-black text-slate-900">
                {item.value}
              </h2>

              <p className="mt-2 text-xs text-slate-500 font-semibold">
                {item.title}
              </p>
            </div>
          );
        })}
      </div>

      {/* MAIN GRID */}
      <div className="mt-8 grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        {/* LEFT */}
        <div className="space-y-6">
          {/* SYSTEM ACTIVITY */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                  Pemantauan Real-time
                </p>

                <h2 className="mt-2 text-2xl font-black text-slate-900">
                  Aktivitas Sistem
                </h2>
              </div>

              <div className="flex items-center gap-1.5 rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-700">
                <div className="h-2 w-2 rounded-full bg-green-500" />
                Online
              </div>
            </div>

            <div className="mt-6 space-y-4">
              {(stats?.activities || []).map((activity: any, index: number) => (
                <div
                  key={index}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-2 w-2 rounded-full bg-indigo-500" />

                    <p className="font-semibold text-xs text-slate-700">
                      {activity.text || activity}
                    </p>
                  </div>

                  <span className="text-[10px] text-slate-400 font-semibold">
                    {activity.time || "Baru saja"}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* PERFORMANCE */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-indigo-650 bg-indigo-600 p-3 text-white">
                <CircleDollarSign size={20} />
              </div>

              <div>
                <h2 className="text-2xl font-black text-slate-900">
                  Kinerja Platform
                </h2>

                <p className="text-xs text-slate-500 mt-0.5">
                  Ikhtisar kinerja kotamadya secara real-time.
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {[
                {
                  title: "Sesi Aktif",
                  value: stats?.activeSessions?.toLocaleString() || "0",
                },
                {
                  title: "Laporan Hari Ini",
                  value: stats?.reportsToday?.toLocaleString() || "0",
                },
                {
                  title: "Tingkat Respons",
                  value: stats?.responseRate ? `${stats.responseRate}%` : "0%",
                },
              ].map((item, index) => (
                <div
                  key={index}
                  className="rounded-2xl bg-slate-50 p-4"
                >
                  <h3 className="text-2xl font-black text-slate-900">
                    {item.value}
                  </h3>

                  <p className="text-xs text-slate-500 mt-1 font-semibold">
                    {item.title}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT */}
        <div className="space-y-6">
          {/* SERVER */}
          <div className="rounded-3xl bg-gradient-to-br from-slate-900 to-slate-800 p-6 text-white shadow-xl">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-white/10 p-3 backdrop-blur-xl">
                <Server size={20} />
              </div>

              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-slate-450">
                  Status Server
                </p>

                <h2 className="text-2xl font-black">
                  Stabil
                </h2>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              {[
                { name: "Layanan API Berjalan", status: stats?.serverStatus?.api },
                { name: "Database Terhubung", status: stats?.serverStatus?.database },
                { name: "Socket Real-time Aktif", status: stats?.serverStatus?.socket },
                { name: "Sinkronisasi Cadangan Awan", status: stats?.serverStatus?.backup },
              ].map((item, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between rounded-xl bg-white/5 px-4 py-3 text-xs"
                >
                  <span>{item.name}</span>

                  <ShieldCheck
                    size={16}
                    className={item.status ? "text-green-400" : "text-red-400"}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* NOTIFICATION */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-orange-500 p-3 text-white">
                <BellRing size={18} />
              </div>

              <div>
                <h2 className="text-2xl font-black text-slate-900">
                  Notifikasi
                </h2>

                <p className="text-xs text-slate-500 mt-0.5">
                  Peringatan platform terbaru.
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              {(stats?.notifications || []).map((item: any, index: number) => (
                <div
                  key={index}
                  className="rounded-xl border border-slate-100 bg-slate-50 p-4 text-xs"
                >
                  <p className="font-semibold text-slate-700 leading-5">
                    {item.text}
                  </p>

                  <span className="mt-1.5 block text-[10px] text-slate-400 font-semibold">
                    {item.time || "Baru saja"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}