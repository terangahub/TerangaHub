"use client";

import "leaflet/dist/leaflet.css";
import { useMemo, useState } from "react";
import { MapContainer, TileLayer, Marker } from "react-leaflet";
import L from "leaflet";
import { Navigation, ZoomIn } from "lucide-react";
import { useTheme } from "@/lib/theme-context";

interface Props {
  lat: number;
  lng: number;
  name: string;
  address: string;
}

const TILES = {
  light: {
    url: "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
  },
  dark: {
    url: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
  },
};

function buildMarkerIcon(accentHex: string) {
  return L.divIcon({
    className: "",
    html: `
      <div style="
        width:34px;height:34px;border-radius:50% 50% 50% 0;
        background:${accentHex};
        transform:rotate(-45deg);
        box-shadow:0 6px 16px rgba(0,0,0,.35), 0 0 0 3px rgba(255,255,255,.9);
        display:flex;align-items:center;justify-content:center;
      ">
        <div style="width:10px;height:10px;border-radius:50%;background:#fff;transform:rotate(45deg);"></div>
      </div>
    `,
    iconSize: [34, 34],
    iconAnchor: [17, 32],
  });
}

export default function LocationMap({ lat, lng, name, address }: Props) {
  const { theme } = useTheme();
  const isPremium = theme === "premium";
  const [scrollEnabled, setScrollEnabled] = useState(false);

  const icon = useMemo(() => buildMarkerIcon(isPremium ? "#C9A24B" : "#B07242"), [isPremium]);
  const tile = isPremium ? TILES.dark : TILES.light;
  const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div
        style={{
          position: "relative",
          borderRadius: "var(--r-xl)",
          overflow: "hidden",
          boxShadow: "var(--s-md)",
          border: "1px solid var(--c-line)",
          aspectRatio: "16/9",
        }}
        onMouseLeave={() => setScrollEnabled(false)}
      >
        <MapContainer
          center={[lat, lng]}
          zoom={15}
          scrollWheelZoom={scrollEnabled}
          style={{ width: "100%", height: "100%" }}
          attributionControl={true}
        >
          <TileLayer
            url={tile.url}
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          />
          <Marker position={[lat, lng]} icon={icon} />
        </MapContainer>

        {!scrollEnabled && (
          <button
            onClick={() => setScrollEnabled(true)}
            style={{
              position: "absolute", inset: 0, width: "100%", height: "100%",
              background: "transparent", border: "none", cursor: "pointer",
              display: "flex", alignItems: "flex-end", justifyContent: "center",
              padding: 16,
            }}
          >
            <span
              style={{
                display: "flex", alignItems: "center", gap: 6,
                padding: "8px 14px", borderRadius: 999,
                background: "var(--c-glass-bg)", backdropFilter: "blur(10px)",
                border: "1px solid var(--c-glass-border)",
                fontSize: 12.5, fontWeight: 600, color: "var(--c-text-2)",
              }}
            >
              <ZoomIn size={13} /> Cliquer pour zoomer / déplacer la carte
            </span>
          </button>
        )}
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <div>
          <p style={{ fontWeight: 700, fontSize: 14, color: "var(--c-text)" }}>{name}</p>
          <p style={{ fontSize: 12.5, color: "var(--c-text-3)" }}>{address}</p>
        </div>
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="ts-pill ts-pill-primary"
          style={{ gap: 6, flexShrink: 0 }}
        >
          <Navigation size={13} /> Itinéraire
        </a>
      </div>
    </div>
  );
}
