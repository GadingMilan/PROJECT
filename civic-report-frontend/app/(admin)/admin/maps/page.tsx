// app/(admin)/admin/maps/page.tsx

"use client";

import dynamic from "next/dynamic";

const Map = dynamic(
  () => import("@/components/maps/admin-report-map"),
  {
    ssr: false,
  }
);

export default function MapsPage() {
  return (
    <section className="rounded-[32px] border border-slate-200 bg-white p-8 shadow-sm">
      <h1 className="text-4xl font-black text-slate-900">
        Peta Sebaran Laporan
      </h1>

      <p className="mt-3 text-slate-500">
        Lokasi laporan warga secara real-time.
      </p>

      <div className="mt-8 overflow-hidden rounded-[30px] border border-slate-200">
        <Map />
      </div>
    </section>
  );
}