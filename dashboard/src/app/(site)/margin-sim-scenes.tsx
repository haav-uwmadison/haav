import {
  BLADE, BLADE_INFO, CFD_RAMP, COOLING_INFO, COOLING_RUN, HULL_SECTIONS, HYDROSTATICS, LOADING, MOTOR_CURVE, MOTOR_SPEC,
  POWER_CHAIN, PROP_CURVE, RESISTANCE, THRUST,
} from "./margin-data";
import { CENTERLINE, D, DK, Frame, Rider, Sweep, T, arrow, curve, dim, f, lerpAt, line, polyline, px, py, spline, type Plot } from "./margin-draw";

// Margin scenes drawn from the Haav simulation site's own model output (sim.haav.build): the v6 hull, its weight study,
// the default pack / motor / prop design, the lifting-line blade and the cooling run. The numbers live in margin-data.ts.
// Each scene sits opposite its pair in margin-scenes.tsx's LEFT_SCENES / RIGHT_SCENES lists.

type Pair = readonly [number, number];
const n0 = (x: number) => Math.round(x).toString();
const n1 = (x: number) => x.toFixed(1);
const TWO_PI = 2 * Math.PI;

/** End-of-line labels pushed apart so none overlap: `ys` are the wanted baselines, returned in the same order. */
function spread(ys: number[], gap: number) {
  const order = ys.map((y, i) => [y, i] as const).sort((a, b) => a[0] - b[0]);
  const out = new Array<number>(ys.length);
  let prev = -Infinity;
  for (const [y, i] of order) {
    prev = Math.max(y, prev + gap);
    out[i] = prev;
  }
  return out;
}

// ---------- Hull form: the real v6 sections ----------

const SECTION = (sta: number) => HULL_SECTIONS.find((r) => r[0] === sta)!;
const DWL_IN = (HYDROSTATICS.draftAft + HYDROSTATICS.draftFwd) / 2;

export function BodyPlan() {
  const cx = 150, base = 378, s = 14, H = 12;
  const y = (z: number) => base - z * s;
  // One half-section: keel -> main-V chine -> reverse chine, then up the topsides where the hull is full beam.
  const half = (sta: number, side: -1 | 1) => {
    const [, outer, mainV, kz, oz, iz] = SECTION(sta);
    const x = (b: number) => cx + side * (b / 2) * s;
    const full = outer > 15.99;
    return {
      d: `M${cx},${f(y(kz))}L${f(x(mainV))},${f(y(iz))}L${f(x(outer))},${f(y(oz))}${full ? `L${f(x(outer))},${f(y(H))}` : ""}`,
      lx: x(outer), ly: (full ? y(H) : y(oz)) - 6,
    };
  };
  const aft: [number, string | null][] = [[0, "0–48"], [48, null], [54, "54"]];
  const fwd: [number, string | null][] = [[54, null], [60, "60"], [66, "66"], [70, "70"]];

  // Keel and chine profile, and the half-breadth plan, share a station axis.
  const x0 = 30, sx = 240 / 72, zb = 575, zs = 8;
  const X = (sta: number) => x0 + sta * sx;
  const Y = (z: number) => zb - z * zs;
  const keel = HULL_SECTIONS.map((r): Pair => [X(r[0]), Y(r[3])]);
  const chine = HULL_SECTIONS.map((r): Pair => [X(r[0]), Y(r[4])]);
  const yc = 700, sp = sx;
  const top = HULL_SECTIONS.map((r): Pair => [X(r[0]), yc - (r[1] / 2) * sp]);
  const bot = HULL_SECTIONS.map((r): Pair => [X(r[0]), yc + (r[1] / 2) * sp]);
  const nose: Pair = [X(72), yc];
  const inner = (sg: 1 | -1) => HULL_SECTIONS.map((r): Pair => [X(r[0]), yc + sg * (r[2] / 2) * sp]);
  const beta = (15 * Math.PI) / 180;
  return (
    <>
      <T x={cx} y={112} a="middle" s={10}>BODY PLAN</T>
      <T x={cx} y={127} a="middle" s={8}>HULL v6, STATIONS IN INCHES FORWARD OF THE TRANSOM</T>
      <path d={line(cx - 124, base, cx + 124, base)} strokeDasharray={CENTERLINE} opacity={0.7} />
      <T x={cx + 126} y={base - 3} s={8}>BL</T>
      <path d={line(cx, y(H) - 12, cx, base + 14)} strokeDasharray={CENTERLINE} opacity={0.7} />
      <path d={line(cx - 120, y(DWL_IN), cx + 120, y(DWL_IN))} strokeDasharray="4 3" opacity={0.55} className="acc" />
      <T x={cx + 122} y={y(DWL_IN) + 3} s={8} c="tacc">DWL</T>
      {aft.map(([sta, label], i) => {
        const h = half(sta, -1);
        return (
          <g key={`a${sta}`}>
            <D d={h.d} opacity={0.55 + i * 0.22} />
            {label && <T x={h.lx} y={h.ly} a="middle" s={8}>{label}</T>}
          </g>
        );
      })}
      {fwd.map(([sta, label], i) => {
        const h = half(sta, 1);
        return (
          <g key={`f${sta}`}>
            <D d={h.d} opacity={0.55 + i * 0.15} />
            {label && <T x={h.lx} y={h.ly} a="middle" s={8}>{label}</T>}
          </g>
        );
      })}
      <D d={`M${cx - 50},${base}A50,50 0 0 1 ${f(cx - 50 * Math.cos(beta))},${f(base - 50 * Math.sin(beta))}`} className="d acc" />
      <T x={cx - 68} y={base - 9} a="middle" s={9} c="tacc">15°</T>
      <T x={cx - 104} y={base + 14} a="middle" s={8}>AFT</T>
      <T x={cx + 104} y={base + 14} a="middle" s={8}>FWD</T>
      <path d={line(cx - 98, y(1.79) + 1, 84, base + 40)} opacity={0.6} />
      <T x={78} y={base + 44} a="end" s={8}>REVERSE CHINE −5°</T>
      <D d={dim(cx - 112, base + 58, cx + 112, base + 58) + line(cx - 112, y(1.79) + 6, cx - 112, base + 64) + line(cx + 112, y(1.79) + 6, cx + 112, base + 64)} opacity={0.7} />
      <T x={cx} y={base + 54} a="middle" s={8}>BEAM 16.0 IN</T>

      <T x={x0} y={zb - 100} s={9}>KEEL AND CHINE PROFILE</T>
      <path d={line(X(0), zb, X(72), zb)} opacity={0.5} />
      <D d={polyline([[X(0), Y(12)], [X(0), zb]] as Pair[])} opacity={0.8} />
      <D d={line(X(0), Y(12), X(70), Y(12))} opacity={0.3} />
      <path d={line(X(0) - 4, Y(DWL_IN), X(72) + 4, Y(DWL_IN))} strokeDasharray="4 3" opacity={0.55} className="acc" />
      <D d={spline(chine)} opacity={0.75} />
      <D d={spline(keel)} />
      {[0, 12, 24, 36, 48, 60, 70].map((sta) => (
        <g key={sta}>
          <path d={line(X(sta), zb, X(sta), zb + 4)} />
          <T x={X(sta)} y={zb + 14} a="middle" s={8}>{sta}</T>
        </g>
      ))}
      <T x={X(10)} y={Y(1.79) - 5} s={8}>OUTER CHINE</T>
      <T x={X(61)} y={zb - 6} a="middle" s={8}>KEEL</T>

      <T x={x0} y={yc - 60} s={9}>HALF-BREADTH PLAN</T>
      <D d={spline(top) + `L${f(nose[0])},${f(nose[1])}`} />
      <D d={spline(bot) + `L${f(nose[0])},${f(nose[1])}`} />
      <D d={spline(inner(-1))} opacity={0.45} />
      <D d={spline(inner(1))} opacity={0.45} />
      <D d={line(X(0), yc - 8 * sp, X(0), yc + 8 * sp)} />
      <path d={line(X(0) - 8, yc, X(72) + 8, yc)} strokeDasharray={CENTERLINE} opacity={0.7} />
      <T x={X(36)} y={yc - 8 * sp - 6} a="middle" s={8}>CHINE BEAM 16.0 IN</T>
      <T x={X(36)} y={yc + 8 * sp + 14} a="middle" s={8}>MAIN V 14.0 IN</T>

      <T x={cx} y={792} a="middle" s={8}>LOA 72 IN · HEIGHT 12 IN · DEADRISE 15° AT THE TRANSOM</T>
      <T x={cx} y={806} a="middle" s={8}>SECTIONS FROM THE SIM HULL TABLE, v6 2026-11-11</T>
    </>
  );
}

// ---------- Resistance and thrust: the weight study ----------

export function ResistanceStudy() {
  const p: Plot = { x: 48, y: 168, w: 206, h: 290, x0: 0, x1: 30, y0: 0, y1: 40 };
  const keys = Object.keys(RESISTANCE) as (keyof typeof RESISTANCE)[];
  const series = keys.map((k) => RESISTANCE[k].map((v, mph): Pair => [mph, v]));
  const iBase = keys.indexOf("161");
  const labelY = spread(series.map((s) => +py(p, s[30][1]) + 3), 9.5);
  const peak = series[iBase].filter(([mph]) => mph <= 15).reduce((a, b) => (b[1] > a[1] ? b : a));

  const t: Plot = { x: 48, y: 572, w: 206, h: 150, x0: 0, x1: 30, y0: 0, y1: 105 };
  const need = THRUST.pts.map((r): Pair => [r[0], r[1]]);
  const steady = THRUST.pts.map((r): Pair => [r[0], r[2]]);
  const burst = THRUST.pts.map((r): Pair => [r[0], r[3]]);
  const tLabels = spread([lerpAt(need, 30), lerpAt(steady, 30), lerpAt(burst, 30)].map((v) => +py(t, v) + 3), 10);
  const topY = lerpAt(need, THRUST.top);
  return (
    <>
      <T x={150} y={112} a="middle" s={10}>WHAT MOVES RESISTANCE: MASS</T>
      <T x={150} y={127} a="middle" s={8}>SAVITSKY STUDY, HULL v6, 145–193 LB</T>
      <Frame p={p} xt={[0, 5, 10, 15, 20, 25, 30]} yt={[0, 10, 20, 30, 40]} />
      <T x={p.x - 5} y={p.y - 10} a="end" s={8}>LBF</T>
      <T x={p.x + p.w} y={p.y + p.h + 27} a="end" s={8}>BOAT SPEED, MPH</T>
      <path d={curve(p, CFD_RAMP.filter((r) => r[0] <= 20))} strokeDasharray="3 3" opacity={0.55} />
      {series.map((s, i) => i !== iBase && <D key={keys[i]} d={curve(p, s)} opacity={0.3 + (i / (keys.length - 1)) * 0.5} />)}
      <D d={curve(p, series[iBase])} className="d acc" strokeWidth={1.6} />
      <circle cx={px(p, peak[0])} cy={py(p, peak[1])} r={2.6} className="dot" />
      {keys.map((k, i) => <T key={k} x={p.x + p.w + 5} y={labelY[i]} s={8} c={i === iBase ? "tacc" : undefined}>{k} LB</T>)}
      <Rider path={curve(p, series[iBase])} />
      <T x={p.x} y={p.y + p.h + 44} s={8}>● HUMP {n1(peak[1])} LBF AT {peak[0]} MPH, 161 LB</T>
      <T x={p.x} y={p.y + p.h + 57} s={8}>- - CFD SPEED RAMP TO 20 MPH (RUNS HIGH)</T>
      <T x={p.x} y={p.y + p.h + 70} s={8}>LIGHTER LINES ARE LOWER WEIGHTS</T>

      <T x={t.x} y={t.y - 14} s={9}>THRUST REQUIRED VS AVAILABLE</T>
      <Frame p={t} xt={[0, 10, 20, 30]} yt={[0, 25, 50, 75, 100]} />
      <D d={curve(t, burst)} opacity={0.5} />
      <D d={curve(t, steady)} opacity={0.85} />
      <D d={curve(t, need)} className="d acc" strokeWidth={1.6} />
      <T x={t.x + t.w + 5} y={tLabels[0]} s={8} c="tacc">NEED</T>
      <T x={t.x + t.w + 5} y={tLabels[1]} s={8}>STEADY</T>
      <T x={t.x + t.w + 5} y={tLabels[2]} s={8}>BURST</T>
      <path d={line(px(t, THRUST.top), py(t, topY), px(t, THRUST.top), t.y + t.h)} strokeDasharray="2 3" className="acc" opacity={0.8} />
      <circle cx={px(t, THRUST.top)} cy={py(t, topY)} r={2.8} className="dot" />
      <T x={+px(t, THRUST.top) - 5} y={+py(t, topY) + 15} a="end" s={8} c="tacc">TOP {n1(THRUST.top)} MPH</T>
      <T x={t.x + t.w} y={t.y + t.h + 27} a="end" s={8}>MPH</T>
      <T x={t.x - 5} y={t.y - 2} a="end" s={8}>LBF</T>
      <T x={150} y={t.y + t.h + 50} a="middle" s={8}>180 LB BOAT, 2 MOTORS, 48 V 90 AH PACK</T>
      <T x={150} y={t.y + t.h + 63} a="middle" s={8}>STEADY 72 A · BURST 135 A · HUMP NEEDS {n1(THRUST.hump)} LBF</T>
    </>
  );
}

// ---------- Weight and balance ----------

export function WeightBalance() {
  const x0 = 18, sc = 3.65;
  const X = (inch: number) => x0 + inch * sc;
  const zb = 300, zs = sc * 2, Y = (z: number) => zb - z * zs;
  const yc = 385;
  const keel = HULL_SECTIONS.map((r): Pair => [X(r[0]), Y(r[3])]);
  const chine = HULL_SECTIONS.map((r): Pair => [X(r[0]), Y(r[4])]);
  const top = HULL_SECTIONS.map((r): Pair => [X(r[0]), yc - (r[1] / 2) * sc]);
  const bot = HULL_SECTIONS.map((r): Pair => [X(r[0]), yc + (r[1] / 2) * sc]);
  const nose: Pair = [X(72), yc];
  const [, cgFwd, cgUp] = HYDROSTATICS.cg;
  const rad = (lb: number) => Math.sqrt(lb) * 1.05;
  const name = (n: string) => n.replace(/ assembly$/i, "").replace("Printed ", "").replace("Starboard", "Stbd").toUpperCase();
  const total = LOADING.reduce((a, r) => a + r[1], 0);
  const ty = 462, rowH = 13;
  const batteries = LOADING.filter((r) => r[0].startsWith("Battery")).reduce((a, r) => a + r[1], 0);
  const shares: [string, number][] = [
    ["BATTERIES", batteries],
    ["HULL SHELL", LOADING.filter((r) => r[0].includes("hull shell")).reduce((a, r) => a + r[1], 0)],
    ["PAYLOAD", LOADING.filter((r) => r[0].includes("payload")).reduce((a, r) => a + r[1], 0)],
    ["MOTORS", LOADING.filter((r) => r[0].includes("motor")).reduce((a, r) => a + r[1], 0)],
  ];
  const starts = LOADING.map((_, i) => (LOADING.slice(0, i).reduce((s, r) => s + r[1], 0) / total) * 264);
  const by = ty + (LOADING.length + 3) * rowH + 50;
  return (
    <>
      <T x={150} y={112} a="middle" s={10}>WEIGHT AND BALANCE</T>
      <T x={150} y={127} a="middle" s={8}>HULL v6, {n1(HYDROSTATICS.lb)} LB LOADED, TWO VIEWS ON ONE STATION AXIS</T>

      <T x={x0} y={Y(12) - 18} s={8}>PROFILE, VERTICAL ×2</T>
      <D d={polyline([[X(0), Y(12)], [X(0), zb]] as Pair[])} opacity={0.8} />
      <D d={line(X(0), Y(12), X(70), Y(12))} opacity={0.35} />
      <D d={spline(chine)} opacity={0.7} />
      <D d={spline(keel)} />
      <path d={line(X(0) - 4, Y(HYDROSTATICS.draftAft), X(72), Y(HYDROSTATICS.draftFwd))} strokeDasharray="4 3" className="acc" opacity={0.8} />
      <T x={X(72)} y={Y(12) - 8} a="end" s={8} c="tacc">- - WATERLINE</T>
      {LOADING.map((r, i) => (
        <g key={r[0]}>
          <D d={`M${f(X(r[2]) - rad(r[1]))},${f(Y(r[3]))}a${f(rad(r[1]))},${f(rad(r[1]))} 0 1 0 ${f(2 * rad(r[1]))},0a${f(rad(r[1]))},${f(rad(r[1]))} 0 1 0 ${f(-2 * rad(r[1]))},0`} opacity={0.85} />
          <T x={X(r[2])} y={Y(r[3]) - rad(r[1]) - 3} a="middle" s={7}>{i + 1}</T>
        </g>
      ))}

      <T x={x0} y={yc - 8 * sc - 12} s={8}>PLAN</T>
      <D d={spline(top) + `L${f(nose[0])},${f(nose[1])}`} />
      <D d={spline(bot) + `L${f(nose[0])},${f(nose[1])}`} />
      <D d={line(X(0), yc - 8 * sc, X(0), yc + 8 * sc)} />
      <path d={line(X(0) - 6, yc, X(72) + 6, yc)} strokeDasharray={CENTERLINE} opacity={0.6} />
      {LOADING.map((r, i) => (
        <g key={r[0]}>
          <D d={`M${f(X(r[2]) - rad(r[1]))},${f(yc + r[4] * sc)}a${f(rad(r[1]))},${f(rad(r[1]))} 0 1 0 ${f(2 * rad(r[1]))},0a${f(rad(r[1]))},${f(rad(r[1]))} 0 1 0 ${f(-2 * rad(r[1]))},0`} opacity={0.85} />
          <T x={X(r[2])} y={yc + r[4] * sc + 2.6} a="middle" s={7}>{i + 1}</T>
        </g>
      ))}

      <path d={line(X(cgFwd), Y(12) - 8, X(cgFwd), yc + 8 * sc + 8)} strokeDasharray="2 3" className="acc" opacity={0.8} />
      <circle cx={X(cgFwd)} cy={Y(cgUp)} r={5} className="acc" />
      <path d={`M${f(X(cgFwd) - 9)},${f(Y(cgUp))}h18M${f(X(cgFwd))},${f(Y(cgUp) - 9)}v18`} className="acc" />
      <circle cx={X(cgFwd)} cy={yc} r={5} className="acc" />
      <path d={`M${f(X(cgFwd) - 9)},${yc}h18M${f(X(cgFwd))},${yc - 9}v18`} className="acc" />
      <D d={dim(X(0), yc + 8 * sc + 24, X(cgFwd), yc + 8 * sc + 24) + line(X(0), yc + 8 * sc + 16, X(0), yc + 8 * sc + 30) + line(X(cgFwd), yc + 8 * sc + 16, X(cgFwd), yc + 8 * sc + 30)} opacity={0.7} />
      <T x={X(cgFwd / 2)} y={yc + 8 * sc + 21} a="middle" s={8}>LCG {n1(cgFwd)}</T>
      <T x={X(cgFwd) + 5} y={Y(12) - 8} s={8} c="tacc">VCG {n1(cgUp)}</T>

      <D d={`M${x0},${ty}h264v${(LOADING.length + 2) * rowH + 2}h-264zM${x0},${ty + rowH}h264M${x0},${ty + rowH * (LOADING.length + 1)}h264`} opacity={0.8} />
      <T x={x0 + 8} y={ty + 10} a="middle" s={8}>#</T>
      <T x={x0 + 22} y={ty + 10} s={8}>PART</T>
      <T x={x0 + 176} y={ty + 10} a="end" s={8}>LB</T>
      <T x={x0 + 218} y={ty + 10} a="end" s={8}>FWD</T>
      <T x={x0 + 258} y={ty + 10} a="end" s={8}>UP</T>
      {LOADING.map((r, i) => (
        <g key={r[0]}>
          <T x={x0 + 8} y={ty + rowH + 10 + i * rowH} a="middle" s={8}>{i + 1}</T>
          <T x={x0 + 22} y={ty + rowH + 10 + i * rowH} s={8}>{name(r[0])}</T>
          <T x={x0 + 176} y={ty + rowH + 10 + i * rowH} a="end" s={8}>{n1(r[1])}</T>
          <T x={x0 + 218} y={ty + rowH + 10 + i * rowH} a="end" s={8}>{n1(r[2])}</T>
          <T x={x0 + 258} y={ty + rowH + 10 + i * rowH} a="end" s={8}>{n1(r[3])}</T>
        </g>
      ))}
      <T x={x0 + 22} y={ty + rowH + 10 + LOADING.length * rowH} s={8} c="tacc">TOTAL</T>
      <T x={x0 + 176} y={ty + rowH + 10 + LOADING.length * rowH} a="end" s={8} c="tacc">{n1(HYDROSTATICS.lb)}</T>
      <T x={x0 + 218} y={ty + rowH + 10 + LOADING.length * rowH} a="end" s={8} c="tacc">{n1(cgFwd)}</T>
      <T x={x0 + 258} y={ty + rowH + 10 + LOADING.length * rowH} a="end" s={8} c="tacc">{n1(cgUp)}</T>

      <T x={x0} y={by - 12} s={8}>SHARE OF ALL-UP WEIGHT</T>
      {LOADING.map((r, i) => {
        const w = (r[1] / total) * 264, xs = x0 + starts[i];
        return (
          <g key={r[0]}>
            <D d={`M${f(xs)},${by}h${f(w)}v18h${f(-w)}z`} opacity={0.8} />
            {w > 12 && <T x={xs + w / 2} y={by + 12} a="middle" s={7}>{i + 1}</T>}
          </g>
        );
      })}
      {shares.map(([label, lb], i) => (
        <T key={label} x={x0 + (i % 2) * 140} y={by + 36 + Math.floor(i / 2) * 13} s={8}>{label} {Math.round((lb / total) * 100)}%</T>
      ))}
      <T x={x0} y={by + 70} s={8}>DRAFT {n1(HYDROSTATICS.draftAft)} AFT, {n1(HYDROSTATICS.draftFwd)} FWD IN · TRIM {HYDROSTATICS.trim}° · GM {n1(HYDROSTATICS.gm)} IN</T>
    </>
  );
}

// ---------- Power chain ----------

export function PowerChain() {
  const c = POWER_CHAIN;
  // Watts at each stage; the width of the band is proportional to it.
  const p1 = c.elecW * c.n, p0 = p1 / c.escEff, p2 = c.shaftW * c.n, p3 = p2 * c.driveEff, p4 = p3 * c.propEta;
  const stages: { p: number; head: string; l2: string; l3: string }[] = [
    { p: p0, head: "BATTERY PACK", l2: `48 V · 90 AH · ${n0(c.packA)} A`, l3: `${n0(p0)} W OUT` },
    { p: p1, head: `${c.n} × ESC, η ${c.escEff}`, l2: `${n1(c.V)} V TO EACH MOTOR`, l3: `${n0(p1)} W IN` },
    { p: p2, head: `${c.n} × ${MOTOR_SPEC.name.slice(0, 9)} Kv ${n0(MOTOR_SPEC.Kv)}`, l2: `${n1(c.I)} A · ${n0(c.rpm)} RPM`, l3: `${c.torque} N·M, ${n0(p2)} W SHAFT` },
    { p: p3, head: `DRIVE, η ${c.driveEff}`, l2: "CABLE, TUBE, STRUT BUSHINGS", l3: `${n0(p3)} W AT THE PROP` },
    { p: p4, head: `${c.n} × PROP 3.5 IN, η ${c.propEta}`, l2: `J ${BLADE_INFO.J} · ${BLADE_INFO.Z} BLADES`, l3: `${n0(p4)} W OF THRUST` },
  ];
  const losses = ["ESC HEAT", "MOTOR COPPER, IRON", "DRIVE LOSSES", "PROP LOSSES"];
  const cx = 70, wmax = 112, boxH = 44, pitch = 116, y0 = 158;
  const w = (p: number) => (p / p0) * wmax;
  return (
    <>
      <T x={150} y={112} a="middle" s={10}>POWER CHAIN</T>
      <T x={150} y={127} a="middle" s={8}>DEFAULT DESIGN AT TOP SPEED, {n1(c.top)} MPH</T>
      {stages.map((st, i) => {
        const y = y0 + i * pitch, last = i === stages.length - 1;
        const next = stages[i + 1];
        return (
          <g key={i}>
            <D d={`M${f(cx - w(st.p) / 2)},${y}h${f(w(st.p))}v${boxH}h${f(-w(st.p))}z`} className={last ? "d acc" : "d"} strokeWidth={last ? 1.6 : 1} />
            <T x={138} y={y + 12} s={9}>{st.head}</T>
            <T x={138} y={y + 25} s={8}>{st.l2}</T>
            <T x={138} y={y + 38} s={8} c={last ? "tacc" : undefined}>{st.l3}</T>
            {next && (
              <>
                <DK d={`M${f(cx - w(st.p) / 2)},${y + boxH}L${f(cx - w(next.p) / 2)},${y + pitch}M${f(cx + w(st.p) / 2)},${y + boxH}L${f(cx + w(next.p) / 2)},${y + pitch}`} opacity={0.8} />
                <path d={arrow(cx + (w(st.p) + w(next.p)) / 4 + 2, y + (boxH + pitch) / 2, 132, y + (boxH + pitch) / 2)} strokeDasharray="3 3" opacity={0.65} />
                <T x={138} y={y + (boxH + pitch) / 2 + 3} s={8}>− {n0(st.p - next.p)} W {losses[i]}</T>
              </>
            )}
          </g>
        );
      })}
      <T x={150} y={y0 + 4 * pitch + boxH + 34} a="middle" s={9} c="tacc">{Math.round((p4 / p0) * 100)}% OF PACK POWER REACHES THE WATER</T>
      <T x={150} y={y0 + 4 * pitch + boxH + 49} a="middle" s={8}>{n1(c.thrustLbf * c.n)} LBF OF THRUST AT {n1(c.top)} MPH</T>
      <T x={150} y={y0 + 4 * pitch + boxH + 62} a="middle" s={8}>BAND WIDTH IS PROPORTIONAL TO WATTS</T>
    </>
  );
}

// ---------- Motor ----------

// Motor model (haav/motor.py): rpm = Kv (V - I R), Q = Kt (I - I0), Kt = 60 / (2 pi Kv).
const motorEta = (I: number, V: number) => {
  const { Kv, R, I0 } = MOTOR_SPEC;
  const kt = 60 / (TWO_PI * Kv), rpm = Kv * (V - I * R);
  return (kt * (I - I0) * ((rpm * TWO_PI) / 60)) / (V * I);
};

export function MotorMap() {
  const p: Plot = { x: 50, y: 176, w: 206, h: 230, x0: 0, x1: 8000, y0: 0, y1: 5500 };
  const k = (v: number) => (v === 0 ? "0" : `${v / 1000}K`);
  const full = MOTOR_CURVE.pts.map((r): Pair => [r[0], r[1]]);
  const steady = MOTOR_CURVE.pts.map((r): Pair => [r[0], r[2]]);
  const burst = MOTOR_CURVE.pts.map((r): Pair => [r[0], r[3]]);
  const [sRpm, sW] = MOTOR_CURVE.steady, hRpm = MOTOR_CURVE.hump[0];
  const hW = lerpAt(burst, hRpm);
  const [kRpm, kW] = MOTOR_CURVE.knee;
  const e: Plot = { x: 50, y: 488, w: 206, h: 130, x0: 0, x1: 135, y0: 0, y1: 1 };
  const eta = Array.from({ length: 66 }, (_, i): Pair => [MOTOR_SPEC.I0 + 0.6 + i * 2, motorEta(MOTOR_SPEC.I0 + 0.6 + i * 2, MOTOR_SPEC.V)]);
  const etaSteady = motorEta(MOTOR_SPEC.I, MOTOR_SPEC.V), etaHump = motorEta(MOTOR_SPEC.IHump, MOTOR_SPEC.VHump);
  const kt = 60 / (TWO_PI * MOTOR_SPEC.Kv);
  return (
    <>
      <T x={150} y={112} a="middle" s={10}>MOTOR POWER MAP</T>
      <T x={150} y={127} a="middle" s={8}>{MOTOR_SPEC.name}, ONE OF TWO, 48 V PACK</T>
      <Frame p={p} xt={[0, 2000, 4000, 6000, 8000]} yt={[0, 1000, 2000, 3000, 4000, 5000]} xf={k} yf={k} />
      <T x={p.x - 5} y={p.y - 10} a="end" s={8}>SHAFT W</T>
      <T x={p.x + p.w} y={p.y + p.h + 27} a="end" s={8}>RPM</T>
      <D d={curve(p, full)} opacity={0.35} />
      <D d={curve(p, burst)} opacity={0.7} />
      <DK d={curve(p, steady)} className="dk acc" strokeWidth={1.6} />
      <T x={+px(p, 6600)} y={+py(p, 3300)} a="start" s={8}>FULL PACK</T>
      <T x={+px(p, 2500)} y={+py(p, 1900) + 12} s={8}>BURST 135 A</T>
      <T x={+px(p, 1500)} y={+py(p, 1000) + 14} s={8} c="tacc">STEADY 72 A</T>
      <circle cx={px(p, sRpm)} cy={py(p, sW)} r={3} className="dot" />
      <T x={+px(p, sRpm)} y={+py(p, sW) + 14} a="middle" s={8} c="tacc">TOP SPEED</T>
      <circle cx={px(p, hRpm)} cy={py(p, hW)} r={3} className="dot" />
      <T x={+px(p, hRpm) - 6} y={+py(p, hW) - 6} a="end" s={8}>HUMP, 10 MPH</T>
      <path d={line(px(p, kRpm), py(p, kW), px(p, kRpm), p.y + p.h)} strokeDasharray="2 3" opacity={0.6} />
      <T x={+px(p, kRpm) + 6} y={+py(p, kW) + 3} s={8}>KNEE {n1(kW / 1000)} KW</T>

      <T x={e.x} y={e.y - 16} s={9}>EFFICIENCY VS CURRENT</T>
      <Frame p={e} xt={[0, 30, 60, 90, 120]} yt={[0, 0.5, 1]} yf={(v) => (v === 0 ? "0" : `${v * 100}%`)} />
      <T x={e.x + e.w} y={e.y + e.h + 27} a="end" s={8}>AMPS PER MOTOR</T>
      <DK d={curve(e, eta)} className="dk acc" strokeWidth={1.6} />
      <circle cx={px(e, MOTOR_SPEC.I)} cy={py(e, etaSteady)} r={3} className="dot" />
      <T x={+px(e, MOTOR_SPEC.I) + 6} y={+py(e, etaSteady) - 6} s={8} c="tacc">{n1(MOTOR_SPEC.I)} A · {Math.round(etaSteady * 100)}%</T>
      <circle cx={px(e, MOTOR_SPEC.IHump)} cy={py(e, etaHump)} r={3} className="dot" />
      <T x={+px(e, MOTOR_SPEC.IHump)} y={+py(e, etaHump) + 15} a="middle" s={8}>HUMP {n0(MOTOR_SPEC.IHump)} A</T>

      <T x={150} y={682} a="middle" s={8}>RPM = Kv (V − I R)     Q = Kt (I − I0)</T>
      <T x={150} y={696} a="middle" s={8}>Kt = 60 / (2π Kv) = {kt.toFixed(4)} N·M/A</T>
      <T x={150} y={712} a="middle" s={8}>Kv {n0(MOTOR_SPEC.Kv)} · R {MOTOR_SPEC.R} Ω · I0 {MOTOR_SPEC.I0} A · {n0(MOTOR_SPEC.Imax)} A MAX</T>
    </>
  );
}

// ---------- Propeller: lifting line ----------

export function PropBlade() {
  const hub = { x: 116, y: 448 }, Rs = 262;
  const rs = (r: number) => hub.y - r * Rs;
  const le = BLADE.map((b): Pair => [hub.x + b[1] * Rs, rs(b[0])]);
  const te = BLADE.map((b): Pair => [hub.x - b[1] * Rs, rs(b[0])]);
  const last = BLADE[BLADE.length - 1];
  const outline = `${spline(le)}Q${f(hub.x)},${f(rs(last[0]) - 14)} ${f(te[te.length - 1][0])},${f(te[te.length - 1][1])}${spline([...te].reverse()).replace(/^M[^C]*/, "")}Z`;
  const hubR = 0.25 * Rs;
  const stick = { x: 236, len: 0.5 };
  const g: Plot = { x: 50, y: 528, w: 206, h: 62, x0: 0.25, x1: 1, y0: 0, y1: 0.02 };
  const o: Plot = { x: 50, y: 662, w: 206, h: 108, x0: 0, x1: 1.8, y0: 0, y1: 1.6 };
  const kt = PROP_CURVE.pts.map((r): Pair => [r[0], r[1]]);
  const kq = PROP_CURVE.pts.map((r): Pair => [r[0], r[2]]);
  const et = PROP_CURVE.pts.map((r): Pair => [r[0], r[3]]);
  const Jop = PROP_CURVE.Jop;
  return (
    <>
      <T x={150} y={112} a="middle" s={10}>LIFTING-LINE PROP</T>
      <T x={150} y={127} a="middle" s={8}>{BLADE_INFO.Z} BLADES, {BLADE_INFO.D} IN, DESIGNED AT J {BLADE_INFO.J}</T>
      <path d={line(30, rs(0.25), 30, rs(1))} opacity={0.6} />
      {[0.25, 0.5, 0.75, 1].map((r) => (
        <g key={r}>
          <path d={line(30, rs(r), 35, rs(r))} />
          <T x={26} y={rs(r) + 3} a="end" s={8}>{r}</T>
        </g>
      ))}
      <path d={line(hub.x, rs(1) - 10, hub.x, hub.y)} strokeDasharray={CENTERLINE} opacity={0.6} />
      <D d={`M${f(hub.x - hubR)},${hub.y}A${f(hubR)},${f(hubR)} 0 0 1 ${f(hub.x + hubR)},${hub.y}`} opacity={0.7} />
      <D d={outline} />
      {BLADE.filter((_, i) => i % 3 === 0).map((b) => (
        <path key={b[0]} d={line(hub.x - b[1] * Rs, rs(b[0]), hub.x + b[1] * Rs, rs(b[0]))} opacity={0.18} />
      ))}
      {BLADE.filter((_, i) => i % 2 === 1).map((b) => {
        const a = (b[3] * Math.PI) / 180, L = (b[1] * Rs * 2 * stick.len) / 2 + 12;
        return (
          <g key={b[0]}>
            <path d={line(stick.x - L, rs(b[0]), stick.x + L, rs(b[0]))} opacity={0.18} />
            <D d={line(stick.x - L * Math.cos(a), rs(b[0]) + L * Math.sin(a), stick.x + L * Math.cos(a), rs(b[0]) - L * Math.sin(a))} className="d acc" />
          </g>
        );
      })}
      <T x={hub.x} y={hub.y + 20} a="middle" s={8}>PLANFORM, EAR {BLADE_INFO.EAR}</T>
      <T x={stick.x} y={hub.y + 20} a="middle" s={8}>PITCH ANGLE {n0(BLADE[0][3])}° → {n0(last[3])}°</T>
      <T x={stick.x} y={rs(1) - 14} a="middle" s={8}>SECTIONS</T>

      <T x={g.x} y={g.y - 14} s={9}>CIRCULATION G ALONG THE BLADE</T>
      <Frame p={g} xt={[0.25, 0.5, 0.75, 1]} yt={[0, 0.01, 0.02]} />
      <DK d={spline(BLADE.map((b): Pair => [+px(g, b[0]), +py(g, b[2])]))} className="dk acc" strokeWidth={1.6} />
      <T x={g.x + g.w} y={g.y + g.h + 27} a="end" s={8}>r / R</T>

      <T x={o.x} y={o.y - 14} s={9}>OPEN-WATER CURVES, MOTOR PAGE</T>
      <Frame p={o} xt={[0, 0.6, 1.2, 1.8]} yt={[0, 0.8, 1.6]} />
      <D d={curve(o, kq)} opacity={0.5} />
      <D d={curve(o, kt)} opacity={0.8} />
      <DK d={curve(o, et)} className="dk acc" strokeWidth={1.6} />
      <T x={+px(o, 0.05)} y={+py(o, 1.52) - 5} s={8}>10 KQ</T>
      <T x={+px(o, 0.05)} y={+py(o, 0.635) - 5} s={8}>KT</T>
      <T x={+px(o, 0.95)} y={+py(o, 0.7) - 7} a="end" s={8} c="tacc">η</T>
      <path d={line(px(o, Jop), o.y, px(o, Jop), o.y + o.h)} strokeDasharray="2 3" opacity={0.7} />
      <circle cx={px(o, Jop)} cy={py(o, PROP_CURVE.etaOp)} r={3} className="dot" />
      <T x={+px(o, Jop) - 4} y={o.y + 10} a="end" s={8}>J {BLADE_INFO.J}</T>
      <T x={o.x + o.w} y={o.y + o.h + 27} a="end" s={8}>ADVANCE RATIO J</T>
    </>
  );
}

// ---------- Cooling ----------

export function CoolingRun() {
  const p: Plot = { x: 50, y: 176, w: 206, h: 250, x0: 0, x1: COOLING_INFO.raceS, y0: 20, y1: 100 };
  const col = (i: number) => COOLING_RUN.map((r): Pair => [r[0], r[i]]);
  const end = COOLING_RUN[COOLING_RUN.length - 1];
  const labels = spread([end[4], end[3], end[2], end[1]].map((v) => +py(p, v) + 3), 10);
  const hx = +px(p, COOLING_INFO.humpS);
  const parts = [
    { name: "SCOOP", w: 40 }, { name: "ESC", w: 30 }, { name: "ESC", w: 30 }, { name: "MOTOR", w: 42 }, { name: "MOTOR", w: 42 },
  ];
  let x = 22;
  const ly = 530;
  return (
    <>
      <T x={150} y={112} a="middle" s={10}>COOLING RUN</T>
      <T x={150} y={127} a="middle" s={8}>MOTORS AND ESCS THROUGH A 4.5 MIN RACE, 20 °C WATER</T>
      <Frame p={p} xt={[0, 90, 180, 270]} yt={[20, 40, 60, 80, 100]} yf={(v) => `${v}°`} />
      <T x={p.x - 5} y={p.y - 10} a="end" s={8}>°C</T>
      <T x={p.x + p.w} y={p.y + p.h + 27} a="end" s={8}>SECONDS</T>
      <D d={`M${p.x},${p.y}H${f(hx)}V${p.y + p.h}`} opacity={0.35} />
      <T x={p.x + 2} y={p.y - 6} s={8}>HUMP {COOLING_INFO.humpS} S</T>
      <D d={curve(p, col(4))} opacity={0.4} />
      <D d={curve(p, col(3))} opacity={0.4} />
      <D d={curve(p, col(2))} className="d acc" strokeWidth={1.6} />
      <D d={curve(p, col(1))} className="d acc" opacity={0.7} />
      <T x={p.x + p.w + 5} y={labels[0]} s={8}>MOTOR DRY</T>
      <T x={p.x + p.w + 5} y={labels[1]} s={8}>ESC DRY</T>
      <T x={p.x + p.w + 5} y={labels[2]} s={8} c="tacc">MOTOR</T>
      <T x={p.x + p.w + 5} y={labels[3]} s={8} c="tacc">ESC</T>
      <Sweep p={p} />
      <T x={p.x} y={p.y + p.h + 44} s={8}>WATER-COOLED PEAKS {n0(end[2])}° MOTOR, {n0(end[1])}° ESC</T>
      <T x={p.x} y={p.y + p.h + 57} s={8}>NO WATER {n0(end[4])}° MOTOR, {n0(end[3])}° ESC</T>

      <T x={22} y={ly - 22} s={9}>WATER LOOP, IN SERIES</T>
      {parts.map((pt, i) => {
        const bx = x;
        x += pt.w + 14;
        return (
          <g key={i}>
            <D d={`M${bx},${ly}h${pt.w}v26h${-pt.w}z`} opacity={0.85} />
            <T x={bx + pt.w / 2} y={ly + 16} a="middle" s={8}>{pt.name}</T>
            {i < parts.length - 1 && <path d={arrow(bx + pt.w + 1, ly + 13, bx + pt.w + 13, ly + 13, 3)} className="acc" opacity={0.9} />}
          </g>
        );
      })}
      <path d={arrow(x - 13, ly + 13, x + 6, ly + 13, 3)} className="acc" opacity={0.9} />
      <T x={x + 8} y={ly + 16} s={8}>OUT</T>

      <T x={22} y={ly + 56} s={8}>HEAT {n0(COOLING_INFO.steadyW)} W STEADY, {n0(COOLING_INFO.humpW)} W AT THE HUMP</T>
      <T x={22} y={ly + 70} s={8}>WATER RISE {COOLING_INFO.rise} K AT 1.27 L/MIN</T>
      <T x={22} y={ly + 84} s={8}>SCOOP HEAD 0.6 M AT THE HUMP, 5.0 M AT TOP SPEED</T>
    </>
  );
}
