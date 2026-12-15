import { describe, expect, it } from "vitest";
import { uniqueClinicalMatch, unmatchedClinicalLabels } from "./clinicalExactMatch";
const rows = [
  { condition: "Pronator syndrome", medicines: "Authored plan" },
  { condition: "Median nerve palsy (traumatic)", medicines: "Trauma plan" },
];
describe("clinical exact-match safeguards", () => {
  it("does not match a shared word or partial diagnosis", () => {
    expect(uniqueClinicalMatch("Pronator syndrome", [{condition:"Genetic syndrome"}], r=>r.condition)).toBeUndefined();
    expect(uniqueClinicalMatch("Median nerve palsy", rows, r=>r.condition)).toBeUndefined();
  });
  it("preserves clinical qualifiers", () => {
    expect(uniqueClinicalMatch("Median nerve palsy (compressive)", rows, r=>r.condition)).toBeUndefined();
    expect(uniqueClinicalMatch("  PRONATOR SYNDROME ", rows, r=>r.condition)?.medicines).toBe("Authored plan");
  });
  it("refuses duplicates instead of silently selecting one", () => {
    expect(uniqueClinicalMatch("Pronator syndrome", [...rows, rows[0]!], r=>r.condition)).toBeUndefined();
    expect(unmatchedClinicalLabels(["Pronator syndrome","Genetic syndrome","Genetic syndrome"],rows,r=>r.condition)).toEqual(["Genetic syndrome"]);
  });
});
