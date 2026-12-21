import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { PageNavigation, destinationParts } from "@/components/PageNavigation";
import { neighbours, sheetChapter } from "@/lib/readingNavigation";
import { HistoryChapter } from "@/components/HistoryChapter";
import type { Presentation } from "@/lib/presentations";
import { readFileSync } from "node:fs";
vi.mock("@tanstack/react-router", () => ({ Link: ({ to, hash, children, title, className }: { to: string; hash?: string; children: React.ReactNode; title?: string; className?: string }) => <a href={`${to}${hash ? `#${hash}` : ""}`} title={title} className={className}>{children}</a> }));
describe("reading navigation", () => {
  const items = [{ slug: "one", group: "A" }, { slug: "other", group: "B" }, { slug: "hidden", group: "A" }, { slug: "two", group: "A" }];
  it("keeps neighbours in the current chapter and skips hidden items", () => {
    expect(neighbours(items, "one", new Set(["hidden"]))).toEqual({ prev: undefined, next: items[3] });
    expect(neighbours(items, "two", new Set(["hidden"]))).toEqual({ prev: items[0], next: undefined });
  });
  it("has no neighbours for an unknown page", () => { expect(neighbours(items, "missing")).toEqual({ prev: undefined, next: undefined }); });
  it("resolves History chapter from a direct guide link", () => { expect(sheetChapter("/guide/$slug", "history-beyond-socrates", "/guide")).toBe("/book#chapter-history-taking"); });
  it("returns imaging and statistics readers to the merged Book sections", () => {
    expect(sheetChapter("/guide/$slug", "diagnostic-imaging", "/guide")).toBe("/book#chapter-pathology-imaging");
    expect(sheetChapter("/ref/$slug", "radiology", "/book")).toBe("/book#chapter-pathology-imaging");
    expect(sheetChapter("/guide/$slug", "medical-statistics", "/guide")).toBe("/book#chapter-evidence-based-medicine");
    expect(sheetChapter("/guide/$slug", "cbd-marking-guide", "/exam-studio")).toBe("/exam-studio");
  });
  it("preserves chapter hashes separately from the pathname", () => { expect(destinationParts("/book#chapter-history-taking")).toEqual({ to: "/book", hash: "chapter-history-taking" }); });
  it("shows disabled boundaries and both return destinations", () => {
    const html = renderToStaticMarkup(<PageNavigation chapter="/book#chapter-history-taking" next={{ to: "/p/2013" }} />);
    expect(html).toContain('disabled=""'); expect(html).toContain('href="/p/2013"'); expect(html).toContain('href="/book#chapter-history-taking"'); expect(html).toContain('href="/book"');
  });
});
describe("History is a chapter, not a symptom consultation", () => {
  const p = JSON.parse(readFileSync("src/data/pres/1957.json", "utf8")) as Presentation;
  it("keeps the new banner without clinical step cards or a patient quote", () => {
    const html = renderToStaticMarkup(<HistoryChapter p={p} />);
    expect(html).toContain('class="sheet-banner"'); expect(html).toContain('data-testid="history-chapter"'); expect(html).not.toContain('sheet-banner-quote'); expect(html).not.toContain('cp-step'); expect(html).not.toContain('Step 1A');
  });
  it("retains every non-metadata source statement", () => {
    const excluded = new Set(["id", "number", "n", "title", "shortTitle", "presentation", "subtitle", "references", "review", "aiDrafted"]);
    const leaves = (v: unknown): string[] => typeof v === "string" ? [v] : Array.isArray(v) ? v.flatMap(leaves) : v && typeof v === "object" ? Object.values(v).flatMap(leaves) : [];
    const html = renderToStaticMarkup(<HistoryChapter p={p} />);
    const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");
    for (const [k, v] of Object.entries(p)) if (!excluded.has(k)) for (const text of leaves(v)) if (text) expect(html, `${k}: ${text}`).toContain(escape(text));
  });
});
