import { useEffect } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

const STATUS_CONFIG = {
  dreams:    { color: "#d4a017", label: "Dream Destinations", icon: "🗺️" },
  planning:  { color: "#4a7fc1", label: "Expedition Planning", icon: "📜" },
  booked:    { color: "#1a6a3a", label: "Tickets Secured",    icon: "✈️" },
  completed: { color: "#6e3a18", label: "Conquered",          icon: "🏆" },
};

export default function MapView({ cards, onClose }) {
  const mapped = cards.filter(c => c.latitude != null && c.longitude != null);

  // Prevent body scroll while map is open
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  // Default center: roughly center of the world, zoomed out
  const center = [20, 10];

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 200,
      background: "linear-gradient(175deg, #f5eed6 0%, #e8dfc2 100%)",
      fontFamily: "'Courier New', monospace",
      display: "flex", flexDirection: "column",
    }}>
      {/* Header */}
      <div style={{
        padding: "12px 20px",
        background: "linear-gradient(180deg, rgba(245,238,214,0.98) 0%, rgba(239,228,200,0.95) 100%)",
        borderBottom: "2px solid rgba(100,80,20,0.22)",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        flexShrink: 0, zIndex: 10,
        backdropFilter: "blur(8px)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <span style={{ fontSize: "28px" }}>🧭</span>
          <div>
            <h1 style={{
              margin: 0, fontSize: "18px", fontWeight: "bold",
              fontFamily: "'Georgia', serif", color: "#3d2a08",
              letterSpacing: "2px", textTransform: "uppercase",
            }}>Expedition Map</h1>
            <p style={{
              margin: "2px 0 0", fontSize: "11px", color: "#6a5530",
              letterSpacing: "2px", textTransform: "uppercase", fontWeight: "500",
            }}>
              {mapped.length} of {cards.length} destination{cards.length !== 1 ? "s" : ""} charted
            </p>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          {/* Legend */}
          <div style={{
            display: "flex", gap: "10px", flexWrap: "wrap",
            alignItems: "center",
          }}>
            {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
              <div key={key} style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                <div style={{
                  width: "12px", height: "12px", borderRadius: "50%",
                  background: cfg.color,
                  border: "2px solid rgba(255,255,255,0.8)",
                  boxShadow: `0 0 4px ${cfg.color}80`,
                  flexShrink: 0,
                }} />
                <span style={{ fontSize: "10px", color: "#4a3a18", fontWeight: "600", letterSpacing: "0.5px", textTransform: "uppercase", whiteSpace: "nowrap" }}>
                  {cfg.icon} {key}
                </span>
              </div>
            ))}
          </div>

          <button
            onClick={onClose}
            style={{
              padding: "7px 16px", fontSize: "11px", fontWeight: "700",
              background: "rgba(138,26,26,0.06)", border: "1px solid rgba(138,26,26,0.25)",
              borderRadius: "6px", color: "#8a1a1a", cursor: "pointer",
              letterSpacing: "1px", textTransform: "uppercase",
              fontFamily: "'Courier New', monospace", transition: "all 0.2s",
              whiteSpace: "nowrap",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(138,26,26,0.14)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(138,26,26,0.06)"; }}
          >
            ← Back to Board
          </button>
        </div>
      </div>

      {/* Map */}
      <div style={{ flex: 1, position: "relative" }}>
        {mapped.length === 0 ? (
          <div style={{
            display: "flex", alignItems: "center", justifyContent: "center",
            height: "100%", flexDirection: "column", gap: "16px",
            color: "#5a4828",
          }}>
            <span style={{ fontSize: "64px" }}>🗺️</span>
            <div style={{ textAlign: "center" }}>
              <p style={{ fontSize: "16px", fontFamily: "'Georgia', serif", color: "#3d2a08", marginBottom: "8px" }}>No locations charted yet</p>
              <p style={{ fontSize: "12px", color: "#6a5530", letterSpacing: "1px" }}>Add coordinates to your expeditions to see them on the map.</p>
            </div>
          </div>
        ) : (
          <MapContainer
            center={center}
            zoom={2}
            style={{ height: "100%", width: "100%" }}
            zoomControl={true}
            scrollWheelZoom={true}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              opacity={0.85}
            />
            {mapped.map(card => {
              const cfg = STATUS_CONFIG[card.column] || STATUS_CONFIG.dreams;
              return (
                <CircleMarker
                  key={card.id}
                  center={[card.latitude, card.longitude]}
                  radius={10}
                  pathOptions={{
                    fillColor: cfg.color,
                    fillOpacity: 0.92,
                    color: "#fff",
                    weight: 2,
                  }}
                >
                  <Popup
                    closeButton={false}
                    className="adventure-popup"
                  >
                    <PopupContent card={card} cfg={cfg} />
                  </Popup>
                </CircleMarker>
              );
            })}
          </MapContainer>
        )}
      </div>

      {/* Leaflet popup custom styles */}
      <style>{`
        .adventure-popup .leaflet-popup-content-wrapper {
          background: linear-gradient(135deg, #fdfaf0 0%, #f2ebd4 100%);
          border: 1px solid rgba(100,80,20,0.25);
          border-radius: 10px;
          box-shadow: 0 8px 32px rgba(60,48,20,0.22);
          padding: 0;
          overflow: hidden;
        }
        .adventure-popup .leaflet-popup-content {
          margin: 0;
          min-width: 220px;
          max-width: 260px;
        }
        .adventure-popup .leaflet-popup-tip-container {
          margin-top: -1px;
        }
        .adventure-popup .leaflet-popup-tip {
          background: #f2ebd4;
          box-shadow: none;
        }
        .leaflet-container {
          font-family: 'Courier New', monospace;
        }
        /* Tint the map tiles slightly warm */
        .leaflet-tile-pane {
          filter: sepia(12%) saturate(95%) brightness(102%);
        }
      `}</style>
    </div>
  );
}

function PopupContent({ card, cfg }) {
  return (
    <div style={{ padding: "14px 16px", fontFamily: "'Courier New', monospace" }}>
      {/* Status badge */}
      <div style={{
        display: "inline-flex", alignItems: "center", gap: "5px",
        padding: "3px 9px", borderRadius: "4px", marginBottom: "8px",
        background: `${cfg.color}18`,
        border: `1px solid ${cfg.color}50`,
        borderLeft: `3px solid ${cfg.color}`,
      }}>
        <span style={{ fontSize: "12px" }}>{cfg.icon}</span>
        <span style={{ fontSize: "9px", fontWeight: "700", color: cfg.color, letterSpacing: "1px", textTransform: "uppercase" }}>
          {cfg.label}
        </span>
      </div>

      {/* Title */}
      <h3 style={{
        margin: "0 0 6px", fontSize: "14px", fontFamily: "'Georgia', serif",
        color: "#2e2410", lineHeight: 1.3, fontWeight: "bold",
      }}>
        {card.image || "🗺️"} {card.title}
      </h3>

      {/* Description */}
      {card.description && (
        <p style={{
          margin: "0 0 8px", fontSize: "11px", color: "#4a3d28",
          lineHeight: 1.5,
          display: "-webkit-box", WebkitLineClamp: 3,
          WebkitBoxOrient: "vertical", overflow: "hidden",
        }}>
          {card.description}
        </p>
      )}

      {/* Meta row */}
      <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: card.tags?.length ? "6px" : 0 }}>
        {card.budget && (
          <span style={{
            fontSize: "10px", fontWeight: "600", padding: "2px 6px",
            borderRadius: "3px", background: "rgba(154,109,0,0.1)",
            color: "#6a4e00", border: "1px solid rgba(154,109,0,0.2)",
          }}>💰 {card.budget}</span>
        )}
        {card.dates && (
          <span style={{
            fontSize: "10px", fontWeight: "600", padding: "2px 6px",
            borderRadius: "3px", background: "rgba(110,58,24,0.08)",
            color: "#5e3010", border: "1px solid rgba(110,58,24,0.18)",
          }}>📅 {card.dates}</span>
        )}
      </div>

      {/* Tags */}
      {card.tags?.length > 0 && (
        <div style={{ display: "flex", gap: "4px", flexWrap: "wrap" }}>
          {card.tags.slice(0, 4).map(tag => (
            <span key={tag} style={{
              fontSize: "9px", fontWeight: "700", padding: "2px 5px",
              borderRadius: "3px", background: "rgba(100,80,20,0.08)",
              color: "#5c4010", border: "1px solid rgba(100,80,20,0.18)",
              letterSpacing: "0.5px", textTransform: "uppercase",
            }}>{tag}</span>
          ))}
        </div>
      )}

      {/* Coordinates */}
      <div style={{
        marginTop: "8px", paddingTop: "8px",
        borderTop: "1px solid rgba(100,80,20,0.1)",
        fontSize: "9px", color: "#8a7a58", letterSpacing: "0.5px",
      }}>
        📍 {card.latitude.toFixed(4)}, {card.longitude.toFixed(4)}
      </div>
    </div>
  );
}
