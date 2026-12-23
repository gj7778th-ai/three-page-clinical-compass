import { describe, expect, it } from "vitest";
import { missingPictureId, examPictureKey } from "@/lib/examPictureNeed";

describe("exam questions that need a picture (owner, 23 Dec 2026)", () => {
  it("flags a question that names a picture but has none attached", () => {
    expect(missingPictureId({ id: "Q1", image_id: "NEURO-006" })).toBe("NEURO-006");
    expect(examPictureKey("Q1")).toBe("exam:Q1");
  });
  it("does not flag questions with a picture already, or with no picture named", () => {
    expect(missingPictureId({ id: "Q2", image_id: "NEURO-014", review_image: { src: "/x.jpg", caption: "c" } })).toBeNull();
    expect(missingPictureId({ id: "Q3", image_id: "DERM-001", illustration: { src: "/y.svg", caption: "c" } })).toBeNull();
    expect(missingPictureId({ id: "Q4" })).toBeNull();
  });
});
