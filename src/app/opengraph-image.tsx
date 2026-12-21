import { ImageResponse } from "next/og";
import { siteConfig } from "@/config/site";
import {
  UPSHIFT_ARROW_PATH,
  UPSHIFT_RIBBON_PATH,
} from "@/components/brand/BrandMark";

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
          justifyContent: "space-between",
          backgroundColor: "#050505",
          color: "#f5f7f2",
          padding: "72px 84px",
          backgroundImage:
            "radial-gradient(circle at 82% 28%, rgba(209,240,51,0.18), transparent 44%)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "20px",
          }}
        >
          <svg width="114" height="42" viewBox="0 0 170 63" fill="none">
            <path d={UPSHIFT_RIBBON_PATH} fill="#D1F033" />
            <path d={UPSHIFT_ARROW_PATH} fill="#D1F033" />
          </svg>
          <span
            style={{
              fontSize: 28,
              fontWeight: 700,
              letterSpacing: "0.08em",
              fontStyle: "italic",
            }}
          >
            {siteConfig.name}
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "baseline",
              gap: "0 18px",
              fontSize: 76,
              fontWeight: 700,
              lineHeight: 1.02,
              letterSpacing: "-0.04em",
              maxWidth: 940,
            }}
          >
            <span>Your Business</span>
            <span>Deserves an</span>
            <span style={{ color: "#D1F033" }}>Upgrade.</span>
          </div>
          <div
            style={{
              fontSize: 26,
              color: "#a1a8a2",
              maxWidth: 780,
              lineHeight: 1.4,
            }}
          >
            Digital growth, web engineering, SEO/GEO/AEO, branding, AI
            automation, CRM &amp; custom business systems.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(255,255,255,0.12)",
            paddingTop: "24px",
            fontSize: 20,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "#D1F033",
          }}
        >
          <span>{siteConfig.tagline}</span>
          <span style={{ color: "#6e756f" }}>{siteConfig.footerTagline}</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
