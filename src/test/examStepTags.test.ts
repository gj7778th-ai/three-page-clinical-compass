import { describe, it, expect } from "vitest";
import { tagExamSteps } from "@/lib/examStepTags";
describe("tagExamSteps", () => {
  it("tags step headings without changing words and is idempotent", () => {
    const out = tagExamSteps("<li><em>Palpation</em>: x</li><li><em>Auscultation</em></li><li><em>Uterus</em></li>");
    expect(out).toContain('step-feel">FEEL</span> <em>Palpation</em>: x');
    expect(out).toContain('step-listen">LISTEN</span> <em>Auscultation</em>');
    expect(out).toContain("<li><em>Uterus</em></li>");
    expect(tagExamSteps(out)).toBe(out);
  });
});
