import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          background: "linear-gradient(135deg, #F8FAFC 0%, #EEF2FF 100%)",
          color: "#0F172A",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <div
            style={{
              width: "14px",
              height: "52px",
              borderRadius: "7px",
              background: "#4F46E5",
            }}
          />
          <span style={{ fontSize: "34px", fontWeight: 800, letterSpacing: "-1px" }}>
            XER0KHANN
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <span
            style={{
              fontSize: "20px",
              fontWeight: 700,
              color: "#4F46E5",
              letterSpacing: "3px",
            }}
          >
            VERIFIED PKR WALLET MARKETPLACE
          </span>
          <span style={{ fontSize: "62px", fontWeight: 800, lineHeight: 1.05 }}>
            Premium Digital Plans Without Premium Prices
          </span>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: "22px",
            color: "#475569",
          }}
        >
          <span>AI Tools · Streaming · Music · VPN · Software</span>
          <span style={{ color: "#4F46E5", fontWeight: 700 }}>zerokhann.com</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
