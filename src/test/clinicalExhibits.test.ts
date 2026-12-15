import { describe, expect, it } from "vitest";
import { clinicalExhibits } from "@/components/studio/ClinicalExhibits";

describe("clinical exam exhibits", () => {
  const table = { kind: "table", title: "Blood count", columns: ["Test", "Result"], rows: [["Hb", "104 g/L"]] };
  const report = { kind: "report", title: "CT findings", text: "Extra-axial collection." };
  const image = { kind: "image", title: "Teaching image", src: "/exam/images/ct_subdural_haematoma.jpg", alt: "Axial head CT", source: "Existing teaching library", phase: "review" };
  it("renders valid candidate exhibits but hides answer-review images", () => {
    expect(clinicalExhibits([table, report, image])).toEqual([table, report]);
    expect(clinicalExhibits([table, report, image], true)).toEqual([table, report, image]);
  });
  it("rejects malformed tables and unsafe or unattributed new image URLs", () => {
    expect(clinicalExhibits([{ ...table, rows: [["Hb"]] }, { ...image, phase: "question", src: "https://example.com/image.jpg" }, { ...image, phase: "question", source: undefined }], true)).toEqual([]);
  });
  it("does not render unsupported or empty exhibits", () => {
    expect(clinicalExhibits(null)).toEqual([]);
    expect(clinicalExhibits([{ kind: "report", title: "Empty", text: "" }, { kind: "unknown", title: "Invalid" }])).toEqual([]);
  });
});
