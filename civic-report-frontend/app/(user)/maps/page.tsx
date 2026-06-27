// app/(user)/maps/page.tsx

"use client";

import { useEffect, useState } from "react";
import UserNavbar from "@/components/layout/user-navbar";
import dynamic from "next/dynamic";
import ReportDetailModal from "@/components/report-detail-modal";

import {
  MapPinned,
  ShieldAlert,
  Waves,
  Trash2,
  TrafficCone,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";

const ReportMap = dynamic(
  () => import("@/components/maps/report-map"),
  {
    ssr: false,
  }
);

export default function MapsPage() {
  const [stats, setStats] = useState({ total: 0, critical: 0, resolved: 0 });
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);

  useEffect(() => {
    // Fetch stats
    fetch("http://localhost:5000/api/reports/stats")
      .then((r) => r.json())
      .then((data) => setStats(data))
      .catch((e) => console.error(e));

    // Fetch approved reports
    fetch("http://localhost:5000/api/reports?status=Approved")
      .then((r) => r.json())
      .then((data) => {
        setReports(data.slice(0, 10)); // Take top 10
        setLoading(false);
      })
      .catch((e) => {
        console.error(e);
        setLoading(false);
      });
  }, []);

  const getCategoryIcon = (category: string) => {
    switch (category?.toLowerCase()) {
      case "infrastructure":
      case "transportation":
        return TrafficCone;
      case "disaster":
        return Waves;
      case "sanitation":
      case "environment":
        return Trash2;
      case "public safety":
      case "utilities":
      default:
        return AlertTriangle;
    }
  };

  return (
    <main className="min-h-screen bg-[#f8fafc] pb-10">
      <UserNavbar />

      <section className="mx-auto max-w-7xl px-6 py-10">
        {/* Header */}
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
            Pemantauan Sipil
          </p>

          <h1 className="mt-4 text-5xl font-black tracking-tight text-slate-900">
            Peta Laporan
          </h1>

          <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-500">
            Pantau laporan warga dan insiden di seluruh kota secara real-time dengan pelacakan peta interaktif.
          </p>
        </div>

        {/* Stats */}
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <div className="rounded-[28px] border border-slate-200 bg-white p-7 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-400">
                  Total Laporan
                </p>

                <h2 className="mt-3 text-4xl font-black text-slate-900">
                  {stats.total}
                </h2>
              </div>

              <div className="rounded-2xl bg-slate-900 p-4 text-white">
                <MapPinned size={28} />
              </div>
            </div>
          </div>

          <div className="rounded-[28px] border border-slate-200 bg-white p-7 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-400">
                  Kasus Mendesak
                </p>

                <h2 className="mt-3 text-4xl font-black text-red-500">
                  {stats.critical}
                </h2>
              </div>

              <div className="rounded-2xl bg-red-500 p-4 text-white">
                <ShieldAlert size={28} />
              </div>
            </div>
          </div>

          <div className="rounded-[28px] border border-slate-200 bg-white p-7 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-400">
                  Selesai Hari Ini
                </p>

                <h2 className="mt-3 text-4xl font-black text-green-500">
                  {stats.resolved}
                </h2>
              </div>

              <div className="rounded-2xl bg-green-500 p-4 text-white">
                <CheckCircle2 size={28} />
              </div>
            </div>
          </div>
        </div>

        {/* Main */}
        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_360px]">
          {/* Map */}
          <div className="overflow-hidden rounded-[36px] border border-slate-200 bg-white p-4 shadow-sm">
            <ReportMap />
          </div>

          {/* Sidebar */}
          <aside className="rounded-[36px] border border-slate-200 bg-white p-6 shadow-sm max-h-[810px] overflow-y-auto">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
                  Laporan Langsung
                </p>

                <h2 className="mt-3 text-3xl font-black text-slate-900">
                  Insiden Aktif
                </h2>
              </div>

              <div className="h-3 w-3 rounded-full bg-green-500 animate-pulse" />
            </div>

            {loading ? (
              <div className="mt-8 text-center text-slate-500 font-semibold py-10">
                Memuat insiden...
              </div>
            ) : reports.length === 0 ? (
              <div className="mt-8 text-center text-slate-400 font-semibold py-10">
                Tidak ada insiden aktif.
              </div>
            ) : (
              <div className="mt-8 space-y-5">
                {reports.map((report) => {
                  const Icon = getCategoryIcon(report.category);

                  return (
                    <div
                      key={report.id}
                      onClick={() => setSelectedReportId(report.id)}
                      className="rounded-[28px] border border-slate-200 p-5 transition hover:-translate-y-1 hover:shadow-lg cursor-pointer bg-white"
                    >
                      <div className="flex items-start gap-4">
                        <div className="rounded-2xl bg-slate-900 p-3 text-white">
                          <Icon size={22} />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-lg font-black text-slate-900 truncate">
                              {report.title}
                            </h3>

                            <span
                              className={`rounded-full px-3 py-1 text-xs font-bold shrink-0 ${
                                report.status === "Approved" || report.status === "In Progress"
                                  ? "bg-yellow-100 text-yellow-700"
                                  : "bg-slate-100 text-slate-600"
                              }`}
                            >
                              {report.status === "Approved" ? "Disetujui" : report.status === "Pending" ? "Tertunda" : "Ditolak"}
                            </span>
                          </div>

                          <p className="mt-2 text-sm text-slate-500 truncate">
                            {report.category === "Infrastructure" ? "Infrastruktur" :
                             report.category === "Public Safety" ? "Keamanan Publik" :
                             report.category === "Sanitation" ? "Sanitasi" :
                             report.category === "Transportation" ? "Transportasi" :
                             report.category === "Utilities" ? "Layanan Publik" : report.category}
                          </p>

                          <div className="mt-4 flex items-center gap-2 text-sm text-slate-400 truncate">
                            <MapPinned size={16} />
                            {report.location}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </aside>
        </div>
      </section>
      {/* Report Details Modal */}
      {selectedReportId && (
        <ReportDetailModal
          reportId={selectedReportId}
          onClose={() => setSelectedReportId(null)}
        />
      )}
    </main>
  );
}