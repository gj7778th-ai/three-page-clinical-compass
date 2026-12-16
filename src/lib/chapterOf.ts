import { catalogueItems, chapterFor } from "./chapters";

let map: Map<number, string> | null = null;
/** Book chapter name for a catalogue number ("" when unknown). */
export function chapterOfNumber(n: number): string {
  map ??= new Map(catalogueItems.map((i) => [i.n, chapterFor(i)]));
  return map.get(n) ?? "";
}
