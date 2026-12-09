import { ImageResponse } from "next/og";

import { AX_PATHS } from "@/components/brand/AxMark";

/**
 * Dark social-sharing card (Open Graph + Twitter). Satori can't read CSS
 * variables, so the token values are repeated here; keep them in sync with
 * app/globals.css.
 */
const colors = {
  bg: "#0b1018",
  surface: "#121925",
  surfaceRaised: "#1a2332",
  border: "#243044",
  fg: "#e7ecf3",
  fgMuted: "#a3aebf",
  fgSubtle: "#8290a3",
  accent: "#5b9dff",
  highlight: "#ffb547",
};

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_ALT = "AXScout — baseball intelligence for every matchup";

const pills = ["Predictions", "Team & player trends", "Scouting reports", "Pitcher archetypes"];

export function renderOgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: colors.bg,
          backgroundImage: `radial-gradient(circle at 88% 8%, rgba(91,157,255,0.28), transparent 45%), radial-gradient(circle at 20% 110%, rgba(255,181,71,0.14), transparent 40%)`,
          color: colors.fg,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <svg width="84" height="84" viewBox="0 0 64 64" fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
            <path d={AX_PATHS.a} stroke={colors.fg} />
            <path d={AX_PATHS.x} stroke={colors.accent} />
          </svg>
          <div style={{ display: "flex", fontSize: 52, fontWeight: 800, letterSpacing: -1 }}>
            <span>AX</span>
            <span style={{ color: colors.accent }}>Scout</span>
          </div>
          <div
            style={{
              display: "flex",
              marginLeft: 12,
              padding: "6px 16px",
              borderRadius: 999,
              border: `1px solid rgba(91,157,255,0.4)`,
              background: "rgba(91,157,255,0.12)",
              color: colors.accent,
              fontSize: 22,
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: 2,
            }}
          >
            Beta
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", flexWrap: "wrap", fontSize: 76, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2, maxWidth: 980 }}>
            <span>Baseball intelligence for&nbsp;</span>
            <span style={{ color: colors.accent }}>every matchup.</span>
          </div>
          <div style={{ display: "flex", marginTop: 24, fontSize: 30, color: colors.fgMuted, maxWidth: 940, lineHeight: 1.35 }}>
            Explainable MLB leans, Statcast trends, and side-by-side scouting reports.
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", gap: 12 }}>
            {pills.map((pill) => (
              <div
                key={pill}
                style={{
                  display: "flex",
                  padding: "10px 20px",
                  borderRadius: 999,
                  border: `1px solid ${colors.border}`,
                  background: colors.surfaceRaised,
                  color: colors.fgMuted,
                  fontSize: 22,
                }}
              >
                {pill}
              </div>
            ))}
          </div>
          <div style={{ display: "flex", width: 14, height: 14, borderRadius: 999, background: colors.highlight }} />
        </div>
      </div>
    ),
    { ...OG_SIZE }
  );
}
