import { describe, it, expect } from "vitest";
import { EXAM_BANKS, bankById, curate, bankMembership, banksForFormat } from "@/lib/examBanks";
import { profileById, stationClock, EXAM_PROFILES } from "@/lib/examProfiles";
import { paperPool } from "@/lib/examPractice";
import type { Item } from "@/lib/examStudio";
const item = (o: Record<string, unknown>) => ({ sid: "x", level: "Moderate", ...o }) as Item;
describe("exam banks", () => {
  it("has a bank for each exam named by the owner", () => {
    expect(EXAM_BANKS.map((b) => b.id)).toEqual(["amc", "plab2", "nac", "mccqe", "nzrex", "mrcgp", "mrcgp-int", "fracgp", "facrrm", "frnzcgp", "ccfp"]);
  });
  it("tags come only from the exams field, never from keywords", () => {
    expect(bankMembership(bankById("plab2")!, "osce", item({ scenario: "suspected ectopic pregnancy" }))).toBe("shared");
    expect(bankMembership(bankById("plab2")!, "osce", item({ scenario: "knee sprain", exams: ["plab2"] }))).toBe("exam");
  });
  it("keeps Australian-only content out of overseas exams, tagged or not", () => {
    expect(bankMembership(bankById("mrcgp")!, "mcq", item({ scenario: "A PBS authority script is needed", exams: ["MRCGP"] }))).toBeNull();
    expect(bankMembership(bankById("mrcgp")!, "mcq", item({ scenario: "Chest pain on exertion", exams: ["MRCGP"] }))).toBe("exam");
    expect(bankMembership(bankById("ccfp")!, "mcq", item({ scenario: "Medicare item for a care plan" }))).toBeNull();
    expect(bankMembership(bankById("frnzcgp")!, "mcq", item({ scenario: "NICE advises a two-week referral" }))).toBeNull();
  });
  it("no exam opens empty: general questions are shared with every exam in a format it uses", () => {
    for (const id of ["mrcgp-int", "frnzcgp", "ccfp", "mccqe", "nzrex", "amc", "fracgp"]) expect(bankMembership(bankById(id)!, "mcq", item({ scenario: "Chest pain on exertion" }))).toBe("shared");
    expect(bankMembership(bankById("facrrm")!, "cce", item({ scenario: "rural snake bite" }))).toBeNull();
  });
  it("entry exams get moderate and difficult only; postgraduate exams get some moderate, mostly difficult and very difficult", () => {
    const pool = [...Array(40)].map((_, n) => item({ sid: `m${n}`, level: "Moderate", scenario: "x" })).concat([...Array(40)].map((_, n) => item({ sid: `d${n}`, level: "Difficult", scenario: "x" })), [...Array(20)].map((_, n) => item({ sid: `v${n}`, level: "Very difficult", scenario: "x" })));
    const count = (list: Item[], l: string) => list.filter((i) => i.level === l).length;
    for (const id of ["amc", "plab2", "mccqe", "nzrex"]) { const list = curate(bankById(id)!, "mcq", pool); expect(count(list, "Very difficult")).toBe(0); expect(count(list, "Moderate")).toBe(40); expect(count(list, "Difficult")).toBe(40); }
    for (const id of ["fracgp", "facrrm"]) { const list = curate(bankById(id)!, "mcq", pool); expect(count(list, "Moderate")).toBe(40); expect(count(list, "Difficult")).toBe(40); expect(count(list, "Very difficult")).toBe(20); }
    for (const id of ["mrcgp", "mrcgp-int", "frnzcgp", "ccfp"]) {
      const list = curate(bankById(id)!, "mcq", pool);
      expect(count(list, "Difficult")).toBe(40); expect(count(list, "Very difficult")).toBe(20); expect(count(list, "Moderate")).toBe(15);
      expect(curate(bankById(id)!, "mcq", pool).map((i) => i.sid)).toEqual(list.map((i) => i.sid));
    }
  });
  it("lists parts from the profiles", () => {
    expect(bankById("plab2")!.parts!.map((p) => p.label)).toEqual(["PLAB 1", "PLAB 2", "EMQ practice"]);
    expect(bankById("mccqe")!.formats).toEqual(["mcq", "emq"]);
    expect(bankById("nzrex")!.formats).toEqual(["osce", "mcq", "emq"]);
    expect(banksForFormat("emq")).toHaveLength(EXAM_BANKS.length);
    expect(profileById("nac-mcq-practice")!.status).toBe("supplemental");
    expect(profileById("nzrex-knowledge")!.status).toBe("supplemental");
    expect(bankById("fracgp")!.parts!.map((p) => p.format)).toEqual(["mcq", "emq", "kfp", "cce"]);
    expect(bankById("mrcgp")!.parts!.map((p) => p.format)).toEqual(["mcq", "emq", "cce"]);
    expect(profileById("mrcgp-emq")!.status).toBe("supplemental");
    expect(bankMembership(bankById("mrcgp")!, "emq", item({ exams: ["MRCGP"], scenario: "x" }))).toBe("exam");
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
