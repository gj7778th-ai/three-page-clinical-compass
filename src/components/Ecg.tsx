/** Schematic ECG rhythm strips (lead II style) – normal vs abnormal patterns for teaching illustrations. */
type Beat = { p?: number; pr?: number; q?: number; r?: number; s?: number; st?: number; t?: number; qrsW?: number; delta?: boolean; prd?: number; stLen?: number; u?: number; j?: number };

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
  const { p = 4, pr = 14, q = 2, r = 22, s = 6, st = 0, t = 6, qrsW = 6, delta, prd = 0, stLen = 0, u = 0, j = 0 } = b;
  let d = `L${x},${BASE}`;
  if (p) d += ` Q${x + 4},${BASE - p * 2} ${x + 8},${BASE}`;
  else d += ` L${x + 8},${BASE}`;
  const qx = x + pr;
  if (prd) d += ` L${x + 9},${BASE + prd} L${qx - 1},${BASE + prd}`;
  d += ` L${qx},${BASE}`;
  if (delta) d += ` Q${qx + qrsW * 0.6},${BASE - r * 0.3} ${qx + qrsW * 0.8},${BASE - r}`;
  else d += ` L${qx + 1},${BASE + q} L${qx + qrsW / 2},${BASE - r}`;
  const e = qx + qrsW, tx = e + 6 + stLen;
  d += ` L${e},${BASE + s}`;
  // J (Osborn) wave: a hump at the end of the QRS, before the ST segment.
  d += j ? ` L${e + 0.5},${BASE} Q${e + 2.5},${BASE - j * 2} ${e + 5},${BASE}` : ` L${e + 2},${BASE - st}`;
  d += ` L${tx},${BASE - st} Q${tx + 5},${BASE - st - t * 2} ${tx + 10},${BASE}`;
  if (u) d += ` L${tx + 12},${BASE} Q${tx + 16},${BASE - u * 2} ${tx + 20},${BASE}`;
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
      // One continuous line: fibrillatory baseline, then QRS and T with no P wave, at irregular intervals.
      let cx = 0, k = 0;
      const wiggle = (to: number) => { while (cx + 2.5 <= to) { cx += 2.5; d += ` L${cx},${BASE + (k++ % 2 ? 1.2 : -1.2)}`; } };
      [8, 40, 62, 104, 128, 168].forEach((x) => {
        wiggle(x);
        d += ` L${x},${BASE} L${x + 1},${BASE + 2} L${x + 3},${BASE - 22} L${x + 5.5},${BASE + 6} L${x + 7.5},${BASE} Q${x + 12},${BASE - 9} ${x + 17},${BASE}`;
        cx = x + 17;
      });
      wiggle(W - 1);
      break;
    }
    case "flutter": {
      // One continuous saw-tooth at 2:1 conduction: a QRS on every second flutter wave, nothing drawn twice.
      d = `M0,${BASE - 3}`;
      for (let x = 0, n = 0; x < W; x += 10, n++) {
        if (n % 2) d += ` L${x + 1.5},${BASE - 1} L${x + 3},${BASE - 24} L${x + 4.5},${BASE + 5}`;
        d += ` L${x + 7},${BASE + 3} L${x + 10},${BASE - 3}`;
      }
      break;
    }
    case "svt": beats([2, 30, 58, 86, 114, 142, 170], { p: 0, pr: 4, t: 4 }); break;
    case "vt": {
      for (let x = 2; x < W - 20; x += 24) d += ` L${x},${BASE} Q${x + 5},${BASE - 24} ${x + 10},${BASE} Q${x + 15},${BASE + 16} ${x + 22},${BASE}`;
      break;
    }
    case "brady": beats([10, 120], {}); break;
    case "chb": {
      // Summed waves on one line: regular P waves and a slower broad escape rhythm with no fixed relationship.
      const g = (x: number, c: number, w: number) => Math.exp(-(((x - c) / w) ** 2));
      const at = (x: number) => {
        let v = 0;
        for (let c = 8; c < W; c += 38) v += 5.5 * g(x, c, 3);
        for (const c of [30, 124]) v += 20 * g(x, c, 3.2) - 9 * g(x, c + 7, 3) - 6 * g(x, c + 24, 6.5);
        return (BASE - v).toFixed(2);
      };
      d = `M0,${at(0)}`;
      for (let x = 1; x < W; x++) d += ` L${x},${at(x)}`;
      break;
    }
    case "firstdeg": beats([5, 70, 135], { pr: 26 }); break;
    case "hyperk": beats([5, 70, 135], { p: 1, qrsW: 10, t: 12 }); break;
    case "lvh": beats([5, 70, 135], { r: 30, s: 14, st: -2, t: -4 }); break;
    case "wpw": beats([5, 70, 135], { pr: 9, delta: true, qrsW: 10 }); break;
    case "pe": beats([3, 40, 77, 114, 151], { s: 11, t: -4 }); break;
    case "tachy": beats([3, 40, 77, 114, 151], {}); break;
    case "mobitz1": beats([3, 52, 108], (i) => ({ pr: 12 + i * 8 })); d += ` L170,${BASE} Q174,${BASE - 8} 178,${BASE}`; break;
    case "mobitz2": beats([3, 55], {}); d += ` L115,${BASE} Q119,${BASE - 8} 123,${BASE}`; beats([150], {}); break;
    case "rbbb": beats([5, 70, 135], { qrsW: 12, s: 10, t: -3 }); break;
    case "lbbb": beats([5, 70, 135], { qrsW: 14, q: 0, r: 20, st: -2, t: -4 }); break;
    case "torsades": for (let x = 0; x < W; x += 8) { const a = 6 + 14 * Math.abs(Math.sin(x / 30)); d += ` L${x + 4},${BASE - a} L${x + 8},${BASE + a * 0.6}`; } break;
    case "vf": for (let x = 0; x < W; x += 5) d += ` L${x + 2.5},${BASE - 4 - ((x * 7) % 9)} L${x + 5},${BASE + 3 + ((x * 3) % 6)}`; break;
    case "asystole": for (let x = 0; x < W; x += 20) d += ` L${x + 10},${BASE - 0.6} L${x + 20},${BASE + 0.4}`; break;
    case "paced": [5, 70, 135].forEach((x) => (d += ` L${x},${BASE} L${x},${BASE - 26} L${x + 0.5},${BASE} L${x + 2},${BASE + 2} L${x + 8},${BASE - 18} L${x + 15},${BASE + 7} L${x + 18},${BASE + 2} Q${x + 25},${BASE + 11} ${x + 32},${BASE}`)); break;
    case "brugada": beats([5, 70, 135], { st: 8, t: -4, s: 0, qrsW: 8 }); break;
    case "wellens": beats([5, 70, 135], { t: -7 }); break;
    case "dewinter": beats([5, 70, 135], { st: -4, t: 12 }); break;
    case "longqt": beats([3, 68, 133], { stLen: 10, t: 7 }); break;
    case "hypok": beats([5, 70, 135], { st: -2, t: 1, u: 4 }); break;
    case "digoxin": beats([5, 70, 135], { st: -5, t: 1 }); break;
    case "osborn": beats([10, 120], { j: 5, s: 0, t: 4 }); break;
    case "ectopic": beats([5, 55], {}); d += ` L95,${BASE} Q101,${BASE - 34} 107,${BASE} Q114,${BASE + 20} 122,${BASE}`; beats([160], {}); break;
    case "junctional": beats([10, 110], { p: 0, pr: 4 }); break;
    case "rvh": beats([5, 70, 135], { r: 26, s: 2, t: -4 }); break;
    case "hypoca": beats([3, 68, 133], { stLen: 14, t: 4 }); break;
    default: beats([5, 70, 135], {});
  }
  return d + ` L${W},${BASE}`;
}

export function EcgStrip({ kind, caption = true }: { kind: string; caption?: boolean }) {
  const info = ECG_PATTERNS[kind] ?? ECG_PATTERNS["normal"]!;
  const abnormal = kind !== "normal";
  return (
    <figure className="rounded-[1.5mm] border p-[0.6mm]">
      <svg role="img" aria-label={`${info.label} — schematic teaching strip, not a calibrated ECG`} viewBox={`0 0 ${W} ${H}`} className="ecg-grid block h-auto w-full" preserveAspectRatio="none">
        <path d={strip(kind)} fill="none" stroke={abnormal ? "var(--sec-red)" : "var(--sec-green)"} strokeWidth="1.2" strokeLinejoin="round" />
      </svg>
      {caption && <figcaption className="leading-tight"><b className={abnormal ? "text-sec-red" : "text-sec-green"}>{info.label}:</b> {info.note}</figcaption>}
    </figure>
  );
}
