import { ImageResponse } from "next/og";

export const alt = "Katautan — Teka-teki Kata Harian";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Difficulty palette (matches the in-app 2×2 logo mark).
const TILES = ["#f2c84b", "#8fc04e", "#6aa3e0", "#b07ad1"];

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#ffffff",
        }}
      >
        {/* 2×2 brand mark */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "12px",
            marginBottom: "44px",
          }}
        >
          <div style={{ display: "flex", gap: "12px" }}>
            <div style={{ width: 76, height: 76, borderRadius: 16, backgroundColor: TILES[0] }} />
            <div style={{ width: 76, height: 76, borderRadius: 16, backgroundColor: TILES[1] }} />
          </div>
          <div style={{ display: "flex", gap: "12px" }}>
            <div style={{ width: 76, height: 76, borderRadius: 16, backgroundColor: TILES[2] }} />
            <div style={{ width: 76, height: 76, borderRadius: 16, backgroundColor: TILES[3] }} />
          </div>
        </div>

        <div
          style={{
            fontSize: 108,
            fontWeight: 800,
            color: "#0f172a",
            letterSpacing: "-3px",
          }}
        >
          Katautan
        </div>
        <div style={{ fontSize: 38, color: "#64748b", marginTop: "14px" }}>
          Teka-teki kata harian
        </div>
        <div style={{ fontSize: 26, color: "#94a3b8", marginTop: "40px" }}>
          Temukan tautan antar 16 kata · setiap hari
        </div>
      </div>
    ),
    { ...size }
  );
}
