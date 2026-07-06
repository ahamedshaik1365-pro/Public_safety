import { useEffect, useState } from "react";
import { MapContainer, CircleMarker, Popup, TileLayer, Marker } from "react-leaflet";
import { api } from "../../services/api";

const CRIME_COLORS = {
  "Digital Arrest": "#e5484d",
  "UPI Fraud": "#ff9f1c",
  "Phishing": "#a855f7",
  "Investment Scam": "#457b9d",
  "Counterfeit Currency": "#22c55e",
  "Voice Spoofing": "#f43f5e",
  "OTP Fraud": "#f97316",
  "Loan Scam": "#84cc16",
  "Fake QR Code": "#06b6d4",
  "Identity Theft": "#8b5cf6",
};

const ALL_TYPES = Object.keys(CRIME_COLORS);

export default function CrimeMap() {
  const [points, setPoints] = useState([]);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/dashboard/map")
      .then((r) => setPoints(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const visible = filter === "All" ? points : points.filter((p) => p.type === filter);
  const uniqueTypes = ["All", ...new Set(points.map((p) => p.type))];

  return (
    <section className="glass rounded-lg p-5 shadow-soft">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-black">Geospatial Crime Intelligence Map</h2>
        <div className="flex flex-wrap gap-2">
          {uniqueTypes.map((t) => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={`rounded-md px-2 py-1 text-xs font-semibold transition-all ${
                filter === t
                  ? "bg-signal text-white"
                  : "bg-black/5 hover:bg-black/10 dark:bg-white/10 dark:hover:bg-white/20"
              }`}
              style={filter === t && t !== "All" ? { background: CRIME_COLORS[t] } : {}}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="mb-3 flex flex-wrap gap-2 text-xs">
        {Object.entries(CRIME_COLORS).map(([type, color]) => (
          <span key={type} className="flex items-center gap-1 rounded-md bg-black/5 px-2 py-1 dark:bg-white/10">
            <span className="inline-block h-2 w-2 rounded-full" style={{ background: color }} />
            {type}
          </span>
        ))}
      </div>

      <div className="h-[600px] rounded-lg overflow-hidden">
        {loading ? (
          <div className="flex h-full items-center justify-center">
            <p className="animate-pulse text-slate-500">Loading map data…</p>
          </div>
        ) : (
          <MapContainer center={[21.7, 78.9]} zoom={5} style={{ height: "100%", width: "100%" }}>
            <TileLayer
              attribution="&copy; OpenStreetMap contributors"
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {visible.map((p) => (
              <CircleMarker
                key={p.id}
                center={[p.lat, p.lng]}
                radius={Math.max(10, p.risk / 5)}
                pathOptions={{
                  color: CRIME_COLORS[p.type] ?? "#94a3b8",
                  fillColor: CRIME_COLORS[p.type] ?? "#94a3b8",
                  fillOpacity: 0.45,
                  weight: 2,
                }}
              >
                <Popup>
                  <div className="text-sm">
                    <p className="font-bold" style={{ color: CRIME_COLORS[p.type] }}>
                      {p.type}
                    </p>
                    <p className="text-xs text-gray-600">{p.title}</p>
                    <p className="mt-1">
                      📍 {p.district}, {p.state}
                    </p>
                    <p>🎯 Risk Score: <strong>{p.risk}%</strong></p>
                    <p>📋 Status: <strong>{p.status}</strong></p>
                  </div>
                </Popup>
              </CircleMarker>
            ))}
          </MapContainer>
        )}
      </div>

      <p className="mt-2 text-right text-xs text-slate-500">
        Showing {visible.length} of {points.length} incidents
      </p>
    </section>
  );
}
