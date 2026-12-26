/**
 * Display width for a chapter picture (owner, 23 Dec 2026): very small pictures are doubled, large ones are shown
 * at 45% of their own size, and nothing is ever stretched beyond twice its pixels or wider than the space available.
 * Returns null for icons, which keep their own size.
 */
export const SMALL_PICTURE = 260, LARGE_PICTURE = 640, LARGE_SCALE = 0.45, LARGE_FLOOR = 480;
/** Chapters whose small pictures are thumbnail originals: shown at their own size, never enlarged (owner, 24 Dec 2026). */
export const NO_ENLARGE_GUIDES: ReadonlySet<string> = new Set(["lifestyle-diet-exercise", "clinical-signs-compendium", "therapeutic-diets-booklet", "therapeutic-diets-clinical-guide", "therapeutic-diets-expanded-article", "therapeutic-diets-illustrated-article", "therapeutic-diets-volume-1", "therapeutic-diets-volume-2", "therapeutic-diets-volume-2a", "nutrition-rehabilitation-handbook"]);
export function pictureDisplayWidth(natural: number, available: number, enlarge = true): number | null {
  if (!natural || natural < 60) return null;
  const wanted = natural <= SMALL_PICTURE ? natural * (enlarge ? 2 : 1) : natural <= LARGE_PICTURE ? natural : Math.max(LARGE_FLOOR, natural * LARGE_SCALE);
  return Math.round(Math.min(wanted, available > 0 ? available : wanted));
}
/** Width a picture opens at in the enlarged viewer: as large as fits while staying sharp (small pictures doubled). */
export function viewerOpenWidth(natural: number, fit: number): number {
  return Math.round(Math.min(fit, natural <= SMALL_PICTURE ? natural * 2 : natural));
}
/** Sizes pictures inside static chapter HTML (not React-managed markup). */
export function sizeGuidePictures(root: HTMLElement, enlarge = true) {
  root.querySelectorAll("img").forEach((img) => {
    if (img.dataset["sized"] || img.closest("[data-no-banner],button,a.icon,.cast-photo,.eating-plate,.guide-image-grid")) return;
    img.dataset["sized"] = "1";
    const apply = () => {
      const fig = img.closest("figure");
      const space = (fig?.parentElement ?? img.parentElement ?? root).clientWidth - 20;
      const w = pictureDisplayWidth(img.naturalWidth, space, enlarge);
      if (!w) return;
      img.style.setProperty("width", `${w}px`, "important"); img.style.setProperty("max-width", "100%", "important"); img.style.height = "auto"; img.style.maxHeight = "none";
      if (fig && fig.querySelectorAll("img").length === 1) { fig.style.maxWidth = `${w + 20}px`; fig.style.marginInline = "auto"; }
    };
    if (img.complete && img.naturalWidth) apply(); else img.addEventListener("load", apply, { once: true });
  });
}
