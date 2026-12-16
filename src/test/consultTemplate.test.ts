import { describe, it, expect } from "vitest";
import { consultTemplate } from "@/lib/nonClinical";

describe("consultTemplate", () => {
  it("clinical symptom → A", () => expect(consultTemplate(999999, "I have chest pain")).toBe("A"));
  it("certificate request → B", () => expect(consultTemplate(999999, "I need a medical certificate")).toBe("B"));
  it("WorkCover injury → C", () => expect(consultTemplate(999999, "I hurt my back and need a WorkCover form")).toBe("C"));
});
