/** Scan or slide type shown as a small tag on the GP ATLAS picture banner. */
export function pictureTag(title: string): string | null {
  const t = title.toLowerCase();
  if (/\bct\b|computed tomograph/.test(t)) return "CT";
  if (/\bmri\b|magnetic resonance/.test(t)) return "MRI";
  if (/ultrasound|\buss\b|sonograph/.test(t)) return "Ultrasound";
  if (/x-?ray|radiograph/.test(t)) return "X-ray";
  if (/blood film|smear/.test(t)) return "Blood film";
  if (/histolog|biops|tissue slide/.test(t)) return "Tissue slide";
  return null;
}

/** Adds the GP ATLAS banner above each picture in static guide HTML (not React-managed markup). */
export function bannerImages(root: HTMLElement) {
  root.querySelectorAll("img").forEach((img) => {
    if (img.closest("[data-no-banner],button,a.icon") || img.previousElementSibling?.classList.contains("gp-banner")) return;
    const w = Number(img.getAttribute("width") || 0);
    if (w && w < 120) return;
    const fig = img.closest("figure");
    const cap = fig?.querySelector("figcaption");
    const first = cap ? Array.from(cap.childNodes).map((n) => n.textContent?.trim() ?? "").find(Boolean) : "";
    const title = (first || img.alt || "Teaching picture").trim();
    const bar = document.createElement("div");
    bar.className = "gp-banner";
    bar.setAttribute("aria-hidden", "true");
    const tag = pictureTag(title);
    bar.innerHTML = `<span class="gp-banner-title"></span>${tag ? `<span class="gp-banner-tag">${tag}</span>` : ""}<span class="gp-banner-badge">GP ATLAS</span>`;
    (bar.firstChild as HTMLElement).textContent = title;
    img.before(bar);
  });
}
