import { describe, it, expect } from "vitest";
import catalogue from "@/data/catalogue.json";
import { gpDomainRows, familyPattern, adminWorkbook, keyQuestions } from "./gpAtlas";

describe("GP Atlas templates", () => {
  it("chest pain presentation gets 18 rows with focused cardiovascular rows", () => {
    const cp = (catalogue as { n: number; t: string }[]).find((c) => /chest pain/i.test(c.t))!;
    const rows = gpDomainRows(cp.n);
    expect(rows).toHaveLength(18);
    expect(rows.find((r) => r.domain === "Medication safety")?.ask).toMatch(/anticoagulants/i);
    expect(familyPattern(cp.t)?.name).toBe("Chest pain");
  });
  it("certificate request gets the certificates workbook with 7 steps", () => {
    const w = adminWorkbook("I need a medical certificate for work");
    expect(w.group).toBe("Certificates and documentation");
    expect(w.steps).toHaveLength(7);
  });
});

describe("Two-tier GP domains", () => {
  it("splits 18 domains into 8 essential and 10 preferable", async () => {
    const { tieredDomainRows } = await import("./gpAtlas");
    const t = tieredDomainRows(1);
    expect(t.essential).toHaveLength(8);
    expect(t.preferable).toHaveLength(10);
    expect(t.essential.map((r) => r.domain)).toContain("Safety-netting");
    expect(t.preferable.map((r) => r.domain)).toContain("Safeguarding");
  });
});

describe("system questions match whole clinical terms", () => {
  const gastrointestinal = keyQuestions("I have diarrhoea");
  const genitourinary = keyQuestions("I have penile discharge");

  it("routes digestive symptoms to gastrointestinal questions", () => {
    for (const title of ["I have indigestion", "I have gastrointestinal symptoms", "I have excessive wind", "I have flatulence", "I have bloating", "I have reflux", "I have heartburn"]) {
      expect(keyQuestions(title)).toEqual(gastrointestinal);
      expect(keyQuestions(title)).not.toEqual(genitourinary);
    }
    expect(keyQuestions("I have heartburn", "", "Digestive System")).toEqual(gastrointestinal);
  });
  it("does not read sti, urin or bp inside longer words", () => {
    expect(keyQuestions("I have indigestion")).not.toEqual(genitourinary);
    expect(keyQuestions("I have symptoms during exercise")).not.toEqual(genitourinary);
    expect(keyQuestions("I have a biceps problem")).not.toEqual(keyQuestions("I have high blood pressure"));
  });
  it("still recognises complete STI, STD and urinary terms", () => {
    expect(keyQuestions("I need an STI test")).toEqual(genitourinary);
    expect(keyQuestions("I have had STIs before")).toEqual(genitourinary);
    expect(keyQuestions("I need STD screening")).toEqual(genitourinary);
    expect(keyQuestions("I have urinary frequency")).toEqual(genitourinary);
    expect(keyQuestions("I have an STI", "", "Urogenital / STIs")).toEqual(genitourinary);
  });
});
