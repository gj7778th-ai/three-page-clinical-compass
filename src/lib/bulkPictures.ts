/** Page a bulk-uploaded picture goes to: P0026_x.jpg → /p/26, otherwise the chosen default. */
export function bulkTarget(name: string, fallback: string): string {
  const m = /^P0*(\d{1,4})[ _-]/i.exec(name);
  return m ? `/p/${m[1]}` : fallback;
}
/** Title from a file name: drops extension, P-number prefix, copy markers and underscores. */
export function cleanTitle(name: string): string {
  return name.replace(/\.[a-z0-9]+$/i, "").replace(/^P0*\d{1,4}[ _-]+/i, "").replace(/\s*\(\d+\)$/, "").replace(/[_]+/g, " ").replace(/\s+/g, " ").trim();
}
