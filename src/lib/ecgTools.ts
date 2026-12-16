// Deterministic ECG desk tools: rate, QTc (Bazett, Fridericia) and axis quadrant.
export const rateFromLargeSquares = (squares: number) => (squares > 0 ? Math.round(300 / squares) : 0);
export const rateFromSmallSquares = (squares: number) => (squares > 0 ? Math.round(1500 / squares) : 0);

/** QT and heart rate in → QTc in ms. RR in seconds = 60 / rate. */
export function qtc(qtMs: number, rate: number) {
  const rr = 60 / rate;
  return { bazett: Math.round(qtMs / Math.sqrt(rr)), fridericia: Math.round(qtMs / Math.cbrt(rr)) };
}

export type QtcBand = "normal" | "prolonged" | "high-risk";
export function qtcBand(qtcMs: number, sex: "female" | "male"): QtcBand {
  if (qtcMs > 500) return "high-risk";
  return qtcMs > (sex === "female" ? 470 : 450) ? "prolonged" : "normal";
}

export type Axis = "normal" | "left" | "right" | "extreme";
/** Net QRS direction in leads I, aVF and (optionally) II: positive = true. */
export function axisQuadrant(leadI: boolean, aVF: boolean, leadII?: boolean): Axis {
  if (leadI && aVF) return "normal";
  if (leadI && !aVF) return leadII === false ? "left" : "normal";
  if (!leadI && aVF) return "right";
  return "extreme";
}
