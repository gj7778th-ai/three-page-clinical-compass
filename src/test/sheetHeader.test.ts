import { describe, expect, it } from "vitest";
import { complaintOf, patientWords, visitType } from "@/lib/sheetHeader";
describe("sheet header wording (owner template 14 Dec 2026)", () => {
  it("fixes 'Doctor, i have' capitalisation", () => expect(patientWords("Doctor, i have premature ejaculation.")).toBe("Doctor, I have premature ejaculation."));
  it("adds 'Doctor,' to plain patient words", () => expect(patientWords("I have chest pain.")).toBe("Doctor, I have chest pain."));
  it("clinical title drops the 'I have' stem", () => expect(complaintOf("Doctor, I have a lump in my testicle.")).toBe("A lump in my testicle"));
  it("pain visit", () => expect(visitType("I have chest pain.")).toBe("pain"));
  it("certificate is administrative", () => expect(visitType("I need a medical certificate.")).toBe("admin"));
  it("sexual health", () => expect(visitType("Doctor, i have premature ejaculation or another sexual-function concern.")).toBe("sexual"));
  it("child concern", () => expect(visitType("My child is not talking.")).toBe("child"));
  it("test results", () => expect(visitType("My blood tests showed abnormal liver function.")).toBe("results"));
});
