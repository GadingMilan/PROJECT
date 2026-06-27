"use client";

import { useEffect, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
} from "react-leaflet";

const customIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

export default function ReportMap() {
  const [reports, setReports] = useState<any[]>([]);

  useEffect(() => {
    fetch("http://localhost:5000/api/reports?status=Approved")
      .then((r) => r.json())
      .then((data) => setReports(data))
      .catch((e) => console.error(e));
  }, []);

  return (
    <div className="h-[750px] w-full overflow-hidden rounded-[28px]">
      <MapContainer
        center={[-6.2, 106.816666]}
        zoom={13}
        scrollWheelZoom={true}
        style={{
          height: "100%",
          width: "100%",
        }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap contributors"
        />

        {reports.map((report) => (
          <Marker
            key={report.id}
            position={[report.latitude, report.longitude]}
            icon={customIcon}
          >
            <Popup>
              <div className="min-w-[200px]">
                <h3 className="font-bold text-slate-900 text-base">{report.title}</h3>
                <p className="text-xs text-slate-500 font-semibold mt-1">{report.category}</p>
                <p className="text-sm text-slate-600 mt-2 line-clamp-2">{report.description}</p>
                <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
                  <span>{report.location}</span>
                  <span className="font-bold text-green-600">{report.status}</span>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}