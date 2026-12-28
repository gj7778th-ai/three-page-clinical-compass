import { describe, expect, it } from "vitest";
import { additionsFor, appendToArray, gate, NO_DOSE, type Entry, type Need } from "../../scripts/fill-step11";
import { applySupplement } from "@/lib/mergedManagement";

const entry = (over: Partial<Entry> = {}): Entry => ({ condition: "Acute appendicitis", features: "Migratory right iliac fossa pain; anorexia; low-grade fever", discriminator: "Pain migrating from the umbilicus to the right iliac fossa", tests: "Full blood count; C-reactive protein; ultrasound", expected: "Raised white cell count and inflamed non-compressible appendix", initialManagement: "Keep nil by mouth, give analgesia and arrange same-day surgical assessment in the emergency department.", medication: "", noMedicineReason: "urgent surgical referral", dose: "", sideEffects: "", contraindications: "", monitoring: "", ...over });
const need = (n: Need["need"]): Need => ({ condition: "Acute appendicitis", tier: "mustNotMiss", need: n });

describe("Step 11 fill gates", () => {
  it("rejects an entry written for another condition", () => {
    expect(gate(entry({ condition: "Mesenteric adenitis" }), need(["features"]), "adult")).toEqual({ reject: "condition name does not match the row" });
  });
  it("rejects genetic counselling on an acquired condition and paediatric referral on an adult sheet", () => {
    expect(gate(entry({ initialManagement: "Offer genetic counselling and review in general practice within one week of the result." }), need(["management"]), "adult")).toHaveProperty("reject");
    expect(gate(entry({ initialManagement: "Arrange paediatric referral and review in general practice within one week of the result." }), need(["management"]), "adult")).toHaveProperty("reject");
  });
  it("states no medicine indicated with its reason instead of leaving the cell blank", () => {
    const g = gate(entry(), need(["medicine"]), "adult"); if (!("entry" in g)) throw new Error("rejected");
    const m = additionsFor(g.entry, need(["medicine"])).mgmt!;
    expect(m["medication"]).toBe("No medicine indicated — urgent surgical referral");
    expect(m["medicines"]).toBe("Not applicable");
    expect(m["initialManagement"]).toBe("");
  });
  it("withholds a dose that has a number but no unit, route or frequency", () => {
    const base = { medication: "Macrolide: azithromycin", sideEffects: "Nausea; QT prolongation", contraindications: "Macrolide allergy" };
    const bad = gate(entry({ ...base, dose: "azithromycin 500" }), need(["medicine"]), "adult"); if (!("entry" in bad)) throw new Error("rejected");
    expect(bad.entry.dose).toBe(NO_DOSE);
    const ok = gate(entry({ ...base, dose: "Azithromycin 500 mg orally daily for 3 days" }), need(["medicine"]), "adult"); if (!("entry" in ok)) throw new Error("rejected");
    expect(ok.entry.dose).toBe("Azithromycin 500 mg orally daily for 3 days");
  });
  it("only writes the cells the row lacks", () => {
    const a = additionsFor(entry(), need(["discriminator"]));
    expect(a.mgmt).toBeUndefined();
    expect(Object.keys(a.supplement!).sort()).toEqual(["condition", "discriminator", "source"]);
  });
  it("accepts authoritative UK guidance without requiring AMH and keeps unsupported doses unverified", () => {
    const base = { medication: "Valaciclovir", sideEffects: "Nausea; headache", contraindications: "Valaciclovir or aciclovir hypersensitivity" };
    for (const dose of ["UK guidance: see NICE prescribing information", "UK product information: valaciclovir 1 g orally three times daily for 7 days"]) {
      const result = gate(entry({ ...base, dose }), need(["medicine"]), "adult");
      if (!("entry" in result)) throw new Error("UK guidance rejected");
      expect(result.entry.dose).toBe(dose);
    }
    const result = gate(entry({ ...base, dose: "Valaciclovir 1000" }), need(["medicine"]), "adult");
    if (!("entry" in result)) throw new Error("Entry rejected");
    expect(result.entry.dose).toBe(NO_DOSE);
    expect(NO_DOSE).toContain("not verified");
    expect(NO_DOSE).toContain("UK");
  });
  it("never overwrites authored wording", () => {
    const rows = applySupplement([{ tier: "common", condition: "Acute appendicitis", features: "Owner wording" }], [{ condition: "acute appendicitis", features: "Drafted", tests: "Ultrasound" }]);
    expect(rows[0]).toMatchObject({ features: "Owner wording", tests: "Ultrasound" });
  });
  it("appends without changing existing text", () => {
    const text = '{\n "presentation": "x",\n "conditionMgmt": [\n {\n  "condition": "A"\n }\n ]\n}\n';
    const out = appendToArray(appendToArray(text, "conditionMgmt", [{ condition: "B" }]), "ddxSupplement", [{ condition: "B" }]);
    const doc = JSON.parse(out);
    expect(doc.conditionMgmt.map((x: { condition: string }) => x.condition)).toEqual(["A", "B"]);
    expect(doc.ddxSupplement).toHaveLength(1);
    expect(out.startsWith('{\n "presentation": "x",\n "conditionMgmt": [\n {\n  "condition": "A"\n }')).toBe(true);
  });
});
