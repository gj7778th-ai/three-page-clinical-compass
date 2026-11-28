import { describe, expect, it } from "vitest";
import { catalogueItems, chapterFor, guideFor, presentationChapters } from "./chapters";

describe("presentation placement regressions", () => {
  const placements: [number, string][] = [
    [190, "Endocrine & Metabolic"], [195, "Endocrine & Metabolic"], [207, "Endocrine & Metabolic"],
    [238, "Urogenital System"], [307, "Psychiatry & Mental Health"],
    [981, "Military medicine and operational health"], [987, "Military medicine and operational health"],
    [988, "Military medicine and operational health"],
    [1376, "Consent, confidentiality, capacity and professional boundaries"],
    [1386, "Consent, confidentiality, capacity and professional boundaries"],
    [1389, "Consent, confidentiality, capacity and professional boundaries"],
    [1430, "Family circumstances, custody and child-related requests"],
    [1543, "Doctors' health, professional conduct and reflective practice"],
    [1316, "Gynaecology & Obstetrics"], [846, "Skin"], [526, "Occupational Medicine"],
    [644, "Inflight & Flight Emergencies"], [661, "Aviation Medicine"], [683, "Diving Medicine"],
    [1122, "Oncology & Palliative Care"], [1238, "Older Persons & Disability"],
    [773, "Bites & Stings"], [677, "Diving Medicine"], [963, "STIs & Sexual Health"],
    [968, "STIs & Sexual Health"], [1263, "Gynaecology & Obstetrics"],
    [2828, "Digestive System"], [2864, "Digestive System"],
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
    expect(items).toHaveLength(catalogueItems.length);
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