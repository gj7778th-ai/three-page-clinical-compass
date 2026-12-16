export type PictureSlot = { id: string; guide: string; title: string; chapter: string; heading: string };
export function normalisePictureName(text: string): string {
  return text.toLowerCase().replace(/\.(png|jpe?g|webp)$/i, '').normalize('NFKD').replace(/[^a-z0-9]+/g, ' ').trim();
}
/** Filename/slot labels only, never pretend to recognise a clinical image's contents. */
export function matchPictureSlots(filename: string, slots: readonly PictureSlot[]): PictureSlot[] {
  const name = normalisePictureName(filename);
  const exact = slots.filter((s) => normalisePictureName(s.id) === name || normalisePictureName(s.heading) === name || normalisePictureName(s.title) === name);
  if (exact.length) return exact;
  const tokens = name.split(' ').filter((t) => t.length > 3);
  if (!tokens.length) return [];
  return slots.map((s) => ({ s, score: tokens.filter((t) => normalisePictureName(`${s.id} ${s.title} ${s.heading}`).includes(t)).length }))
    .filter((x) => x.score >= Math.min(2, tokens.length)).sort((a,b) => b.score-a.score).slice(0, 20).map((x) => x.s);
}
export function validPicture(file: { type: string; size: number }): boolean {
  return ['image/png','image/jpeg','image/webp'].includes(file.type) && file.size > 0 && file.size <= 10 * 1024 * 1024;
}
