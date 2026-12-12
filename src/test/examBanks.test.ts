import { describe, it, expect } from "vitest";
import { EXAM_BANKS, bankById, inBank, banksForFormat } from "@/lib/examBanks";
import type { Item } from "@/lib/examStudio";
const item = (o: Record<string, unknown>) => ({ sid: "x", level: "Moderate", ...o }) as Item;
describe("exam banks", () => {
  it("has a bank for each exam named by the owner", () => {
    expect(EXAM_BANKS.map((b) => b.id)).toEqual(["amc", "plab2", "nac", "mccqe", "nzrex", "mrcgp", "mrcgp-int", "fracgp", "facrrm", "frnzcgp", "ccfp"]);
  });
  it("only shows formats the exam uses", () => {
    expect(inBank(bankById("facrrm")!, "stamps", item({ scenario: "rural snake bite" }))).toBe(true);
    expect(inBank(bankById("facrrm")!, "cce", item({ scenario: "rural snake bite" }))).toBe(false);
  });
  it("filters by the exam's focus, and explicit tags win", () => {
    expect(inBank(bankById("plab2")!, "osce", item({ scenario: "suspected ectopic pregnancy" }))).toBe(true);
    expect(inBank(bankById("plab2")!, "osce", item({ scenario: "knee sprain" }))).toBe(false);
    expect(inBank(bankById("plab2")!, "osce", item({ scenario: "knee sprain", exams: ["plab2"] }))).toBe(true);
  });
  it("highlights each exam's parts: PLAB has PLAB 1 and 2, MCCQE is MCQ only, FRACGP has four", () => {
    expect(bankById("plab2")!.parts!.map((p) => p.label)).toEqual(["PLAB 1", "PLAB 2"]);
    expect(bankById("mccqe")!.formats).toEqual(["mcq"]);
    expect(bankById("fracgp")!.parts!.map((p) => p.format)).toEqual(["mcq", "emq", "kfp", "cce"]);
  });
  it("the clinical OSCE picker lists AMC, PLAB 2, NZREX, NAC and MRCGP International", () => {
    expect(banksForFormat("osce").map((c) => c.bank.id).sort()).toEqual(["amc", "mrcgp-int", "nac", "nzrex", "plab2"]);
  });
});
