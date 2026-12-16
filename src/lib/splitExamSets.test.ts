import { describe, expect, it } from "vitest";
// @ts-expect-error plain ESM script without types
import { parseEmqSet, parseMcqSet, parseAkt, parseBracketKfp, sectionsOf } from "../../scripts/split-exam-sets.mjs";

const opts = "#### Option List\n* **A.** Gout\n* **B.** Pseudogout\n* **C.** Septic arthritis\n";

describe("split-exam-sets layouts", () => {
  it("EMQ with '##### Case' blocks maps the reply's answer letter to the option", () => {
    const md = `Content:\n### Rheum EMQ 1: Joints\n${opts}\n##### Case 1\nHot knee, crystals.\n* **Correct Answer:** **B. Pseudogout**\n* **Rationale:** CPPD.\n`;
    const e = parseEmqSet(sectionsOf(md)[0], "X");
    expect(e.vignettes[0].answer).toBe(1);
    expect(e.vignettes[0].stem).toContain("Hot knee");
  });
  it("EMQ answer key in a following section is used", () => {
    const md = `Content:\n### Rheum EMQ 2: Joints\n${opts}\n##### Case 1\nFever, joint.\n### Answer Key and Detailed Clinical Explanations\n#### 1. Correct Answer: C. Septic arthritis\n* Tap it.\n`;
    const s = sectionsOf(md);
    expect(parseEmqSet(s[0], "X", s[1]).vignettes[0].answer).toBe(2);
  });
  it("numbered 'Matching Answer' layout", () => {
    const md = `Content:\n### Rheum EMQ 3\n${opts}\n1. **Case 1 (Gout)**\n   * **Vignette**: Toe pain.\n   * **Matching Answer**: **A**\n   * **Clinical Discriminator**: Urate.\n`;
    const v = parseEmqSet(sectionsOf(md)[0], "X").vignettes[0];
    expect(v.answer).toBe(0);
    expect(v.why).toContain("Urate");
  });
  it("numbered MCQs take answers from the later 'MCQ Answers' section", () => {
    const md = `Content:\n### Fellowship MCQs\n#### Question 1\nWhich drug?\n* **A.** One\n* **B.** Two\n### MCQ Answers & Explanations\n#### Question 1\n* **Correct Answer: B**\n* **Detailed Explanation:** Because.\n`;
    const s = sectionsOf(md);
    const [q] = parseMcqSet(s[0], s[1], "M");
    expect(q.answer).toBe(1);
    expect(q.options).toEqual(["One", "Two"]);
  });
  it("AKT bracket layout and KFP selection limit", () => {
    const akt = `Content:\n### AKT Question 1: X\n#### Clinical Vignette\n> A man.\n#### Question\n**Best?**\n- [A] a\n- [B] b\n**Correct Answer:** **[B] b**\n**Examiner Rationale:** r\n`;
    expect(parseAkt(sectionsOf(akt)[0], "A").answer).toBe(1);
    const kfp = `Content:\n### KFP 1: Y\n#### Clinical Stem\n> Stem.\n#### Question 1.1 (Next)\n**Next steps? Select TWO (2) options.**\n- [A] a\n- [B] b\n- [C] c\n**Correct Answers:** [A], [C] *(or [B] if remote)*\n`;
    const k = parseBracketKfp(sectionsOf(kfp)[0], "K");
    expect(k.questions[0]).toMatchObject({ max: 2, answers: [0, 2] });
  });
});
