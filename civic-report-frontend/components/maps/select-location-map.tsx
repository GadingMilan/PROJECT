// components/maps/select-location-map.tsx

"use client";

import "leaflet/dist/leaflet.css";

import {
  MapContainer,
  TileLayer,
  Marker,
  useMapEvents,
} from "react-leaflet";

import { useState } from "react";

interface SelectLocationMapProps {
  onLocationSelect?: (lat: number, lng: number) => void;
}

function LocationMarker({ onLocationSelect }: SelectLocationMapProps) {
  const [position, setPosition] = useState<[number, number]>([
    -6.2,
    106.816666,
  ]);

  useMapEvents({
    click(e) {
      const lat = e.latlng.lat;
      const lng = e.latlng.lng;
      setPosition([lat, lng]);
      if (onLocationSelect) {
        onLocationSelect(lat, lng);
      }
    },
  });

  return <Marker position={position} />;
}

export default function SelectLocationMap({ onLocationSelect }: SelectLocationMapProps) {
  return (
    <div className="h-[320px] w-full overflow-hidden rounded-[28px]">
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

        <LocationMarker onLocationSelect={onLocationSelect} />
      </MapContainer>
    </div>
  );
}