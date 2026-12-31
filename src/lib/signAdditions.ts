/** The three signs chapters where the owner and editors can caption pictures and add signs in place. */
export const SIGN_PAGES: ReadonlySet<string> = new Set(["clinical-signs-physical", "clinical-signs-radiology", "clinical-signs-pathology"]);

export type SignAddition = { id: string; page_slug: string; section_id: string; name: string; appearance: string; meaning: string; hidden: boolean; created_at: string };

/** A picture needs a caption when its figure has no caption text and no owner caption has been saved under it. */
export function figureNeedsCaption(figure: Element): boolean {
  const img = figure.querySelector("img");
  if (!img) return false;
  if ((figure.querySelector("figcaption")?.textContent ?? "").trim()) return false;
  return !(figure.querySelector("[data-owner-caption]")?.textContent ?? "").trim();
}

/** Trimmed, length-limited text for a new or edited sign; null when the name is missing. */
export function cleanSign(input: { name: string; appearance: string; meaning: string }): { name: string; appearance: string; meaning: string } | null {
  const name = input.name.replace(/\s+/g, " ").trim().slice(0, 200);
  if (!name) return null;
  return { name, appearance: input.appearance.trim().slice(0, 4000), meaning: input.meaning.trim().slice(0, 4000) };
}

/** Additions grouped by section, oldest first; hidden ones only for the owner and editors. */
export function additionsBySection(rows: readonly SignAddition[], editor: boolean): Map<string, SignAddition[]> {
  const out = new Map<string, SignAddition[]>();
  for (const row of [...rows].sort((a, b) => a.created_at.localeCompare(b.created_at))) {
    if (row.hidden && !editor) continue;
    (out.get(row.section_id) ?? out.set(row.section_id, []).get(row.section_id)!).push(row);
  }
  return out;
}

/** Guides whose individual entries (sign rows, album tiles) each take their own picture. */
export const ROW_PICTURE_PAGES: ReadonlySet<string> = new Set([...SIGN_PAGES, "radiology-album"]);

const keySlug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

/** A table lists one sign per row when its heading row starts with a sign-type column and has at least two columns. */
export function isSignTableHeader(cells: readonly string[]): boolean {
  return cells.length >= 2 && /^(clinical |additional |\w+ )?(sign|finding|pattern)s?\b/i.test((cells[0] ?? "").trim());
}

/** Stable picture-space key for one sign or tile: the row's own anchor when it has one, otherwise its name, numbered when repeated on the page. */
export function rowPictureKey(kind: "sign" | "tile", anchor: string, name: string, seen: Map<string, number>): string | null {
  const base = anchor.trim() ? keySlug(anchor) : keySlug(name);
  if (!base) return null;
  const n = (seen.get(base) ?? 0) + 1; seen.set(base, n);
  return `${kind}:${base}${n > 1 ? `-${n}` : ""}`;
}

/** Picture-space key for a card on the Physical Signs page: its plate number when it has one, otherwise its title. */
export function signCardKey(num: string | number | null | undefined, title: string): string {
  return `sign:${keySlug(num != null && String(num).trim() ? String(num) : title) || "untitled"}`;
}
