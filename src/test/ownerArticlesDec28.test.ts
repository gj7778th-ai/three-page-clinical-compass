import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { CHAT_GUIDES } from "@/lib/chatGuides";

const read = (slug: string) => readFileSync(`public/chat-guides/${slug}.html`, "utf8");
const sections = (html: string) => (html.match(/<h2 id="s\d+">/g) ?? []).length;
const rows = (html: string) => (html.match(/<tr/g) ?? []).length;

describe("owner articles of 28 Dec 2026", () => {
  it("are listed as owner guides after the existing ones", () => {
    const at = (s: string) => CHAT_GUIDES.findIndex((g) => g.slug === s);
    for (const s of ["drug-induced-nutritional-deficiencies", "modern-disease-nomenclature", "clinical-mimics-masqueraders"]) {
      expect(at(s), s).toBeGreaterThan(at("shuttlecock-approach"));
      expect(CHAT_GUIDES[at(s)]?.owner).toBe(true);
    }
    expect(at("art-of-consultation") + 1).toBe(18);
  });

  it("carry every section and table row of the articles", () => {
    const d = read("drug-induced-nutritional-deficiencies"), n = read("modern-disease-nomenclature"), m = read("clinical-mimics-masqueraders");
    expect(sections(d)).toBe(9); expect(sections(n)).toBe(15); expect(sections(m)).toBe(20);
    // data rows + one header row per table
    expect(rows(d)).toBe(74 + 8); expect(rows(n)).toBe(205 + 16); expect(rows(m)).toBe(260 + 20 + 2);
    for (const t of ["Metformin-associated B12 deficiency", "Excess zinc supplementation", "Review the indication for the causative medication"]) expect(d).toContain(t);
    for (const t of ["Arginine vasopressin deficiency (AVP-D)", "MetALD", "Factitious disorder imposed on self", "They are not all exact one-to-one replacements"]) expect(n).toContain(t);
    for (const t of ["Acute coronary syndrome vs GORD", "POEMS syndrome", "Finding urate crystals does not exclude concomitant joint infection", "diagnostic clues rather than definitive exclusion criteria"]) expect(m).toContain(t);
  });

  it("leave out the owner's prompts, chat remarks and web-search picture captions", () => {
    const all = read("drug-induced-nutritional-deficiencies") + read("modern-disease-nomenclature") + read("clinical-mimics-masqueraders");
    for (const t of ["medications causing dietary deficiencies", "What are new names of various diseases", "mimivk", ">push<", "Suggested GP Atlas placement", "I recommend adding", "I would recommend", "not yet been inserted", "valuable standalone chapter", "Quizlet", "Infobae", "MEDizzy", "Medscape", "Tandläkartidningen"]) expect(all, t).not.toContain(t);
  });
});
