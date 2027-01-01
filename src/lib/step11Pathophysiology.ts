import { useEffect, useState } from "react";
import { clinicalIdentity } from "./clinicalMatching";

/** Step 11 Pathophysiology column (owner 1 Jan 2027): one small packaged file, fetched once; sheet files are untouched. */
export type PathophysiologyIndex = { names: Record<string, string>; sheets: Record<string, Record<string, string>> };
const unbracketed = (name: string) => clinicalIdentity(name.replace(/\s*[([][^)\]]*[)\]]\s*/g, " "));

/** Whole-name matches only; the sheet's own hand-written line wins; a repeated name is filled once so rows never share wording. */
export function withPathophysiology<T extends { condition: string; tier: string; pathophysiology?: string | undefined }>(rows: readonly T[], index: PathophysiologyIndex | undefined, sheet: number): T[] {
  if (!index) return [...rows];
  const own = index.sheets[String(sheet)] ?? {};
  const seen = new Set<string>();
  return rows.map(row => {
    if (row.pathophysiology?.trim() || row.tier === "scenario") return row;
    const id = clinicalIdentity(row.condition);
    if (!id || seen.has(id)) return row;
    seen.add(id);
    const text = own[id] ?? index.names[id] ?? index.names[unbracketed(row.condition)];
    return text ? { ...row, pathophysiology: text } : row;
  });
}

let cached: Promise<PathophysiologyIndex | undefined> | undefined;
export function usePathophysiologyIndex(): PathophysiologyIndex | undefined {
  const [index, setIndex] = useState<PathophysiologyIndex | undefined>(undefined);
  useEffect(() => {
    let live = true;
    cached ??= fetch("/data/step11-pathophysiology.json").then(r => (r.ok ? (r.json() as Promise<PathophysiologyIndex>) : undefined)).catch(() => undefined);
    void cached.then(v => { if (live) setIndex(v); });
    return () => { live = false; };
  }, []);
  return index;
}
