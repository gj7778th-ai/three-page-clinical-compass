/** Stable across deployments; deletion is page-specific and never removes the original asset. */
export function atlasPictureKey(slug: string, source: string): string {
  return `${slug}:${encodeURIComponent(source.split(/[?#]/)[0] ?? source)}`;
}