/** Schematic ECG rhythm strips (lead II style) – normal vs abnormal patterns for teaching illustrations. */
type Beat = { p?: number; pr?: number; q?: number; r?: number; s?: number; st?: number; t?: number; qrsW?: number; delta?: boolean };

export const ECG_PATTERNS: Record<string, { label: string; note: string }> = {
  normal: { label: "Normal sinus rhythm", note: "P before every QRS, PR 120–200 ms, narrow QRS, isoelectric ST, upright T" },
  stemi: { label: "ST elevation (STEMI)", note: "Convex ST elevation ≥1 mm limb / ≥2 mm chest in contiguous leads" },
  stdep: { label: "ST depression / ischaemia", note: "Horizontal/down-sloping ST depression, T inversion" },
  pericarditis: { label: "Pericarditis", note: "Widespread concave ST elevation + PR depression" },
  af: { label: "Atrial fibrillation", note: "Irregularly irregular, no P waves, fibrillatory baseline" },
  flutter: { label: "Atrial flutter", note: "Saw-tooth flutter waves ~300/min, often 2:1 block" },
  svt: { label: "SVT", note: "Regular narrow-complex tachycardia 150–250, P hidden" },
  vt: { label: "Ventricular tachycardia", note: "Broad regular complexes >120 ms, rate >120" },
  brady: { label: "Sinus bradycardia", note: "Sinus rhythm <50/min" },
  chb: { label: "Complete heart block", note: "P and QRS dissociated, slow broad escape" },
  firstdeg: { label: "1st-degree AV block", note: "PR >200 ms, every P conducted" },
  hyperk: { label: "Hyperkalaemia", note: "Peaked T, flat P, wide QRS" },
  lvh: { label: "LVH", note: "Tall R / deep S voltages, strain ST-T pattern" },
  wpw: { label: "WPW pre-excitation", note: "Short PR, delta wave, broad QRS" },
  pe: { label: "PE (S1Q3T3 / sinus tachy)", note: "Sinus tachycardia, RV strain, T inversion" },
};

const W = 200, H = 50, BASE = 32;

function beatPath(x: number, b: Beat): string {
  const { p = 4, pr = 14, q = 2, r = 22, s = 6, st = 0, t = 6, qrsW = 6, delta } = b;
  let d = `L${x},${BASE}`;
  if (p) d += ` Q${x + 4},${BASE - p * 2} ${x + 8},${BASE}`;
  else d += ` L${x + 8},${BASE}`;
  const qx = x + pr;
  d += ` L${qx},${BASE}`;
  if (delta) d += ` Q${qx + qrsW * 0.6},${BASE - r * 0.3} ${qx + qrsW * 0.8},${BASE - r}`;
  else d += ` L${qx + 1},${BASE + q} L${qx + qrsW / 2},${BASE - r}`;
  d += ` L${qx + qrsW},${BASE + s} L${qx + qrsW + 2},${BASE - st}`;
  d += ` L${qx + qrsW + 6},${BASE - st} Q${qx + qrsW + 11},${BASE - st - t * 2} ${qx + qrsW + 16},${BASE}`;
  return d;
}

function strip(kind: string): string {
  let d = `M0,${BASE}`;
  const beats = (xs: number[], b: Beat | ((i: number) => Beat)) => xs.forEach((x, i) => (d += " " + beatPath(x, typeof b === "function" ? b(i) : b)));
  switch (kind) {
    case "stemi": beats([5, 70, 135], { st: 7, t: 5 }); break;
    case "stdep": beats([5, 70, 135], { st: -4, t: -3 }); break;
    case "pericarditis": beats([5, 70, 135], { st: 3, t: 4, p: 3 }); break;
    case "af": {
      const xs = [3, 38, 60, 104, 128, 170];
      d = `M0,${BASE}`;
      let cx = 0;
      xs.forEach((x) => {
        while (cx < x + 6) { cx += 3; d += ` L${cx},${BASE + (cx % 6 ? -1.3 : 1.3)}`; }
        d += " " + beatPath(x - 2, { p: 0, pr: 8 });
        cx = x + 26;
      });
      break;
    }
    case "flutter": {
      d = `M0,${BASE}`;
      for (let x = 0; x < W; x += 10) d += ` L${x + 7},${BASE - 5} L${x + 10},${BASE}`;
      [12, 52, 92, 132, 172].forEach((x) => (d += ` M${x},${BASE} L${x + 2},${BASE - 22} L${x + 4},${BASE + 5} L${x + 6},${BASE}`));
      break;
    }
    case "svt": beats([2, 30, 58, 86, 114, 142, 170], { p: 0, pr: 4, t: 4 }); break;
    case "vt": {
      for (let x = 2; x < W - 20; x += 24) d += ` L${x},${BASE} Q${x + 5},${BASE - 24} ${x + 10},${BASE} Q${x + 15},${BASE + 16} ${x + 22},${BASE}`;
      break;
    }
    case "brady": beats([10, 120], {}); break;
    case "chb": {
      [6, 46, 86, 126, 166].forEach((x) => (d += ` M${x},${BASE} Q${x + 4},${BASE - 8} ${x + 8},${BASE}`));
      [30, 130].forEach((x) => (d += ` M${x},${BASE} L${x + 4},${BASE - 20} L${x + 12},${BASE + 8} L${x + 16},${BASE} Q${x + 24},${BASE - 10} ${x + 32},${BASE}`));
      break;
    }
    case "firstdeg": beats([5, 70, 135], { pr: 26 }); break;
    case "hyperk": beats([5, 70, 135], { p: 1, qrsW: 10, t: 12 }); break;
    case "lvh": beats([5, 70, 135], { r: 30, s: 14, st: -2, t: -4 }); break;
    case "wpw": beats([5, 70, 135], { pr: 9, delta: true, qrsW: 10 }); break;
    case "pe": beats([3, 40, 77, 114, 151], { s: 8, t: -3 }); break;
    default: beats([5, 70, 135], {});
  }
  return d + ` L${W},${BASE}`;
}

export function EcgStrip({ kind }: { kind: string }) {
  const info = ECG_PATTERNS[kind] ?? ECG_PATTERNS["normal"]!;
  const abnormal = kind !== "normal";
  return (
    <figure className="rounded-[1.5mm] border p-[0.6mm]">
      <svg viewBox={`0 0 ${W} ${H}`} className="ecg-grid block h-auto w-full" preserveAspectRatio="none">
        <path d={strip(kind)} fill="none" stroke={abnormal ? "var(--sec-red)" : "var(--sec-green)"} strokeWidth="1.2" strokeLinejoin="round" />
      </svg>
      <figcaption className="leading-tight"><b className={abnormal ? "text-sec-red" : "text-sec-green"}>{info.label}:</b> {info.note}</figcaption>
    </figure>
  );
}
