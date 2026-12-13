import { describe, expect, it } from "vitest";
import { accuracyValues, examinationFinding } from "@/lib/diagnosticAccuracy";
import { readFileSync } from "node:fs";
describe("source-backed accuracy and authored examination associations", () => {
 it("withholds uncited numerical claims", () => {
  expect(accuracyValues({ sn: "15%", sp: "98%", lr: "7.9" })).toEqual([]);
 });
 it("labels each sourced value and rejects unsafe links", () => {
  expect(accuracyValues({ sp: "98%", source: "https://example.org/study" })).toEqual(["Specificity: 98%"]);
  expect(accuracyValues({ lr: "7.9", source: "javascript:alert(1)" })).toEqual([]);
 });
 it("never guesses thenar atrophy for a sensory test", () => {
  expect(examinationFinding({}, [{ sign: "Thenar atrophy" }])).toBeUndefined();
  for (const id of ["0178", "0512"]) {
   const sheet = JSON.parse(readFileSync(`src/data/pres/${id}.json`, "utf8"));
   const sensory = sheet.examination.find((x: { area: string }) => /sensory/i.test(x.area));
   const finding = examinationFinding<{ sign: string }>(sensory, sheet.positiveFindings.exam);
   expect(finding?.sign).toMatch(/sensation|discrimination/i);
   expect(finding?.sign).not.toMatch(/atrophy|wasting/i);
  }
 });
});
