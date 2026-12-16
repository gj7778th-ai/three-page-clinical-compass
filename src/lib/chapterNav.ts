import { presentationChapters } from "./chapters";

export const chapterSlug = (name: string) => name.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Chapter, position and in-chapter neighbours of a presentation among built sheets. */
export function chapterContext(n: number, built: (n: number) => boolean) {
  const ch = presentationChapters.find((c) => c.items.some((i) => i.n === n));
  if (!ch) return null;
  const items = ch.items.filter((i) => built(i.n) || i.n === n);
  const idx = items.findIndex((i) => i.n === n);
  return { name: ch.name, slug: chapterSlug(ch.name), prev: items[idx - 1], next: items[idx + 1], pos: idx + 1, total: items.length };
}
