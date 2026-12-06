import { describe, expect, it } from "vitest";
import { MERGED_INTO, catalogueItems, chapterFor, guideFor, presentationChapters } from "./chapters";

describe("presentation placement regressions", () => {
  const placements: [number, string][] = [
    [190, "Endocrine & Metabolic"], [195, "Endocrine & Metabolic"], [207, "Endocrine & Metabolic"],
    [238, "Urogenital System"], [307, "Psychiatry & Mental Health"],
    [981, "Occupational Medicine"], [987, "Occupational Medicine"],
    [988, "Occupational Medicine"],
    [1376, "Dilemmas in General Practice"],
    [1386, "Dilemmas in General Practice"],
    [1389, "Dilemmas in General Practice"],
    [1430, "Dilemmas in General Practice"],
    [1543, "Miscellaneous"],
    [1316, "Gynaecology & Obstetrics"], [846, "Skin"], [526, "Occupational Medicine"],
    [644, "Aviation Medicine"], [661, "Aviation Medicine"], [683, "Diving Medicine"],
    [1122, "Oncology & Palliative Care"], [1238, "Older Persons & Disability"],
    [773, "Bites & Stings"], [677, "Diving Medicine"], [963, "STIs & Sexual Health"],
    [968, "STIs & Sexual Health"], [1263, "Men's Health"], [11, "Cardiovascular System"], [12, "Cardiovascular System"], [13, "Cardiovascular System"], [1867, "Trauma & Initial Management"], [2007, "Oncology & Palliative Care"], [2776, "Paediatrics & Adolescents"], [2824, "Sleep Medicine"], [2827, "Sleep Medicine"],
    [2828, "Digestive System"], [2864, "Digestive System"],
    [2014, "Physical Examination"], [2126, "Musculoskeletal System & Spine"],
    [1957, "History Taking"], [1980, "Choosing & Interpreting Pathology"],
    [2053, "Blood & Bone Marrow (incl. Myeloproliferative & Lymphomas)"],
  ];
  it.each(placements)("keeps catalogue #%i in %s", (n, expected) => {
    const item = catalogueItems.find((i) => i.n === n);
    expect(item).toBeDefined();
    if (!item) throw new Error(`Missing catalogue item ${n}`);
    expect(chapterFor(item)).toBe(expected);
  });
  it.each(["I want to reduce the number of tablets.", "Operational duties.", "An established relationship."])(
    "does not classify substring collisions: %s", (t) => {
      expect(chapterFor({ n: 99999, t, s: "" })).toBe("General & Undifferentiated");
    },
  );
  it("recognises a genuine testosterone topic rather than treating it as a substring collision", () => {
    expect(chapterFor({ n: 99999, t: "Testosterone replacement.", s: "" })).toBe("Men's Health");
  });
  it("preserves P132 and P135 and assigns every presentation exactly once", () => {
    const items = presentationChapters.flatMap((c) => c.items);
    expect(items.find((i) => i.n === 2828)?.seq).toBe(132);
    expect(items.find((i) => i.n === 2864)?.seq).toBe(135);
    expect(items).toHaveLength(catalogueItems.filter((i) => !MERGED_INTO[i.n]).length);
    expect(new Set(items.map((i) => i.n)).size).toBe(items.length);
    expect(new Set(items.map((i) => i.seq)).size).toBe(items.length);
  });
  it.each([
    "Doctor, I am losing weight, have stomach discomfort and my sugar is high",
    "I have palpitations.", "I have night sweats.", "I feel depressed.",
    "I am standing on a bridge.", "I need HIV testing.", "I need PrEP.",
    "I have anaphylaxis.", "I need testosterone replacement.", "The established relationship rule.",
  ])("never replaces a clinical or governance sheet with a keyword guide: %s", (title) => {
    expect(guideFor(title)).toBeUndefined();
  });
});