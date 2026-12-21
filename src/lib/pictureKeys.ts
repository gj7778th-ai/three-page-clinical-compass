/** Stable keys for pictures on a page, so a hide/replace saved once applies on every visit. */
export function hashText(s: string): string { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }

/** Image key: the address without short-lived signing tokens or query strings; signed storage links keep only their file path. */
export function imageKey(src: string): string {
  const signed = src.match(/\/storage\/v1\/object\/(?:sign|public)\/([^?]+)/);
  if (signed?.[1]) return `storage:${decodeURIComponent(signed[1])}`;
  try { const u = new URL(src, "http://local"); return u.origin === "http://local" ? u.pathname : `${u.origin}${u.pathname}`; } catch { return src.split("?")[0] ?? src; }
}
/** Drawn picture key: a hash of its markup, so the same drawing is recognised wherever it sits. */
export function svgKey(markup: string): string { return `svg:${hashText(markup.slice(0, 4000))}`; }

/** Only real pictures get tools: not icons, avatars or tiny marks. */
export function isPictureSize(w: number, h: number): boolean { return w >= 80 && h >= 50; }

export const UPLOAD_TYPES = ["image/png", "image/jpeg", "image/webp"] as const;
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
export function uploadProblem(type: string, size: number): string | null {
  if (!(UPLOAD_TYPES as readonly string[]).includes(type)) return "Please choose a PNG, JPEG or WebP picture.";
  if (size > MAX_UPLOAD_BYTES) return "That picture is larger than 10 MB.";
  return null;
}
/** Hidden section pictures remain available to the owner for restoration, never to readers. */
export function visibleSpacePictures<T extends { action: 'hide' | 'replace'; url: string | null }>(rows: T[], owner: boolean): T[] {
  return rows.filter(row => !!row.url && (row.action === 'replace' || owner));
}
/** Moving across a hidden neighbour would put its file into a visible slot. */
export function canSwapPictures(a: { action: 'hide' | 'replace' }, b: { action: 'hide' | 'replace' }): boolean {
  return a.action === b.action;
}
