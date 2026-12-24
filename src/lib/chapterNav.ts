import { presentationChapters } from "./chapters";

export const chapterSlug = (name: string) => name.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Chapter, position and in-chapter neighbours of a presentation among built sheets. */
export function chapterContext(n: number, built: (n: number) => boolean) {
  const ch = presentationChapters.find((c) => c.items.some((i) => i.n === n));
  if (!ch) return null;
  const items = ch.items.filter((i) => built(i.n) || i.n === n);
  const idx = items.findIndex((i) => i.n === n);
  // At a chapter boundary reading continues into the adjacent chapter (owner 24 Dec 2026), never a dead end.
  const at = presentationChapters.indexOf(ch);
  const across = (step: 1 | -1) => { for (let c = at + step; c >= 0 && c < presentationChapters.length; c += step) { const list = (presentationChapters[c]?.items ?? []).filter((i) => built(i.n)); const hit = step === 1 ? list[0] : list[list.length - 1]; if (hit) return hit; } return undefined; };
  return { name: ch.name, slug: chapterSlug(ch.name), prev: items[idx - 1] ?? across(-1), next: items[idx + 1] ?? across(1), pos: idx + 1, total: items.length };
}
