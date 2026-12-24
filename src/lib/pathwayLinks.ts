/** Hand-checked links between clinical pathways, presentation sheets and emergency sheets.
 * Data: src/data/refs/pathway-links.json, written only by scripts/build-pathway-links.mjs. */
import links from "@/data/refs/pathway-links.json";
import { PATHWAYS, type Pathway } from "@/lib/pathways";

type Entry = { p: number[]; e: string[] };
const LINKS = links as Record<string, Entry>;
const bySlug = new Map(PATHWAYS.map((p) => [p.slug, p]));

/** Presentation (catalogue) numbers and emergency ids linked from one pathway. */
export const linksForPathway = (slug: string): Entry => LINKS[slug] ?? { p: [], e: [] };

const collect = (test: (e: Entry) => boolean): Pathway[] =>
  Object.entries(LINKS).filter(([, e]) => test(e)).map(([slug]) => bySlug.get(slug)).filter((p): p is Pathway => !!p).sort((a, b) => a.n - b.n);

/** Pathways linked to a presentation sheet, by catalogue number. */
export const pathwaysForPresentation = (n: number) => collect((e) => e.p.includes(n));
/** Pathways linked to an emergency sheet, by EMG id. */
export const pathwaysForEmergency = (id: string) => collect((e) => e.e.includes(id));
