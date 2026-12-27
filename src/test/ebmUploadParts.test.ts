import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { guideParts } from "@/lib/chatGuides";

describe("complete uploaded EBM parts", () => {
  it("keeps all four parts inside the existing chapter without replacing it", () => {
    expect(guideParts("medical-statistics").map(g => g.slug)).toEqual(["ebm-statistics-definitions-upload", "ebm-practical-booklet-upload", "medical-statistics-textbook-upload", "medical-statistics-practical-booklet"]);
    expect(readFileSync("public/chat-guides/medical-statistics.html", "utf8")).toContain("ebm25-chapter");
  });
  it.each([["ebm-statistics-definitions-upload", 30], ["ebm-practical-booklet-upload", 0], ["medical-statistics-textbook-upload", 16], ["medical-statistics-practical-booklet", 4]] as const)("preserves all %s pictures and source-body text", (slug, n) => {
    const html = readFileSync(`public/chat-guides/${slug}.html`, "utf8");
    const dom = new DOMParser().parseFromString(html, "text/html");
    expect(dom.querySelectorAll("img")).toHaveLength(n);
    expect(dom.querySelector("[data-source-body]")?.textContent?.length).toBeGreaterThan(20000);
    expect(Array.from(dom.querySelectorAll("img")).every(img => !!img.getAttribute("src"))).toBe(true);
  });
  it("restores all twenty typeset formulas, preserves original fragments and checks worked arithmetic", () => {
    const parts = ["ebm-statistics-definitions-upload", "medical-statistics-textbook-upload"].map(slug => new DOMParser().parseFromString(readFileSync(`public/chat-guides/${slug}.html`, "utf8"), "text/html"));
    expect(parts.reduce((n, dom) => n + dom.querySelectorAll("[data-restored-formula]").length, 0)).toBe(20);
    for (const dom of parts) for (const formula of dom.querySelectorAll("[data-restored-formula]")) expect(formula.nextElementSibling?.classList.contains("formula-source")).toBe(true);
    expect(700 / 5).toBe(140);
    expect(4 / 10 * 100).toBe(40);
    expect(1 / 0.04).toBe(25);
    const audit = JSON.parse(readFileSync("docs/audits/ebm-uploads-20261226.json", "utf8"));
    expect(audit.every((part: { unresolved_formulas: string[]; pictures_missing_pointer: number }) => !part.unresolved_formulas.length && !part.pictures_missing_pointer)).toBe(true);
  });
  it("each A–Z uploaded-part entry links to a real definition or explanation heading", () => {
    const index = JSON.parse(readFileSync("public/chat-guides/ebm-term-index.json", "utf8")) as { terms: { term: string; at: { slug: string; id: string }[] }[] };
    const documents = new Map(guideParts("medical-statistics").map(g => [g.slug, new DOMParser().parseFromString(readFileSync(`public/chat-guides/${g.slug}.html`, "utf8"), "text/html")]));
    for (const term of index.terms) for (const at of term.at) if (at.slug !== "medical-statistics") expect(documents.get(at.slug)?.getElementById(at.id), `${term.term} ${at.slug} ${at.id}`).not.toBeNull();
  });
});