import { describe, expect, it } from "vitest";
import { applyApprovedFindings, canApplyFinding, reviewBlocks, safeBatch, type Finding } from "../lib/sourceBookReview";
const base = JSON.stringify({ id: "keep-id", title: "Keep title", sections: [{ heading: "Clinical content", md: "An example statement is incorrect. A second finding needs review." }], plates: [{ url: "https://example.com/image", caption: "A caption should not be changed by a text audit." }], other: "Use the existing [clinical guideline](https://example.com/guideline)." });
const make = (before: string, after: string, blockId = "b0"): Finding => ({ blockId, category: "conflict", severity: "medium", before, after, page: "PDF page 3", evidence: "A source locator", reason: "Compare with source" });
describe("book review: exact-match approved patch engine", () => {
  it("preserves identifiers, structural keys and illustrations", () => {
    const f = make("An example statement is incorrect.", "An example statement has been corrected.");
    const v = JSON.parse(applyApprovedFindings(base, "json", [f]));
    expect(v.id).toBe("keep-id"); expect(v.title).toBe("Keep title");
    expect(v.sections[0].heading).toBe("Clinical content"); expect(v.plates).toEqual(JSON.parse(base).plates);
    expect(v.sections[0].md).toBe("An example statement has been corrected. A second finding needs review.");
  });
  it("applies independent selected findings only", () => {
    const a = make("An example statement is incorrect.", "First approved replacement.");
    const b = make("A second finding needs review.", "Second approved replacement.");
    expect(JSON.parse(applyApprovedFindings(base, "json", [a, b])).sections[0].md).toBe("First approved replacement. Second approved replacement.");
    expect(applyApprovedFindings(base, "json", [a])).toContain("A second finding needs review.");
  });
  it("rejects ambiguity, overlapping, stale, unsupported and empty selections", () => {
    expect(() => applyApprovedFindings(base, "json", [])).toThrow();
    expect(() => applyApprovedFindings(base, "json", [make("wrong old text", "new text")])).toThrow();
    expect(() => applyApprovedFindings(base, "json", [make("An example statement", "Revised"), make("statement is incorrect", "different statement")])).toThrow(/overlap/);
    expect(() => applyApprovedFindings(base, "json", [{ ...make("An example statement", "New text"), category: "not-found" }])).toThrow();
    const repeated = JSON.stringify({ details: "The same claim. The same claim." });
    expect(() => applyApprovedFindings(repeated, "json", [make("The same claim.", "Different.")])).toThrow();
  });
  it("does not permit changes to URLs or injected markup", () => {
    expect(canApplyFinding(reviewBlocks(base, "json")[1], make("guideline", "malicious", "b1"), "json")).toBe(false);
    expect(() => applyApprovedFindings(base, "json", [make("An example statement", "<script>bad</script>")])).toThrow();
  });
  it("changes a literal visible HTML text passage without reserialising markup", () => {
    const h = '<section data-foo="An example statement is incorrect."><p>An example statement is incorrect.</p><script>Never review this text.</script><img src="/plate.png"></section>';
    const blocks = reviewBlocks(h, "html");
    expect(blocks).toHaveLength(1);
    const result = applyApprovedFindings(h, "html", [make("An example statement is incorrect.", "A corrected statement is here.")]);
    expect(result).toBe(h.replace("<p>An example statement is incorrect.", "<p>A corrected statement is here."));
  });
  it("includes short dose, route and frequency fields", () => {
    expect(reviewBlocks(JSON.stringify({ id: "keep", medication: { dose: "5 mg", route: "IM", frequency: "BD" } }), "json").map(x => x.text)).toEqual(["5 mg", "IM", "BD"]);
  });
  it("rejects invalid or duplicate passage selections", () => {
    const blocks = reviewBlocks(base, "json");
    expect(safeBatch(blocks, ["b0"])).toHaveLength(1);
    expect(() => safeBatch(blocks, ["b0", "b0"])).toThrow();
    expect(() => safeBatch(blocks, ["b999"])).toThrow();
  });
});
