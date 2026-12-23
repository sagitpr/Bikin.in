import { ImageResponse } from "next/og";
import { siteConfig } from "@/config/site";

export const alt = `${siteConfig.name} — ${siteConfig.tagline}`;
export const size = {
  width: 1200,
  height: 630,
};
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
          justifyContent: "center",
          padding: "72px",
          background: "linear-gradient(135deg, #0b63d6 0%, #074294 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            fontSize: "52px",
            fontWeight: 800,
            letterSpacing: "-0.03em",
          }}
        >
          <span>bikin.</span>
          <span
            style={{
              backgroundColor: "#ffffff",
              color: "#0a56b8",
              padding: "4px 16px",
              borderRadius: "12px",
            }}
          >
            in
          </span>
        </div>
        <div
          style={{
            marginTop: "28px",
            fontSize: "38px",
            fontWeight: 700,
            maxWidth: "880px",
            lineHeight: 1.2,
          }}
        >
          {siteConfig.tagline}
        </div>
        <div
          style={{
            marginTop: "20px",
            fontSize: "24px",
            color: "#dbeafe",
            maxWidth: "880px",
            lineHeight: 1.4,
          }}
        >
          Makalah &amp; Dokumen • Web Development • UI/UX Design • IoT Project
        </div>
      </div>
    ),
    { ...size }
  );
}
