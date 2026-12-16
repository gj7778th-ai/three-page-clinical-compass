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
  expect(examinationFinding({ area: "Sensory testing", detail: "Thenar eminence sensation" }, [{ sign: "Thenar atrophy" }])).toBeUndefined();
  for (const id of ["0178", "0512"]) {
   const sheet = JSON.parse(readFileSync(`src/data/pres/${id}.json`, "utf8"));
   const sensory = sheet.examination.find((x: { area: string }) => /sensory/i.test(x.area));
   const finding = examinationFinding<{ sign: string }>(sensory, sheet.positiveFindings.exam);
   if (!sensory) { expect(finding).toBeUndefined(); continue; }
   expect(finding?.sign).toMatch(/sensation|discrimination/i);
   expect(finding?.sign).not.toMatch(/atrophy|wasting/i);
  }
 });
 it("matches an unlinked finding to the step that examines it", () => {
  const f = [{ sign: "Third heart sound (S3 gallop)" }, { sign: "Bilateral pitting ankle oedema" }];
  expect(examinationFinding({ area: "Peripheral signs", detail: "Pitting oedema to sacrum or ankles" }, f)?.sign).toMatch(/oedema/);
  expect(examinationFinding({ area: "Vital signs", detail: "Pulse rate" }, f)).toBeUndefined();
 });
});
import { examinationFindings } from "@/lib/diagnosticAccuracy";
describe("whole examination table", () => {
 it("uses each finding once, on the row that examines it", () => {
  const rows = [{ area: "Respiratory examination", detail: "focal wheeze, crackles" }, { area: "Chest wall palpation", detail: "reproducible tenderness" }, { area: "Vascular", detail: "abdominal tenderness" }];
  const out = examinationFindings(rows, [{ sign: "Reproducible chest wall tenderness" }]);
  expect(out.map((x) => x?.sign ?? null)).toEqual([null, "Reproducible chest wall tenderness", null]);
 });
});
