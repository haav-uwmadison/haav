import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Haav: Highly Amphibious / Autonomous Vessel, a student team building an autonomous boat from the ground up";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// The brand board's dark tile (design.haav.build): the wordmark and tagline in Schibsted Grotesk Bold capitals, paper on
// night, with the emerald bar across the top. Flat colour, no gradient. The font file is the OFL-licensed static Bold.
const NIGHT = "#0a0a0a", PAPER = "#ffffff", ZINC = "#a1a1aa", EMERALD = "#10b981";
const mark = "Schibsted Grotesk";

export default async function Image() {
  const bold = await readFile(join(process.cwd(), "src/app/fonts/SchibstedGrotesk-Bold.ttf"));
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: NIGHT, fontFamily: mark, fontWeight: 700 }}>
        <div style={{ display: "flex", height: 16, background: EMERALD }} />
        <div style={{ display: "flex", flex: 1, flexDirection: "column", justifyContent: "space-between", padding: "72px 80px" }}>
          <div style={{ display: "flex", fontSize: 24, letterSpacing: 5, color: EMERALD, textTransform: "uppercase" }}>
            Student team · Autonomous boat
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 188, lineHeight: 1, letterSpacing: 56, color: PAPER, textTransform: "uppercase" }}>Haav</div>
            <div style={{ display: "flex", marginTop: 44, fontSize: 32, letterSpacing: 6.4, color: ZINC, textTransform: "uppercase" }}>
              Highly Amphibious / Autonomous Vessel
            </div>
          </div>
          <div style={{ display: "flex", fontSize: 24, letterSpacing: 5, color: "#71717a", textTransform: "uppercase" }}>
            UW–Madison · haav.build
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: mark, data: bold, style: "normal", weight: 700 }] }
  );
}
