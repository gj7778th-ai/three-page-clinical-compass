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
export function visibleSpacePictures<T extends { action: 'hide' | 'replace' | 'delete'; url: string | null }>(rows: T[], owner: boolean): T[] {
  return rows.filter(row => row.action !== "delete" && !!row.url && (row.action === 'replace' || owner));
}
/** Moving across a hidden neighbour would put its file into a visible slot. */
export function canSwapPictures(a: { action: 'hide' | 'replace' | 'delete' }, b: { action: 'hide' | 'replace' | 'delete' }): boolean {
  return a.action === b.action;
}
/** Key for a picture moved out of a shared collection onto one sheet: the sheet's own key with a numeric suffix, so it lists after the pictures already there. */
export function movedPictureKey(k: string, stamp: number): string { return `${k}#${Math.max(1, Math.floor(stamp))}`; }
/** Space key base for a presentation-sheet step. History, examination, investigations and office tests keep the names saved before every step got a space. */
export function spaceBase(title: string, step?: string): string {
  if (step === "5") return "office-tests";
  if (/investigation/i.test(title)) return "investigations";
  if (/examination/i.test(title)) return "examination";
  if (/history/i.test(title)) return "history";
  const slug = (step ? `step-${step}` : title).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
  return slug || "section";
}
