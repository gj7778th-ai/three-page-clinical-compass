import { Link } from "@tanstack/react-router";
import { PageNavigation } from "./PageNavigation";
import { sheetChapter, neighbours } from "@/lib/readingNavigation";
import { useAllOverrides, useIsOwner } from "@/lib/owner";

type SheetRoute = "/guide/$slug" | "/pathways/$slug" | "/care-plan/$slug" | "/gp-aids/$slug" | "/exam/$slug" | "/ref/$slug";
type Item = { slug: string; title: string; group?: string };

/** Back to chapter/Book plus Previous/Next within the same list; shown at the top and bottom of every sheet. */
export function SheetNav({ items, slug, route, back, backLabel }: { items: Item[]; slug: string; route: SheetRoute; back: string; backLabel: string }) {
  const owner = useIsOwner();
  const kind = route === "/ref/$slug" ? "reference" : route === "/gp-aids/$slug" ? "gp-aid" : route === "/pathways/$slug" ? "pathway" : route === "/exam/$slug" ? (slug === "history" ? "history" : "exam") : "guide";
  const { data: overrides } = useAllOverrides(kind);
  const hidden = new Set((overrides ?? []).filter((x) => x.deleted && !owner).map((x) => x.key));
  const grouped = route === "/gp-aids/$slug" ? items.map((x) => ({ ...x, group: x.slug.startsWith("ebm-") ? "EBM" : "GP Aids" })) : items;
  const { prev, next } = neighbours(grouped, slug, hidden);
  const chapter = sheetChapter(route, slug, back);
  return <>
    {back !== chapter && back !== "/book" && <div className="no-print mx-auto max-w-5xl px-4"><Link to={back.split("#")[0] as never} hash={back.split("#")[1] ?? ""} className="text-sm underline">← {backLabel}</Link></div>}
    <PageNavigation label="Sheet navigation" chapter={chapter} prev={prev ? { to: route.replace("$slug", prev.slug), title: prev.title } : undefined} next={next ? { to: route.replace("$slug", next.slug), title: next.title } : undefined} />
  </>;
}
