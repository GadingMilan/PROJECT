// app/(admin)/admin/request-reports/page.tsx

"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock3,
  Eye,
  FileWarning,
  Filter,
  MapPinned,
  Search,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import ReportDetailModal from "@/components/report-detail-modal";

export default function AdminRequestReportsPage() {
  const [reports, setReports] = useState<any[]>([]);
  const [stats, setStats] = useState({ critical: 0, pending: 0, resolved: 0, active: 0 });
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("All"); // All, Pending, Urgent, Approved
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);

  const loadData = () => {
    const token = localStorage.getItem("token");

    // Fetch reports (we fetch all and filter client-side to make stats & UI smooth)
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

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`http://localhost:5000/api/reports/${id}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          status: newStatus,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        alert(data.message || "Gagal memperbarui status");
        return;
      }

      alert(`Laporan ${newStatus === "Approved" ? "Disetujui" : "Ditolak"} berhasil!`);
      loadData(); // reload
    } catch (error) {
      console.error(error);
      alert("Kesalahan saat memperbarui status laporan");
    }
  };

  const getFilteredReports = () => {
    let filtered = [...reports];

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(
        (r) =>
          r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          r.citizenName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          r.location.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filter by category/status buttons
    if (activeFilter === "Pending") {
      filtered = filtered.filter((r) => r.status === "Pending");
    } else if (activeFilter === "Urgent") {
      filtered = filtered.filter(
        (r) => r.category === "Public Safety" || r.category === "Disaster" || r.status === "Urgent"
      );
    } else if (activeFilter === "Approved") {
      filtered = filtered.filter((r) => r.status === "Approved" || r.status === "Resolved");
    }

    return filtered;
  };

  const filteredReports = getFilteredReports();

  return (
    <section className="mx-auto max-w-7xl">
      {/* HEADER */}
      <div className="flex flex-col gap-8 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
            Pusat Moderasi Kotamadya
          </p>

          <h1 className="mt-4 text-6xl font-black tracking-tight text-slate-900">
            Permintaan Laporan
          </h1>

          <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-500">
            Tinjau insiden yang diajukan warga sebelum disetujui masuk ke sistem pemantauan kotamadya.
          </p>
        </div>

        {/* QUICK STATS */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-[28px] border border-red-200 bg-red-50 p-6">
            <div className="flex items-center justify-between">
              <div className="rounded-2xl bg-red-500 p-4 text-white">
                <ShieldAlert size={26} />
              </div>

              <span className="rounded-full bg-white px-3 py-1 text-sm font-bold text-red-600 shadow-sm">
                Mendesak
              </span>
            </div>

            <h2 className="mt-6 text-5xl font-black text-slate-900">
              {stats.critical}
            </h2>

            <p className="mt-2 text-slate-600">
              Permintaan Prioritas Tinggi
            </p>
          </div>

          <div className="rounded-[28px] border border-orange-200 bg-orange-50 p-6">
            <div className="flex items-center justify-between">
              <div className="rounded-2xl bg-orange-500 p-4 text-white">
                <Clock3 size={26} />
              </div>

              <span className="rounded-full bg-white px-3 py-1 text-sm font-bold text-orange-600 shadow-sm">
                Antrean
              </span>
            </div>

            <h2 className="mt-6 text-5xl font-black text-slate-900">
              {stats.pending}
            </h2>

            <p className="mt-2 text-slate-600">
              Menunggu Peninjauan
            </p>
          </div>

          <div className="rounded-[28px] border border-green-200 bg-green-50 p-6">
            <div className="flex items-center justify-between">
              <div className="rounded-2xl bg-green-500 p-4 text-white">
                <CheckCircle2 size={26} />
              </div>

              <span className="rounded-full bg-white px-3 py-1 text-sm font-bold text-green-600 shadow-sm">
                Hari Ini
              </span>
            </div>

            <h2 className="mt-6 text-5xl font-black text-slate-900">
              {stats.active + stats.resolved}
            </h2>

            <p className="mt-2 text-slate-600">
              Laporan Disetujui
            </p>
          </div>
        </div>
      </div>

      {/* FILTER */}
      <div className="mt-10 rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
          {/* SEARCH */}
          <div className="flex h-[64px] w-full max-w-xl items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50 px-5">
            <Search size={22} className="text-slate-400" />

            <input
              type="text"
              placeholder="Cari laporan masuk..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent text-[15px] outline-none placeholder:text-slate-400"
            />
          </div>

          {/* FILTER BUTTONS */}
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setActiveFilter("All")}
              className={`flex items-center gap-2 rounded-2xl px-5 py-3 font-semibold transition cursor-pointer ${
                activeFilter === "All" ? "bg-slate-900 text-white shadow-lg" : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
              }`}
            >
              <Filter size={18} />
              Semua Laporan
            </button>

            <button
              onClick={() => setActiveFilter("Pending")}
              className={`rounded-2xl px-5 py-3 font-semibold transition cursor-pointer ${
                activeFilter === "Pending" ? "bg-slate-900 text-white shadow-lg" : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
              }`}
            >
              Tertunda
            </button>

            <button
              onClick={() => setActiveFilter("Urgent")}
              className={`rounded-2xl px-5 py-3 font-semibold transition cursor-pointer ${
                activeFilter === "Urgent" ? "bg-red-500 text-white shadow-lg" : "border border-red-200 bg-red-50 text-red-600 hover:bg-red-100"
              }`}
            >
              Mendesak
            </button>

            <button
              onClick={() => setActiveFilter("Approved")}
              className={`rounded-2xl px-5 py-3 font-semibold transition cursor-pointer ${
                activeFilter === "Approved" ? "bg-green-500 text-white shadow-lg" : "border border-green-200 bg-green-50 text-green-600 hover:bg-green-100"
              }`}
            >
              Disetujui
            </button>
          </div>
        </div>
      </div>

      {/* REPORTS */}
      {loading ? (
        <div className="mt-10 text-center py-10 text-slate-500 font-semibold">
          Memuat permintaan masuk...
        </div>
      ) : filteredReports.length === 0 ? (
        <div className="mt-10 text-center py-16 rounded-[36px] border border-dashed border-slate-200 bg-white text-slate-400 font-semibold">
          Tidak ada laporan ditemukan untuk filter ini.
        </div>
      ) : (
        <div className="mt-10 space-y-8">
          {filteredReports.map((report) => (
            <div
              key={report.id}
              className="overflow-hidden rounded-[36px] border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl"
            >
              <div className="grid xl:grid-cols-[400px_1fr]">
                {/* IMAGE */}
                <div className="relative h-full min-h-[300px] overflow-hidden bg-slate-100">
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

                  <div className="absolute left-6 top-6 rounded-full bg-slate-800/80 px-4 py-2 text-sm font-bold text-white shadow-lg">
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

                    <h2 className="mt-3 max-w-sm text-3xl font-black leading-tight text-white">
                      {report.title}
                    </h2>
                  </div>
                </div>

                {/* CONTENT */}
                <div className="flex flex-col justify-between p-8">
                  {/* TOP */}
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="rounded-full bg-slate-100 px-4 py-2 text-sm font-bold text-slate-700">
                        {report.id}
                      </span>

                      <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-bold text-blue-700">
                        Laporan Warga
                      </span>
                    </div>

                    {/* USER */}
                    <div className="mt-7 flex items-center gap-4">
                      {report.citizenAvatar ? (
                        <img
                          src={report.citizenAvatar}
                          alt={report.citizenName}
                          className="h-16 w-16 rounded-2xl object-cover shadow-sm"
                        />
                      ) : (
                        <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-slate-900 text-xl font-black text-white uppercase shadow-sm">
                          {report.citizenName?.charAt(0) || "W"}
                        </div>
                      )}

                      <div>
                        <h3 className="text-xl font-black text-slate-900">
                          {report.citizenName}
                        </h3>

                        <p className="mt-1 text-slate-500">
                          Mengajukan laporan insiden publik
                        </p>
                      </div>
                    </div>

                    {/* INFO */}
                    <div className="mt-8 flex flex-wrap items-center gap-6 text-sm text-slate-500">
                      <div className="flex items-center gap-2">
                        <MapPinned size={16} />
                        {report.location}
                      </div>

                      <div className="flex items-center gap-2">
                        <Clock3 size={16} />
                        {new Date(report.createdAt).toLocaleString()}
                      </div>

                      <div className="flex items-center gap-2">
                        <FileWarning size={16} />
                        Status: {report.status === "Approved" ? "Disetujui" :
                                 report.status === "Pending" ? "Tertunda" :
                                 report.status === "Resolved" ? "Selesai" :
                                 report.status === "Rejected" ? "Ditolak" : report.status}
                      </div>
                    </div>

                    {/* DESCRIPTION */}
                    <div className="mt-8 rounded-3xl border border-slate-200 bg-slate-50 p-6">
                      <p className="leading-8 text-slate-650">
                        {report.description}
                      </p>
                    </div>
                  </div>

                  {/* ACTIONS */}
                  {report.status === "Pending" ? (
                    <div className="mt-10 flex flex-wrap items-center gap-4">
                      <button
                        onClick={() => setSelectedReportId(report.id)}
                        className="flex items-center gap-2 rounded-2xl bg-slate-900 px-6 py-4 font-semibold text-white shadow-xl transition hover:bg-slate-800 cursor-pointer"
                      >
                        <Eye size={18} />
                        Tinjau Detail
                      </button>

                      <button
                        onClick={() => handleUpdateStatus(report.id, "Approved")}
                        className="flex items-center gap-2 rounded-2xl bg-green-500 px-6 py-4 font-semibold text-white shadow-xl transition hover:bg-green-600 cursor-pointer"
                      >
                        <CheckCircle2 size={18} />
                        Setujui Laporan
                      </button>

                      <button
                        onClick={() => handleUpdateStatus(report.id, "Rejected")}
                        className="flex items-center gap-2 rounded-2xl bg-red-500 px-6 py-4 font-semibold text-white shadow-xl transition hover:bg-red-600 cursor-pointer"
                      >
                        <XCircle size={18} />
                        Tolak Laporan
                      </button>
                    </div>
                  ) : (
                    <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
                      <div className="text-sm font-semibold text-slate-400">
                        Laporan ini telah ditinjau dengan status: <span className="font-bold text-slate-700">
                          {report.status === "Approved" ? "Disetujui" :
                           report.status === "Pending" ? "Tertunda" :
                           report.status === "Resolved" ? "Selesai" :
                           report.status === "Rejected" ? "Ditolak" : report.status}
                        </span>.
                      </div>

                      <button
                        onClick={() => setSelectedReportId(report.id)}
                        className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                      >
                        <Eye size={16} />
                        Lihat Detail
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {/* Report Details Modal */}
      {selectedReportId && (
        <ReportDetailModal
          reportId={selectedReportId}
          onClose={() => {
            setSelectedReportId(null);
            loadData(); // reload on close in case likes, comments, or status changed
          }}
        />
      )}
    </section>
  );
}