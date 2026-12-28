import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { PageNavigation, destinationParts } from "@/components/PageNavigation";
import { neighbours, sheetChapter } from "@/lib/readingNavigation";
import { ReferenceChapter } from "@/components/ReferenceChapter";
import { REFERENCE_CHAPTERS, CHAPTER_META, PLACEHOLDER, chapterContent } from "@/lib/referenceChapters";
import type { Presentation } from "@/lib/presentations";
import { readFileSync } from "node:fs";
vi.mock("@/components/ClinicalPlates", () => ({ ClinicalPlates: () => null })); // loads plates over HTTP with a query client the static render lacks
vi.mock("@tanstack/react-router", () => ({ Link: ({ to, hash, children, title, className }: { to: string; hash?: string; children: React.ReactNode; title?: string; className?: string }) => <a href={`${to}${hash ? `#${hash}` : ""}`} title={title} className={className}>{children}</a> }));
describe("reading navigation", () => {
  const items = [{ slug: "one", group: "A" }, { slug: "other", group: "B" }, { slug: "hidden", group: "A" }, { slug: "two", group: "A" }];
  it("keeps neighbours in the current chapter, continues into the adjacent chapter and skips hidden items", () => {
    expect(neighbours(items, "one", new Set(["hidden"]))).toEqual({ prev: undefined, next: items[3] });
    expect(neighbours(items, "two", new Set(["hidden"]))).toEqual({ prev: items[0], next: items[1] });
    expect(neighbours(items, "other", new Set(["hidden"]))).toEqual({ prev: items[3], next: undefined });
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
describe("History Taking and Physical Examination are chapters, not symptom consultations", () => {
  const text = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/\s+/g, " ");
  const norm = (s: string) => s.replace(/\*/g, "").replace(/\s+/g, " ").trim();
  for (const n of [1957, 2014]) describe(`sheet ${n}`, () => {
    const p = JSON.parse(readFileSync(`src/data/pres/${n}.json`, "utf8")) as Presentation;
    const spec = REFERENCE_CHAPTERS[n]!;
    const html = renderToStaticMarkup(<ReferenceChapter p={p} />), page = text(html).replace(/\s+/g, " ");
    it("opens under the chapter banner with no symptom-sheet wording", () => {
      expect(html).toContain('class="sheet-banner"'); expect(html).toContain("Reference chapter"); expect(html).not.toContain("sheet-banner-quote"); expect(html).not.toContain("cp-step");
      for (const banned of ["Doctor,", "Patients may also say", "Step 1A", "Step 1B", "Type A", "SOCRATES first;", "Differential diagnosis", "Home remedies", "No specific medicine"]) expect(page, banned).not.toContain(banned);
    });
    it("shows general questions and condition-specific frameworks only on History Taking", () => {
      if (n === 1957) {
        expect(html).toContain("General questions for any clinical history");
        expect(html).toContain('id="chapter-complaint-frameworks"');
        expect(html).toContain("PQRST — alternative pain history");
        expect(html).toContain("DETAILS — general non-pain concern");
        expect(html).toContain("TiTrATE — dizziness and vertigo");
        expect(html).toContain("HEEADSSS — adolescent psychosocial history");
        expect(html.match(/<details\b/g)?.length).toBe(28);
        expect(page).not.toContain("Always execute SOCRATES first");
        expect(page).not.toContain("Apply SOCRATES to the presenting concern");
        expect(html.indexOf("General questions for any clinical history")).toBeLessThan(html.indexOf("SOCRATES for pain and broader history domains"));
      } else {
        expect(html).not.toContain("chapter-complaint-frameworks");
        expect(html).not.toContain("<details");
      }
    });
    it("maps every field of the sheet and shows every teaching line", () => {
      const { shown, unmapped } = chapterContent(p as unknown as Record<string, unknown>, spec);
      expect(unmapped).toEqual([]);
      for (const line of shown) expect(page.replace(/ /g, ""), line).toContain(norm(line).replace(/ /g, ""));
    });
    it("leaves out only placeholder lines and the listed symptom-sheet fields", () => {
      const { shown } = chapterContent(p as unknown as Record<string, unknown>, spec);
      const structural = new Set(["letter", "kind", "tier", "template", "evidence"]);
      const walk = (v: unknown, path: string): [string, string][] => typeof v === "string" ? [[path, v]] : Array.isArray(v) ? v.flatMap((x) => walk(x, path)) : v && typeof v === "object" ? Object.entries(v).flatMap(([k, x]) => structural.has(k) ? [] : walk(x, path ? `${path}.${k}` : k)) : [];
      const missing = walk(p, "").filter(([path, s]) => !CHAPTER_META.has(path.split(".")[0]!) && !shown.has(s) && !spec.omit.some((o) => path === o || path.startsWith(o + ".")));
      const unexplained = missing.filter(([, s]) => !PLACEHOLDER.test(s.trim()));
      console.log(`P${n}: ${missing.length} placeholder lines left out`, missing.map(([path, s]) => `${path}: ${s}`));
      expect(unexplained).toEqual([]);
    });
  });
});

describe("Communication and interviewing chapters read as articles (owner 24 Dec 2026)", () => {
  const text = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/\s+/g, " ");
  const norm = (s: string) => s.replace(/\*/g, "").replace(/\s+/g, " ").trim();
  for (const n of [2008, 2013, 2028]) it(`sheet ${n} has article headings, no steps, and keeps every teaching line`, () => {
    const p = JSON.parse(readFileSync(`src/data/pres/${n}.json`, "utf8")) as Presentation;
    const spec = REFERENCE_CHAPTERS[n]!;
    const html = renderToStaticMarkup(<ReferenceChapter p={p} />), page = text(html);
    expect(html).toContain("Questioning and listening"); expect(html).not.toContain("cp-step");
    for (const banned of ["Step 1A", "Step 1B", "Step 3", "Type A"]) expect(page, banned).not.toContain(banned);
    const { shown, unmapped } = chapterContent(p as unknown as Record<string, unknown>, spec);
    expect(unmapped).toEqual([]);
    for (const line of shown) expect(page.replace(/ /g, ""), line).toContain(norm(line).replace(/ /g, ""));
    const structural = new Set(["letter", "kind", "tier", "template", "evidence"]);
    const walk = (v: unknown, path: string): [string, string][] => typeof v === "string" ? [[path, v]] : Array.isArray(v) ? v.flatMap((x) => walk(x, path)) : v && typeof v === "object" ? Object.entries(v).flatMap(([k, x]) => structural.has(k) ? [] : walk(x, path ? `${path}.${k}` : k)) : [];
    const missing = walk(p, "").filter(([path, s]) => !CHAPTER_META.has(path.split(".")[0]!) && !shown.has(s) && !spec.omit.some((o) => path === o || path.startsWith(o + ".")));
    expect(missing.filter(([, s]) => !PLACEHOLDER.test(s.trim()))).toEqual([]);
  });
});
