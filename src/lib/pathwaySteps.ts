const WELL = /<h2[^>]*>\s*(?:Step\s*\w+\s*[–-]\s*)?Patient looks well/i, UNWELL = /<h2[^>]*>\s*(?:Step\s*\w+\s*[–-]\s*)?Patient looks unwell/i;
/** Number pathway boxes: well/unwell pair shares one step as A/B; references unnumbered (owner 15 Dec 2026). */
export function stepGroups(parts: string[]): { label: string; html: string }[][] {
  const out: { label: string; html: string }[][] = []; let n = 0;
  for (let i = 0; i < parts.length; i++) {
    const h = parts[i]!.replace(/(<h2[^>]*>)\s*Step\s*\d+[A-Z]?\s*[–-]\s*/i, "$1");
    if (/<h2[^>]*>\s*References/i.test(h)) { out.push([{ label: "", html: h }]); continue; }
    if (WELL.test(parts[i]!) && parts[i + 1] && UNWELL.test(parts[i + 1]!)) { n++; out.push([{ label: `Step ${n}A`, html: h }, { label: `Step ${n}B`, html: parts[i + 1]!.replace(/(<h2[^>]*>)\s*Step\s*\d+[A-Z]?\s*[–-]\s*/i, "$1") }]); i++; continue; }
    n++; out.push([{ label: `Step ${n}`, html: h }]);
  }
  return out;
}
