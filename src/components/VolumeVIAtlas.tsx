import { useEffect, useRef } from "react";
import original from "@/data/clinical-atlas/volume-vi.html?raw";

// The original standalone source is preserved byte-for-byte. Only document
// wrappers and executable handlers are adapted for the host application.
const body = original.slice(original.indexOf("<body>") + 6, original.indexOf("<script>"));
const markup = body
  .replace("<main>", '<div class="volume-vi-main">')
  .replace("</main>", "</div>")
  .replace('onclick="window.print()"', 'disabled aria-disabled="true" title="Printing is disabled in GP Atlas"')
  .replaceAll(' onclick="resetSearch()"', "");

const baseCss = original.slice(original.indexOf("<style>") + 7, original.indexOf("@media(max-width:600px)"));
const scope = ".volume-vi-reader";
const css = baseCss.replace(/([^{}]+)\{/g, (_, selectors: string) =>
  selectors.split(",").map((selector) => {
    const s = selector.trim();
    return s === "body" ? scope : s === "main" ? scope + " .volume-vi-main" : scope + " " + s;
  }).join(",") + "{"
) + `
@media(max-width:600px){.volume-vi-reader #index ul{columns:1}}
@media print{.volume-vi-reader{display:none!important}}
.volume-vi-reader{border-radius:12px;overflow:hidden}
.volume-vi-reader header{padding:24px}
.volume-vi-reader button:disabled{opacity:.55;cursor:not-allowed}
.volume-vi-reader .card{min-width:0}
.volume-vi-reader .card svg{max-width:100%}
.volume-vi-reader [id]{scroll-margin-top:1rem}
`;

const html = { __html: markup };

export function VolumeVIAtlas() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const q = el.querySelector<HTMLInputElement>("#q");
    const chapter = el.querySelector<HTMLSelectElement>("#chapter");
    const count = el.querySelector<HTMLElement>("#count");
    if (!q || !chapter || !count) return;
    function filter() {
      if (!q || !chapter || !count || !el) return;
      const terms = q.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
      let total = 0;
      el.querySelectorAll<HTMLElement>(".chapter").forEach((section) => {
        let visible = 0;
        section.querySelectorAll<HTMLElement>(".card").forEach((card) => {
          const show = (!chapter.value || section.dataset["chapter"] === chapter.value)
            && terms.every((term) => (card.textContent ?? "").toLowerCase().includes(term));
          card.hidden = !show;
          if (show) { visible++; total++; }
        });
        section.hidden = visible === 0;
      });
      count.textContent = total + " signs displayed";
    }
    function followIndex(event: MouseEvent) {
      const a = event.target instanceof Element ? event.target.closest("a[href^='#']") : null;
      if (!a || !el || !q || !chapter) return;
      const id = a.getAttribute("href")?.slice(1);
      if (!id || !/^(index|VI-\d{3})$/.test(id)) return;
      event.preventDefault();
      if (id !== "index") { q.value = ""; chapter.value = ""; filter(); }
      el.querySelector("#" + id)?.scrollIntoView({ block: "start" });
    }
    q.addEventListener("input", filter);
    chapter.addEventListener("change", filter);
    el.addEventListener("click", followIndex);
    return () => {
      q.removeEventListener("input", filter);
      chapter.removeEventListener("change", filter);
      el.removeEventListener("click", followIndex);
    };
  }, []);
  return (
    <div className="volume-vi-reader">
      <style>{css}</style>
      <div ref={root} dangerouslySetInnerHTML={html} />
    </div>
  );
}
