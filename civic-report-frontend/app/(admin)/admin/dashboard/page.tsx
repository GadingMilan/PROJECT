// app/(admin)/admin/dashboard/page.tsx

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  FileWarning,
  MapPinned,
  ShieldAlert,
  TriangleAlert,
  Users,
  Eye,
} from "lucide-react";

export default function AdminDashboardPage() {
  const router = useRouter();
  const [stats, setStats] = useState({
    total: 0,
    resolved: 0,
    pending: 0,
    critical: 0,
    registeredCitizens: 0,
  });
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch statistics
    fetch("http://localhost:5000/api/reports/stats")
      .then((r) => r.json())
      .then((data) => setStats(data))
      .catch((e) => console.error(e));

    // Fetch approved reports
    fetch("http://localhost:5000/api/reports?status=Approved")
      .then((r) => r.json())
      .then((data) => {
        setReports(data.slice(0, 5)); // top 5
        setLoading(false);
      })
      .catch((e) => {
        console.error(e);
        setLoading(false);
      });
  }, []);

  return (
    <section className="mx-auto max-w-7xl">
      {/* HERO */}
      <div className="relative overflow-hidden rounded-[42px] bg-slate-900 p-10 text-white shadow-2xl">
        {/* Glow */}
        <div className="absolute -right-24 -top-24 h-[300px] w-[300px] rounded-full bg-indigo-500/30 blur-3xl" />

        <div className="absolute bottom-0 left-0 h-[250px] w-[250px] rounded-full bg-sky-500/20 blur-3xl" />

        <div className="relative z-10 flex flex-col gap-10 xl:flex-row xl:items-center xl:justify-between">
          {/* Left */}
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-slate-300">
              Sistem Pemantauan Pemerintah Kota
            </p>

            <h1 className="mt-5 max-w-3xl text-6xl font-black leading-tight tracking-tight">
              Dasbor Administrasi Publik
            </h1>

            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
              Pantau laporan warga, insiden real-time, masalah infrastruktur, dan aktivitas respons pemerintah kota dari satu dasbor pusat.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <button
                onClick={() => router.push("/admin/request-reports")}
                className="rounded-2xl bg-white px-7 py-4 font-semibold text-slate-900 shadow-xl transition hover:scale-[1.02] cursor-pointer"
              >
                Moderasi Pengajuan Laporan
              </button>
            </div>
          </div>

          {/* Right Stats */}
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="rounded-[28px] border border-white/10 bg-white/10 p-6 backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <div className="rounded-2xl bg-red-50 p-4 text-white">
                  <TriangleAlert size={28} />
                </div>
              </div>

              <h2 className="mt-8 text-5xl font-black">
                {stats.critical}
              </h2>

              <p className="mt-3 text-slate-300">
                Insiden Kritis
              </p>
            </div>

            <div className="rounded-[28px] border border-white/10 bg-white/10 p-6 backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <div className="rounded-2xl bg-blue-500 p-4 text-white">
                  <Users size={28} />
                </div>
              </div>

              <h2 className="mt-8 text-5xl font-black">
                {stats.registeredCitizens}
              </h2>

              <p className="mt-3 text-slate-300">
                Warga Terdaftar
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* STATS */}
      <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {/* Card */}
        <div className="rounded-[32px] border border-slate-200 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
          <div className="flex items-center justify-between">
            <div className="rounded-2xl bg-slate-900 p-4 text-white">
              <FileWarning size={28} />
            </div>
          </div>

          <h2 className="mt-8 text-5xl font-black text-slate-900">
            {stats.total}
          </h2>

          <p className="mt-3 text-slate-500">
            Total Laporan
          </p>
        </div>

        {/* Card */}
        <div className="rounded-[32px] border border-slate-200 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
          <div className="flex items-center justify-between">
            <div className="rounded-2xl bg-green-500 p-4 text-white">
              <CheckCircle2 size={28} />
            </div>
          </div>

          <h2 className="mt-8 text-5xl font-black text-slate-900">
            {stats.resolved}
          </h2>

          <p className="mt-3 text-slate-500">
            Laporan Selesai
          </p>
        </div>

        {/* Card */}
        <div className="rounded-[32px] border border-slate-200 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
          <div className="flex items-center justify-between">
            <div className="rounded-2xl bg-orange-500 p-4 text-white">
              <Clock3 size={28} />
            </div>
          </div>

          <h2 className="mt-8 text-5xl font-black text-slate-900">
            {stats.pending}
          </h2>

          <p className="mt-3 text-slate-500">
            Menunggu Peninjauan
          </p>
        </div>

        {/* Card */}
        <div className="rounded-[32px] border border-slate-200 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
          <div className="flex items-center justify-between">
            <div className="rounded-2xl bg-red-500 p-4 text-white">
              <ShieldAlert size={28} />
            </div>
          </div>

          <h2 className="mt-8 text-5xl font-black text-slate-900">
            {stats.critical}
          </h2>

          <p className="mt-3 text-slate-500">
            Kasus Darurat
          </p>
        </div>
      </div>

      {/* CONTENT */}
      <div className="mt-8">
        {/* REPORTS */}
        <div className="rounded-[36px] border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
                Pemantauan Langsung
              </p>

              <h2 className="mt-3 text-4xl font-black text-slate-900">
                Laporan Disetujui Terbaru
              </h2>
            </div>

            <button
              onClick={() => router.push("/admin/reports")}
              className="rounded-2xl border border-slate-200 bg-slate-50 px-5 py-3 font-semibold text-slate-700 transition hover:bg-slate-100 cursor-pointer"
            >
              Lihat Semua
            </button>
          </div>

          {loading ? (
            <div className="mt-8 text-center text-slate-500 font-semibold py-10">
              Memuat laporan terbaru...
            </div>
          ) : reports.length === 0 ? (
            <div className="mt-8 text-center text-slate-400 font-semibold py-10">
              Tidak ada laporan disetujui.
            </div>
          ) : (
            <div className="mt-8 space-y-6">
              {reports.map((report) => (
                <div
                  key={report.id}
                  className="overflow-hidden rounded-[32px] border border-slate-200 transition hover:shadow-xl bg-white"
                >
                  {/* IMAGE */}
                  <div className="relative h-[240px] overflow-hidden bg-slate-100">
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

                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

                    <div className="absolute left-6 top-6 rounded-full bg-green-500 px-4 py-2 text-sm font-bold text-white shadow-lg">
                      {report.status === "Approved" ? "Disetujui" :
                       report.status === "Pending" ? "Tertunda" :
                       report.status === "Resolved" ? "Selesai" :
                       report.status === "Rejected" ? "Ditolak" : report.status}
                    </div>

                    <div className="absolute bottom-6 left-6">
                      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/70">
                        {report.category === "Infrastructure" ? "Infrastruktur" :
                         report.category === "Public Safety" ? "Keamanan Publik" :
                         report.category === "Sanitation" ? "Sanitasi" :
                         report.category === "Transportation" ? "Transportasi" :
                         report.category === "Utilities" ? "Layanan Publik" :
                         report.category === "Disaster / Emergency" ? "Bencana / Darurat" :
                         report.category === "Urgent Cases" ? "Kasus Mendesak" : report.category}
                      </p>

                      <h2 className="max-w-xl text-3xl font-black text-white leading-tight">
                        {report.title}
                      </h2>

                      <div className="mt-4 flex flex-wrap items-center gap-5 text-sm text-slate-200">
                        <div>Diajukan oleh: {report.citizenName}</div>
                        <div className="flex items-center gap-2">
                          <MapPinned size={15} />
                          {report.location}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* FOOTER */}
                  <div className="flex items-center justify-between p-6">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-lg font-bold text-white">
                        M
                      </div>

                      <div>
                        <h3 className="font-bold text-slate-900">
                          Tim Pemerintah Kota
                        </h3>

                        <p className="text-sm text-slate-500">
                          Meninjau Kejadian
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => router.push("/admin/reports")}
                      className="flex items-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 font-semibold text-white shadow-lg transition hover:bg-slate-800 cursor-pointer"
                    >
                      <Eye size={18} />
                      Tinjau Detail
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}