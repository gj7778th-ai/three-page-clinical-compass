import { describe, expect, it } from "vitest";
import { additionsFor, appendToArray, gate, gateMissing, NO_DOSE, type Entry, type Missing, type Need } from "../../scripts/fill-step11";
import { addMissingDifferentials, applySupplement, finishDiagnosticRows, mergeManagement, withMasquerades, type DiagnosticRow, type ManagementDetail } from "@/lib/mergedManagement";

const entry = (over: Partial<Entry> = {}): Entry => ({ condition: "Acute appendicitis", features: "Migratory right iliac fossa pain; anorexia; low-grade fever", discriminator: "Pain migrating from the umbilicus to the right iliac fossa", tests: "Full blood count; C-reactive protein; ultrasound", expected: "Raised white cell count and inflamed non-compressible appendix", initialManagement: "Keep nil by mouth, give analgesia and arrange same-day surgical assessment in the emergency department.", medication: "", noMedicineReason: "urgent surgical referral", dose: "", sideEffects: "", contraindications: "", monitoring: "", ...over });
const need = (n: Need["need"]): Need => ({ condition: "Acute appendicitis", rowKey: "acute appendicitis#1", tier: "mustNotMiss", need: n });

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
    expect(Object.keys(a.supplement!).sort()).toEqual(["condition", "discriminator", "rowKey", "source"]);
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
  it("rejects a cross-reference instead of accepting it as cell content", () => {
    expect(gate(entry({ features: "See investigations" }), need(["features"]), "adult")).toEqual({ reject: "features contains a cross-reference" });
    expect(gate(entry({ expected: "As above" }), need(["expected"]), "adult")).toEqual({ reject: "expected contains a cross-reference" });
    expect(gate(entry({ dose: "UK guidance: see NICE prescribing information", medication: "Valaciclovir", sideEffects: "Nausea", contraindications: "Hypersensitivity" }), need(["medicine"]), "adult")).toHaveProperty("entry");
  });
  it("fills only the targeted occurrence when two rows share a condition name", () => {
    const twins: DiagnosticRow[] = [{ tier: "common", condition: "Repeated" }, { tier: "uncommon", condition: "Repeated" }];
    const rows = applySupplement(twins, [{ condition: "Repeated", rowKey: "repeated#2", features: "Second row wording" }]);
    expect(rows[0]?.features).toBeUndefined();
    expect(rows[1]?.features).toBe("Second row wording");
    expect(rows.map(r => r.rowKey)).toEqual(["repeated#1", "repeated#2"]);
  });
  it("gives a name-only supplement and treatment entry to the first same-name row only", () => {
    const input: DiagnosticRow[] = [{ tier: "common", condition: "Repeated" }, { tier: "uncommon", condition: "Repeated" }];
    const rows = applySupplement(input, [{ condition: "Repeated", features: "Legacy wording" }]);
    expect(rows.map(r => r.features)).toEqual(["Legacy wording", undefined]);
    const merged = mergeManagement(rows, [{ condition: "Repeated", rows: [{ line: "First line", drug: "Paracetamol", dose: "1 g", se: "", caution: "" }] } as ManagementDetail]);
    expect(merged.rows.map(r => r.treatments?.length ?? 0)).toEqual([1, 0]);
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
describe("Step 11 masquerades and missing differentials (owner 29 Dec 2026)", () => {
  const listedRows = [{ tier: "common", condition: "Tension-type headache" }, { tier: "mustNotMiss", condition: "Subarachnoid haemorrhage" }];
  it("shows listed masquerades as rows, fills only their diagnostic cells and never attaches treatment to them", () => {
    const rows = finishDiagnosticRows(listedRows, { masquerades: [{ masquerade: "Depression", clue: "Low mood and early waking" }], ddxSupplement: [{ condition: "Depression", features: "Should not replace the clue", discriminator: "Headache tracks mood, not posture", tests: "Clinical diagnosis; no routine tests", expected: "Positive screening questions" }] });
    const m = rows.find(r => r.condition === "Depression")!;
    expect(m).toMatchObject({ tier: "masquerade", features: "Low mood and early waking", discriminator: "Headache tracks mood, not posture", tests: "Clinical diagnosis; no routine tests", expected: "Positive screening questions" });
    const treatment = { condition: "Depression", note: "", rows: [{ line: "First line", drug: "Selective serotonin reuptake inhibitor: sertraline", dose: "50 mg orally daily", se: "Nausea", caution: "Bipolar disorder" }] } as never;
    const merged = mergeManagement(rows, [treatment]);
    expect(merged.rows.find(r => r.condition === "Depression")?.treatments).toEqual([]);
    expect(merged.additional.map(r => r.condition)).toEqual(["Depression"]);
    expect(merged.missing).not.toContain("Depression");
  });
  it("keeps authored masquerade rows instead of adding the list a second time", () => {
    const authored = [{ tier: "masquerade", condition: "Authored masquerade" }];
    expect(withMasquerades(authored, [{ masquerade: "Depression", clue: "x" }])).toEqual(authored);
  });
  it("appends a missing differential after every existing row and never duplicates or renames one", () => {
    const rows = addMissingDifferentials(listedRows, [{ tier: "uncommon", condition: "Medication-overuse headache", features: "Daily headache with frequent analgesic use" }, { tier: "common", condition: "Tension-type headache", features: "Should be ignored" }, { tier: "invented", condition: "Bad group" }]);
    expect(rows.map(r => r.condition)).toEqual(["Tension-type headache", "Subarachnoid haemorrhage", "Medication-overuse headache"]);
    expect(rows[0]).toEqual(listedRows[0]);
  });
  const proposal = (over: Partial<Missing> = {}): Missing => ({ ...entry({ condition: "Giant cell arteritis (temporal arteritis)", initialManagement: "Arrange same-day inflammatory markers and urgent specialist review; begin treatment as directed without waiting for biopsy; safety-net for visual symptoms." , medication: "Corticosteroid: prednisolone", noMedicineReason: "", dose: "Prednisolone 40 mg orally daily, dose as directed by current guidance", sideEffects: "Hyperglycaemia; osteoporosis; infection", contraindications: "Systemic infection; caution in diabetes" }), tier: "mustNotMiss", ...over });
  it("refuses a proposed differential that is already listed, also as a bracketed synonym or a more specific form", () => {
    expect(gateMissing(proposal({ condition: "Subarachnoid haemorrhage" }), listedRows, "adult")).toEqual({ reject: "already listed" });
    expect(gateMissing(proposal({ condition: "Subarachnoid haemorrhage (aneurysmal bleed)" }), listedRows, "adult")).toEqual({ reject: "already listed" });
    expect(gateMissing(proposal({ condition: "Chronic tension-type headache" }), listedRows, "adult")).toEqual({ reject: "already listed" });
    expect(gateMissing(proposal({ tier: "possible" }), listedRows, "adult")).toEqual({ reject: "unknown group" });
  });
  it("accepts a new not-to-be-missed cause with management, and a new masquerade with diagnostic detail only", () => {
    const serious = gateMissing(proposal(), listedRows, "adult");
    if (!("added" in serious)) throw new Error(serious.reject);
    expect(serious.added).toMatchObject({ tier: "mustNotMiss", condition: "Giant cell arteritis (temporal arteritis)" });
    expect(serious.mgmt?.["medication"]).toBe("Corticosteroid: prednisolone");
    const masquerade = gateMissing(proposal({ tier: "masquerade", condition: "Depression" }), listedRows, "adult");
    if (!("added" in masquerade)) throw new Error(masquerade.reject);
    expect(masquerade.mgmt).toBeUndefined();
    expect(Object.keys(masquerade.added).sort()).toEqual(["condition", "discriminator", "expected", "features", "source", "tests", "tier"]);
  });
});
