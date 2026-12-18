/** Schematic ECG rhythm strips (lead II style) – normal vs abnormal patterns for teaching illustrations. */
type Beat = { p?: number; pr?: number; q?: number; r?: number; s?: number; st?: number; t?: number; qrsW?: number; delta?: boolean; prd?: number };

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
  tachy: { label: "Sinus tachycardia", note: "Sinus rhythm >100/min, normal P before each QRS" },
  mobitz1: { label: "Mobitz I (Wenckebach)", note: "PR lengthens until a P is not conducted" },
  mobitz2: { label: "Mobitz II", note: "Fixed PR with sudden non-conducted P waves" },
  rbbb: { label: "RBBB", note: "QRS ≥120 ms, RSR′ in V1, wide slurred S in I and V6" },
  lbbb: { label: "LBBB", note: "QRS ≥120 ms, broad notched R in I/V6, deep S in V1" },
  torsades: { label: "Torsades de pointes", note: "Polymorphic VT twisting around the baseline, long QT" },
  vf: { label: "Ventricular fibrillation", note: "Chaotic irregular deflections, no QRS — cardiac arrest" },
  asystole: { label: "Asystole", note: "Flat line — check leads and gain, start CPR" },
  paced: { label: "Ventricular paced rhythm", note: "Pacing spike before each broad QRS" },
  brugada: { label: "Brugada pattern", note: "Coved ST elevation ≥2 mm with T inversion in V1–V2" },
  wellens: { label: "Wellens pattern", note: "Deep symmetrical or biphasic T in V2–V3 — critical LAD stenosis" },
  dewinter: { label: "de Winter T waves", note: "Up-sloping ST depression with tall symmetrical T in V1–V6" },
  longqt: { label: "Long QT", note: "QTc >470 ms (F) / >450 ms (M); >500 ms high risk" },
  hypok: { label: "Hypokalaemia", note: "Flat T, ST depression, prominent U wave" },
  digoxin: { label: "Digoxin effect", note: "Scooped (reverse-tick) ST depression, short QT" },
  osborn: { label: "Hypothermia (Osborn wave)", note: "Bradycardia with J-point hump, shivering artefact" },
  ectopic: { label: "Ventricular ectopic", note: "Early broad beat with compensatory pause" },
  junctional: { label: "Junctional rhythm", note: "Narrow QRS 40–60/min, absent or inverted P" },
  rvh: { label: "RVH", note: "Dominant R in V1, right axis, RV strain" },
  hypoca: { label: "Hypocalcaemia", note: "Long ST segment with prolonged QT" },
};

const W = 200, H = 50, BASE = 32;

function beatPath(x: number, b: Beat): string {
  const { p = 4, pr = 14, q = 2, r = 22, s = 6, st = 0, t = 6, qrsW = 6, delta, prd = 0 } = b;
  let d = `L${x},${BASE}`;
  if (p) d += ` Q${x + 4},${BASE - p * 2} ${x + 8},${BASE}`;
  // With no P wave, go directly to the QRS; do not backtrack to an earlier x.
  const qx = x + pr;
  if (prd) d += ` L${x + 9},${BASE + prd} L${qx - 1},${BASE + prd}`;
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
    case "pericarditis": beats([5, 70, 135], { st: 2, t: 5, p: 3, prd: 1.5 }); break;
    case "af": {
      const xs = [3, 34, 77, 111, 165];
      d = `M0,${BASE}`;
      let cx = 0;
      xs.forEach((x) => {
        const start = x - 2;
        while (cx + 3 < start) { cx += 3; d += ` L${cx},${BASE + (cx % 6 ? -1.3 : 1.3)}`; }
        d += " " + beatPath(start, { p: 0, pr: 8 });
        // beatPath ends at start + PR + QRS width + 16. Keep the next beat ahead of it.
        cx = start + 8 + 6 + 16;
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
    case "pe": beats([3, 40, 77, 114, 151], { s: 11, t: -4 }); break;
    case "tachy": beats([3, 40, 77, 114, 151], {}); break;
    case "mobitz1": beats([3, 52, 108], (i) => ({ pr: 12 + i * 8 })); d += ` M170,${BASE} Q174,${BASE - 8} 178,${BASE}`; break;
    case "mobitz2": beats([3, 55], {}); d += ` M115,${BASE} Q119,${BASE - 8} 123,${BASE}`; beats([150], {}); break;
    case "rbbb": beats([5, 70, 135], { qrsW: 12, s: 10, t: -3 }); break;
    case "lbbb": beats([5, 70, 135], { qrsW: 14, q: 0, r: 20, st: -2, t: -4 }); break;
    case "torsades": for (let x = 0; x < W; x += 8) { const a = 6 + 14 * Math.abs(Math.sin(x / 30)); d += ` L${x + 4},${BASE - a} L${x + 8},${BASE + a * 0.6}`; } break;
    case "vf": for (let x = 0; x < W; x += 5) d += ` L${x + 2.5},${BASE - 4 - ((x * 7) % 9)} L${x + 5},${BASE + 3 + ((x * 3) % 6)}`; break;
    case "asystole": for (let x = 0; x < W; x += 20) d += ` L${x + 10},${BASE - 0.6} L${x + 20},${BASE + 0.4}`; break;
    case "paced": [5, 70, 135].forEach((x) => (d += ` L${x},${BASE} L${x},${BASE - 26} L${x + 0.5},${BASE} ` + beatPath(x + 1, { p: 0, pr: 1, qrsW: 14, r: 18, t: -4 }))); break;
    case "brugada": beats([5, 70, 135], { st: 8, t: -4, s: 0, qrsW: 8 }); break;
    case "wellens": beats([5, 70, 135], { t: -7 }); break;
    case "dewinter": beats([5, 70, 135], { st: -4, t: 12 }); break;
    case "longqt": beats([5, 80, 155], { st: 0, t: 5, qrsW: 6 }); break;
    case "hypok": beats([5, 70, 135], { st: -2, t: 1 }); break;
    case "digoxin": beats([5, 70, 135], { st: -5, t: 1 }); break;
    case "osborn": beats([10, 120], { st: 5, t: 3 }); break;
    case "ectopic": beats([5, 55], {}); d += ` L95,${BASE} Q100,${BASE - 26} 106,${BASE + 10} Q114,${BASE + 14} 122,${BASE}`; beats([160], {}); break;
    case "junctional": beats([10, 110], { p: 0, pr: 4 }); break;
    case "rvh": beats([5, 70, 135], { r: 26, s: 2, t: -4 }); break;
    case "hypoca": beats([5, 80, 155], { st: 0, t: 4 }); break;
    default: beats([5, 70, 135], {});
  }
  return d + ` L${W},${BASE}`;
}

export function EcgStrip({ kind, caption = true }: { kind: string; caption?: boolean }) {
  // Invalid data must never masquerade as a normal tracing.
  if (!Object.hasOwn(ECG_PATTERNS, kind)) {
    return <figure className="rounded-[1.5mm] border p-[0.6mm]"><figcaption className="leading-tight">ECG schematic unavailable for this pattern.</figcaption></figure>;
  }
  const info = ECG_PATTERNS[kind]!;
  const abnormal = kind !== "normal";
  return (
    <figure className="rounded-[1.5mm] border p-[0.6mm]">
      <svg role="img" aria-label={`${info.label} — schematic teaching strip, not a calibrated ECG`} viewBox={`0 0 ${W} ${H}`} className="ecg-grid block h-auto w-full" preserveAspectRatio="none">
        <path d={strip(kind)} fill="none" stroke={abnormal ? "var(--sec-red)" : "var(--sec-green)"} strokeWidth="1.2" strokeLinejoin="round" />
      </svg>
      <figcaption className="leading-tight">
        {caption && <><b className={abnormal ? "text-sec-red" : "text-sec-green"}>{info.label}:</b> {info.note}<br /></>}
        <span className="text-muted-foreground">Schematic only — not a calibrated or 12-lead ECG.</span>
      </figcaption>
    </figure>
  );
}
