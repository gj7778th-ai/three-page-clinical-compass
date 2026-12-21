import data from "@/data/refs/device-brands.json";

/** Australian brand names for device-form medicines (owner rule 20 Dec 2026). The list holds only names read from its recorded source. */
type Entry = { group: string; components: string[]; brands: string[]; requires?: string; excludes?: string; needs?: string; not?: string; source: string };
const ENTRIES = data.entries as Entry[];
const word = (re: string) => new RegExp(`(?<![A-Za-z])(?:${re})(?![A-Za-z])`, "i");
const INGREDIENTS = new Map<string, string[]>();
for (const e of ENTRIES) INGREDIENTS.set(e.group, [...new Set([...(INGREDIENTS.get(e.group) ?? []), ...e.components])]);
const ALL_BRANDS = [...new Set(ENTRIES.flatMap((e) => e.brands.map((b) => b.split(" ")[0]!)))];

/**
 * Brand names to show beside a generic device medicine, or [] when the row is not clearly that device product.
 * `drug` and `cls` decide the match; `dose` only helps confirm the route. A row already naming a brand is left as written.
 */
export function deviceBrands(drug: string, cls = "", dose = ""): string[] {
  const name = drug.replace(/\s*\(([^)]*)\)/g, " $1 ");
  if (ALL_BRANDS.some((b) => word(b).test(name))) return [];
  const label = `${name} ${cls}`;
  const context = `${label} ${dose}`;
  const hits = ENTRIES.filter((e) => {
    if (!e.components.every((c) => word(c).test(name))) return false;
    const present = (INGREDIENTS.get(e.group) ?? []).filter((c) => word(c).test(name));
    if (present.length !== e.components.length) return false;
    if (e.requires && !word(e.requires).test(context)) return false;
    if (e.excludes && word(e.excludes).test(label)) return false;
    if (e.needs && !new RegExp(e.needs, "i").test(context)) return false;
    if (e.not && new RegExp(e.not, "i").test(context)) return false;
    return true;
  });
  // More than one product family matching means the row is ambiguous; show nothing rather than guess.
  return hits.length === 1 ? hits[0]!.brands : [];
}
export const deviceBrandLabel = (drug: string, cls = "", dose = "") => deviceBrands(drug, cls, dose).join(", ");
export const DEVICE_BRAND_SOURCES = data.sources;
