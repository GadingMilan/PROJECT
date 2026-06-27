// components/maps/admin-report-map.tsx

"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";

import "leaflet/dist/leaflet.css";

const customIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

export default function AdminReportMap() {
  const [reports, setReports] = useState<any[]>([]);

  useEffect(() => {
    fetch("http://localhost:5000/api/reports?status=Approved")
      .then((r) => r.json())
      .then((data) => setReports(data))
      .catch((e) => console.error(e));
  }, []);

  return (
    <div className="h-[700px] w-full bg-slate-50">
      <MapContainer
        center={[-6.200000, 106.816666]}
        zoom={12}
        scrollWheelZoom={true}
        className="h-full w-full"
      >
        {/* MAP TILE */}
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* MARKERS */}
        {reports.map((report) => (
          <Marker
            key={report.id}
            position={[report.latitude, report.longitude]}
            icon={customIcon}
          >
            <Popup>
              <div className="min-w-[220px]">
                <h2 className="text-lg font-black text-slate-900 leading-tight">
                  {report.title}
                </h2>

                <p className="mt-2 text-sm text-slate-500 font-semibold">
                  {report.category}
                </p>

                <div className="mt-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-500">
                      Status
                    </span>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${
                        report.status === "Urgent"
                          ? "bg-red-100 text-red-600"
                          : report.status === "Resolved"
                          ? "bg-green-100 text-green-600"
                          : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {report.status}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-500">
                      Reporter
                    </span>

                    <span className="text-sm font-bold text-slate-900">
                      {report.citizenName}
                    </span>
                  </div>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}