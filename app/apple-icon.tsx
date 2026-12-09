import { ImageResponse } from "next/og";

import { AX_PATHS } from "@/components/brand/AxMark";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0b1018",
        }}
      >
        <svg
          width="128"
          height="128"
          viewBox="0 0 64 64"
          fill="none"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={AX_PATHS.a} stroke="#e7ecf3" />
          <path d={AX_PATHS.x} stroke="#5b9dff" />
        </svg>
      </div>
    ),
    { ...size }
  );
}
