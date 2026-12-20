import type { CSSProperties, ReactNode, SVGProps } from "react";

// Drawing helpers shared by the side-margin scenes (margin-scenes.tsx, margin-sim-scenes.tsx). Every scene is drawn in
// a 300 x 900 box. Paths with class "d" draw themselves in as their scene fades in; "dk" paths draw with scene progress.

export const f = (n: number) => +n.toFixed(1);
export const D = (p: SVGProps<SVGPathElement>) => <path className="d" pathLength={1} {...p} />;
/** A line that draws itself as the reader moves through its scene (class "dk"), not just as the scene fades in. */
export const DK = (p: SVGProps<SVGPathElement>) => <path className="dk" pathLength={1} {...p} />;
/** Text; `c="tacc"` sets it in the accent colour. */
export const T = ({ x, y, a = "start", s = 8, c, children }: { x: number; y: number; a?: "start" | "middle" | "end"; s?: number; c?: string; children: ReactNode }) => (
  <text x={x} y={y} textAnchor={a} fontSize={s} className={c}>{children}</text>
);

export const line = (x1: number, y1: number, x2: number, y2: number) => `M${f(x1)},${f(y1)}L${f(x2)},${f(y2)}`;
export function arrow(x1: number, y1: number, x2: number, y2: number, h = 5) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const p = (da: number) => `${f(x2 - h * Math.cos(a + da))},${f(y2 - h * Math.sin(a + da))}`;
  return `${line(x1, y1, x2, y2)}M${p(0.4)}L${f(x2)},${f(y2)}L${p(-0.4)}`;
}
// Dimension line: arrowheads at both ends.
export function dim(x1: number, y1: number, x2: number, y2: number) {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  return arrow(mx, my, x2, y2) + arrow(mx, my, x1, y1);
}
export const CENTERLINE = "10 3 2 3";

type Pair = readonly [number, number];
export const polyline = (pts: Pair[]) => `M${pts.map((p) => p.join(",")).join("L")}`;

/** Smooth curve through the points (Catmull-Rom, as cubic Beziers). */
export function spline(pts: Pair[]) {
  let d = `M${f(pts[0][0])},${f(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)},${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)},${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])},${f(p2[1])}`;
  }
  return d;
}

/** Linear interpolation of y at x along a polyline whose x values increase. */
export function lerpAt(pts: readonly Pair[], x: number) {
  for (let i = 1; i < pts.length; i++) {
    if (x <= pts[i][0]) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
      return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0 || 1);
    }
  }
  return pts[pts.length - 1][1];
}

// ---------- Charts ----------
// A plot box in drawing units plus the data range it maps: px / py turn data into drawing coordinates.

export type Plot = { x: number; y: number; w: number; h: number; x0: number; x1: number; y0: number; y1: number };
export const px = (p: Plot, v: number) => f(p.x + ((v - p.x0) / (p.x1 - p.x0)) * p.w);
export const py = (p: Plot, v: number) => f(p.y + p.h - ((v - p.y0) / (p.y1 - p.y0)) * p.h);
export const curve = (p: Plot, pts: readonly Pair[]) => polyline(pts.map(([x, y]): Pair => [+px(p, x), +py(p, y)]));

/** Axes, light gridlines and tick labels for a plot. */
export function Frame({ p, xt, yt, xf = String, yf = String }: { p: Plot; xt: number[]; yt: number[]; xf?: (v: number) => string; yf?: (v: number) => string }) {
  const bottom = p.y + p.h;
  return (
    <>
      {yt.map((v) => (
        <g key={`y${v}`}>
          {v !== p.y0 && <D d={line(p.x, py(p, v), p.x + p.w, py(p, v))} opacity={0.22} />}
          <T x={p.x - 5} y={+py(p, v) + 3} a="end" s={8}>{yf(v)}</T>
        </g>
      ))}
      {xt.map((v) => (
        <g key={`x${v}`}>
          <path d={line(px(p, v), bottom, px(p, v), bottom + 4)} />
          <T x={+px(p, v)} y={bottom + 14} a="middle" s={8}>{xf(v)}</T>
        </g>
      ))}
      <D d={line(p.x, bottom, p.x + p.w, bottom) + line(p.x, p.y, p.x, bottom)} />
    </>
  );
}

/** Vertical hairline that sweeps across a plot of width `w` as the reader scrolls through the scene (see .ma-sweep). */
export const Sweep = ({ p }: { p: Plot }) => (
  <path className="ma-sweep acc" d={line(p.x, p.y - 4, p.x, p.y + p.h)} style={{ "--sw": `${p.w}px` } as CSSProperties} />
);

/** Dot that rides a polyline as the reader scrolls through the scene (CSS offset-path; hidden where unsupported). */
export const Rider = ({ path }: { path: string }) => (
  <circle className="dot ma-rider" r={3.4} style={{ offsetPath: `path("${path}")` }} />
);
