import { describe, it, expect } from "vitest";
import { EXAM_BANKS, bankById, inBank, bankMembership, banksForFormat } from "@/lib/examBanks";
import { profileById, stationClock, EXAM_PROFILES } from "@/lib/examProfiles";
import { paperPool } from "@/lib/examPractice";
import { LICENSING_OSCE_IDS, osceTrainingLevel } from "@/lib/osceTrainingLevel";
import type { Item } from "@/lib/examStudio";
const item = (o: Record<string, unknown>) => ({ sid: "x", level: "Moderate", ...o }) as Item;
describe("exam banks", () => {
  it("has a bank for each exam named by the owner", () => {
    expect(EXAM_BANKS.map((b) => b.id)).toEqual(["amc", "plab2", "nac", "mccqe", "nzrex", "mrcgp", "mrcgp-int", "fracgp", "facrrm", "frnzcgp", "ccfp"]);
  });
  it("never puts an item in an overseas exam by keywords", () => {
    expect(inBank(bankById("plab2")!, "osce", item({ scenario: "suspected ectopic pregnancy" }))).toBe(false);
    expect(inBank(bankById("plab2")!, "osce", item({ id: LICENSING_OSCE_IDS[0], scenario: "knee sprain", exams: ["plab2"] }))).toBe(true);
  });
  it("keeps Australian-only content out of overseas exams even when tagged", () => {
    expect(bankMembership(bankById("mrcgp")!, "mcq", item({ scenario: "A PBS authority script is needed", exams: ["MRCGP"] }))).toBeNull();
    expect(bankMembership(bankById("mrcgp")!, "mcq", item({ scenario: "Chest pain on exertion", exams: ["MRCGP"] }))).toBe("exam");
  });
  it("shares untagged Australian content with the fellowship exams only", () => {
    expect(bankMembership(bankById("facrrm")!, "stamps", item({ scenario: "rural snake bite" }))).toBe("shared");
    expect(bankMembership(bankById("facrrm")!, "cce", item({ scenario: "rural snake bite" }))).toBeNull();
    expect(bankMembership(bankById("amc")!, "mcq", item({ scenario: "x" }))).toBeNull();
    expect(bankMembership(bankById("fracgp")!, "mcq", item({ scenario: "x", exams: ["amc"] }))).toBeNull();
  });
  it("lists parts from the profiles", () => {
    expect(bankById("plab2")!.parts!.map((p) => p.label)).toEqual(["PLAB 1", "PLAB 2"]);
    expect(bankById("mccqe")!.formats).toEqual(["mcq"]);
    expect(bankById("nzrex")!.formats).toEqual(["osce"]);
    expect(bankById("fracgp")!.parts!.map((p) => p.format)).toEqual(["mcq", "emq", "kfp", "cce"]);
    expect(banksForFormat("osce").map((c) => c.bank.id).sort()).toEqual(["amc", "mrcgp-int", "nac", "nzrex", "plab2"]);
  });
  it("uses verified station times: StAMPS 10 minutes, CCE 15 + 5, AMC 8 + 2", () => {
    expect(stationClock("stamps")).toMatchObject({ stationMinutes: 10, readingMinutes: 5 });
    expect(stationClock("cce")).toMatchObject({ stationMinutes: 15, readingMinutes: 5 });
    expect(stationClock("osce")).toMatchObject({ stationMinutes: 8, readingMinutes: 2 });
    expect(stationClock("cce", "mrcgp-sca")).toMatchObject({ stationMinutes: 12, readingMinutes: 0, official: true });
    expect(profileById("fracgp-akt")).toMatchObject({ verified: true, timing: { items: 150, minutes: 240 } });
    expect(profileById("mrcgp-akt")!.sourceUrl).toContain("/applied-knowledge-test/akt-introduction");
    expect(profileById("fracgp-emq")!.status).toBe("supplemental");
    for (const p of EXAM_PROFILES) { expect(p.sourceUrl).toMatch(/^https:\/\//); if (!p.verified) expect(p.timing).toBeUndefined(); }
  });
  it("a named paper falls back to general practice when the exam has too few questions", () => {
    const pool = [item({ sid: "a", exams: ["plab2"] }), item({ sid: "b" })];
    expect(paperPool(1, pool, (i) => i.sid === "a")).toMatchObject({ basis: "exam" });
    expect(paperPool(5, pool, (i) => i.sid === "a")).toMatchObject({ basis: "general" });
  });
});

describe("OSCE training allocation", () => {
  it("allocates exactly 150 unique licensing IDs, with every other OSCE a postgraduate target", () => {
    expect(new Set(LICENSING_OSCE_IDS).size).toBe(150);
    expect(osceTrainingLevel({id: LICENSING_OSCE_IDS[0]})).toBe("licensing");
    expect(osceTrainingLevel({sid: "ORIGINAL-" + LICENSING_OSCE_IDS[0]})).toBe("licensing");
    expect(osceTrainingLevel({id: "unallocated"})).toBe("postgraduate");
    expect(inBank(bankById("amc")!, "osce", item({id: "unallocated", exams: ["AMC"]}))).toBe(false);
  });
});
