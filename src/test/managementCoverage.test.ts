import { describe, expect, it } from "vitest";
import { emptyDiagnosticColumns, missingManagementColumns, suppliedClinicalText } from "@/lib/managementCoverage";
import type { ManagedRow } from "@/lib/mergedManagement";

describe("individual Step 11 column coverage", () => {
  it("counts an existing displayed treatment note as management, not as diagnostic or disposition detail", () => {
    const row: ManagedRow = { tier: "common", condition: "Example", treatments: [{ condition: "Example", note: "Arrange urgent specialist assessment", rows: [] }] };
    expect(emptyDiagnosticColumns(row)).toEqual(["features", "discriminator", "tests", "expected", "disposition"]);
    expect(emptyDiagnosticColumns({ ...row, treatments: [{ condition: "Example", note: "Not supplied", rows: [] }] })).toContain("management");
  });
  it("does not call a row complete just because management exists", () => {
    expect(missingManagementColumns({ tier: "common", condition: "Example", management: "Existing action" })).toEqual(["features", "discriminator", "tests", "expected", "drug", "dose", "se", "caution", "disposition"]);
  });
  it("counts placeholders as missing, not meaningful non-drug instructions", () => {
    expect(suppliedClinicalText("Not reviewed. Check product information.")).toBe(false);
    expect(suppliedClinicalText("No antibiotic indicated for uncomplicated viral disease.")).toBe(true);
  });
  it("does not let one diagnostic column substitute for another", () => {
    const row: ManagedRow = { tier: "common", condition: "Example", features: "Feature", discriminator: "See features", tests: "Test", expected: "As above", management: "Action", disposition: "Review" };
    expect(missingManagementColumns(row)).toEqual(["discriminator", "expected", "drug", "dose", "se", "caution"]);
    expect(suppliedClinicalText("See management")).toBe(false);
    expect(suppliedClinicalText("See NICE prescribing information")).toBe(true);
    expect(suppliedClinicalText("See features of raised intracranial pressure on fundoscopy")).toBe(true);
  });
  it("requires every medication option to carry its own safety details", () => {
    const row: ManagedRow = { tier: "common", condition: "Example", features: "Finding", discriminator: "Clue", tests: "Indicated test", expected: "Result", management: "Action", disposition: "Specific review", treatments: [{ condition: "Example", rows: [{ line: "", drug: "One", dose: "One dose", se: "One effect", caution: "One precaution" }, { line: "", drug: "Two", dose: "Two dose", se: "", caution: "Two precaution" }] }] };
    expect(missingManagementColumns(row)).toEqual(["se"]);
  });
  it("excludes additional masquerade writing", () => {
    expect(missingManagementColumns({ tier: "masquerade", condition: "Existing clue" })).toEqual([]);
  });
});