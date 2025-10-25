import { ImageResponse } from "next/og";
import { siteConfig } from "@/lib/siteConfig";

export const runtime = "edge";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  const host = (() => {
    try {
      return new URL(siteConfig.url).host;
    } catch {
      const sanitized = siteConfig.url.replace(/^https?:\/\//, "");
      return sanitized.endsWith("/") ? sanitized.slice(0, -1) : sanitized;
    }
  })();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 96px",
          color: "#f8fafc",
          backgroundImage:
            "linear-gradient(145deg, #0f172a 0%, #1d4ed8 38%, #0ea5e9 100%)",
          position: "relative",
          fontFamily: "'Inter', 'Segoe UI', sans-serif",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "radial-gradient(circle at 12% 20%, rgba(165,243,252,0.16) 0%, rgba(209,250,229,0) 45%), radial-gradient(circle at 88% 82%, rgba(192,132,252,0.18) 0%, rgba(99,102,241,0) 55%)",
            opacity: 0.9,
          }}
        />

        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            gap: "24px",
          }}
        >
          <div
            style={{
              width: "120px",
              height: "120px",
              borderRadius: "32px",
              backgroundImage:
                "linear-gradient(140deg, rgba(79,70,229,0.9) 0%, rgba(99,102,241,0.9) 50%, rgba(14,165,233,0.9) 100%)",
              boxShadow: "0 28px 60px rgba(30,64,175,0.45)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <span
              style={{
                fontSize: "64px",
                fontWeight: 700,
                letterSpacing: "-0.04em",
              }}
            >
              F
            </span>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            <span
              style={{
                fontSize: "40px",
                fontWeight: 600,
                letterSpacing: "-0.02em",
              }}
            >
              {siteConfig.name}
            </span>
            <span
              style={{
                fontSize: "24px",
                color: "rgba(226,232,240,0.82)",
                maxWidth: "620px",
                lineHeight: 1.3,
              }}
            >
              {siteConfig.tagline}
            </span>
          </div>
        </div>

        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(241,245,249,0.18)",
            marginTop: "auto",
            paddingTop: "36px",
            fontSize: "24px",
            color: "rgba(226,232,240,0.9)",
          }}
        >
          <span style={{ fontWeight: 500 }}>Anonymous feedback, on your terms.</span>
          <span style={{ fontWeight: 400 }}>{host}</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
