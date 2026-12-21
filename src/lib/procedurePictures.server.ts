import pictures from "@/data/refs/procedure-pictures.json";

type Plate = { url: string; caption?: string; unverified?: boolean };
const EXTRA = pictures as Record<string, Plate[]>;

/** Owner-uploaded procedure diagrams (scripts/build-procedure-pictures.py) are added after a sheet's own pictures when it is
 *  delivered, so the stored sheet and the atlas builder stay untouched and the list never reaches the browser bundle. */
export function withProcedurePictures(slug: string, sheet: unknown): unknown {
  const extra = EXTRA[slug];
  if (!extra?.length || !sheet || typeof sheet !== "object" || Array.isArray(sheet)) return sheet;
  const s = sheet as { aliasOf?: string; plates?: Plate[] };
  if (s.aliasOf) return sheet;
  const own = Array.isArray(s.plates) ? s.plates : [];
  const have = new Set(own.map((p) => p.url));
  return { ...s, plates: [...own, ...extra.filter((p) => !have.has(p.url))] };
}
export const procedurePictureSlugs = () => Object.keys(EXTRA);
