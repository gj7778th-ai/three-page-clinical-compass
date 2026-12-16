/** Split run-on station text (semicolons, " - " bullets, inline numbering) into points. */
export function toPoints(text: string | undefined | null): string[] {
  if (!text) return [];
  const t = String(text).trim();
  let parts = t.split(/\n+|;\s+|\s+[•·▪]\s+|\s+-\s+(?=[A-Z])|\s+(?=\(?\d{1,2}[.)]\s+[A-Z])/);
  parts = parts.map((p) => p.replace(/^[\s•·▪\-–]+/, "").replace(/^\(?\d{1,2}[.)]\s+/, "").trim()).filter(Boolean);
  return parts.length ? parts : [t];
}
