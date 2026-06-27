// app/(admin)/admin/reports/page.tsx

"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock3,
  Eye,
  FileWarning,
  MapPinned,
  Search,
  ShieldAlert,
  TrendingUp,
  Users,
} from "lucide-react";
import ReportDetailModal from "@/components/report-detail-modal";

export default function AdminReportsPage() {
  const [reports, setReports] = useState<any[]>([]);
  const [stats, setStats] = useState({ total: 0, resolved: 0, active: 0, critical: 0 });
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);

  const loadData = () => {
    const token = localStorage.getItem("token");

    // Fetch reports
    fetch("http://localhost:5000/api/reports", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((r) => r.json())
      .then((data) => {
        setReports(data);
        setLoading(false);
      })
      .catch((e) => {
        console.error(e);
        setLoading(false);
      });

    // Fetch stats
    fetch("http://localhost:5000/api/reports/stats")
      .then((r) => r.json())
      .then((data) => setStats(data))
      .catch((e) => console.error(e));
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredReports = reports.filter((r) =>
    r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <section className="mx-auto max-w-7xl">
      {/* HEADER */}
      <div className="flex flex-col gap-8 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
            Pemantauan Pemerintah Kota
          </p>

          <h1 className="mt-4 text-6xl font-black tracking-tight text-slate-900">
            Pusat Laporan
          </h1>

          <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-500">
            Kelola laporan kotamadya yang disetujui, aktivitas lapangan, insiden infrastruktur, dan operasi keamanan publik.
          </p>
        </div>

        {/* STATS */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="rounded-2xl bg-slate-900 p-4 text-white">
                <FileWarning size={26} />
              </div>

              <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-bold text-slate-700">
                Total
              </span>
            </div>

            <h2 className="mt-6 text-5xl font-black text-slate-900">
              {stats.total}
            </h2>

            <p className="mt-2 text-slate-500">
              Laporan Kotamadya
            </p>
          </div>

          <div className="rounded-[28px] border border-green-200 bg-green-50 p-6">
            <div className="flex items-center justify-between">
              <div className="rounded-2xl bg-green-500 p-4 text-white">
                <CheckCircle2 size={26} />
              </div>

              <span className="rounded-full bg-white px-3 py-1 text-sm font-bold text-green-700">
                Selesai
              </span>
            </div>

            <h2 className="mt-6 text-5xl font-black text-slate-900">
              {stats.resolved}
            </h2>

            <p className="mt-2 text-slate-600">
              Laporan Selesai
            </p>
          </div>

          <div className="rounded-[28px] border border-orange-200 bg-orange-50 p-6">
            <div className="flex items-center justify-between">
              <div className="rounded-2xl bg-orange-500 p-4 text-white">
                <Clock3 size={26} />
              </div>

              <span className="rounded-full bg-white px-3 py-1 text-sm font-bold text-orange-700">
                Aktif
              </span>
            </div>

            <h2 className="mt-6 text-5xl font-black text-slate-900">
              {stats.active}
            </h2>

            <p className="mt-2 text-slate-600">
              Operasi Sedang Berjalan
            </p>
          </div>
        </div>
      </div>

      {/* SEARCH */}
      <div className="mt-10 rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex h-[64px] items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50 px-5">
          <Search size={22} className="text-slate-400" />

          <input
            type="text"
            placeholder="Cari laporan, lokasi, atau kategori..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent outline-none placeholder:text-slate-400"
          />
        </div>
      </div>

      {/* REPORTS */}
      {loading ? (
        <div className="mt-10 text-center py-10 text-slate-500 font-semibold">
          Memuat riwayat laporan...
        </div>
      ) : filteredReports.length === 0 ? (
        <div className="mt-10 text-center py-16 rounded-[36px] border border-dashed border-slate-200 bg-white text-slate-400 font-semibold">
          Tidak ada laporan ditemukan dalam riwayat.
        </div>
      ) : (
        <div className="mt-10 grid gap-8 xl:grid-cols-2">
          {filteredReports.map((report) => (
            <div
              key={report.id}
              className="overflow-hidden rounded-[36px] border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl"
            >
              {/* IMAGE */}
              <div className="relative h-[280px] overflow-hidden bg-slate-100">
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

                <div className="absolute right-6 top-6 rounded-full bg-white px-4 py-2 text-sm font-bold text-slate-900 shadow-lg">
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

                  <h2 className="mt-3 max-w-lg text-3xl font-black leading-tight text-white">
                    {report.title}
                  </h2>
                </div>
              </div>

              {/* CONTENT */}
              <div className="p-8">
                {/* INFO */}
                <div className="flex flex-wrap items-center gap-5 text-sm text-slate-500">
                  <div className="flex items-center gap-2">
                    <MapPinned size={16} />
                    {report.location}
                  </div>

                  <div className="flex items-center gap-2">
                    <Clock3 size={16} />
                    {new Date(report.createdAt).toLocaleDateString()}
                  </div>

                  <div className="flex items-center gap-2">
                    <Users size={16} />
                    Pelapor: {report.citizenName}
                  </div>
                </div>

                {/* DESCRIPTION */}
                <div className="mt-7 rounded-3xl border border-slate-200 bg-slate-50 p-5">
                  <p className="leading-8 text-slate-650 line-clamp-3">
                    {report.description}
                  </p>
                </div>

                {/* FOOTER */}
                <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
                      ID Laporan
                    </p>

                    <h3 className="mt-2 text-xl font-black text-slate-900">
                      #{report.id}
                    </h3>
                  </div>

                  <button
                    onClick={() => setSelectedReportId(report.id)}
                    className="flex items-center gap-2 rounded-2xl bg-slate-900 px-6 py-4 font-semibold text-white shadow-xl transition hover:bg-slate-800 cursor-pointer"
                  >
                    <Eye size={18} />
                    Lihat Detail
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* BOTTOM STATS */}
      <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-[32px] border border-slate-200 bg-white p-7 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="rounded-2xl bg-blue-500 p-4 text-white">
              <TrendingUp size={26} />
            </div>

            <div>
              <h2 className="text-4xl font-black text-slate-900">
                100%
              </h2>

              <p className="mt-1 text-slate-500">
                Efisiensi Penyelesaian
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-[32px] border border-slate-200 bg-white p-7 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="rounded-2xl bg-green-500 p-4 text-white">
              <CheckCircle2 size={26} />
            </div>

            <div>
              <h2 className="text-4xl font-black text-slate-900">
                0 Menit
              </h2>

              <p className="mt-1 text-slate-500">
                Waktu Respons Rata-rata
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-[32px] border border-slate-200 bg-white p-7 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="rounded-2xl bg-red-500 p-4 text-white">
              <ShieldAlert size={26} />
            </div>

            <div>
              <h2 className="text-4xl font-black text-slate-900">
                {stats.critical}
              </h2>

              <p className="mt-1 text-slate-500">
                Insiden Kritis
              </p>
            </div>
          </div>
        </div>
      </div>
      {/* Report Details Modal */}
      {selectedReportId && (
        <ReportDetailModal
          reportId={selectedReportId}
          onClose={() => {
            setSelectedReportId(null);
            loadData(); // reload stats and reports in case changed
          }}
        />
      )}
    </section>
  );
}