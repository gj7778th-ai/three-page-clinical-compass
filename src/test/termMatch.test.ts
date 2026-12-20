import { describe, expect, it } from "vitest";
import { longestTerm, sameTerm, searchMatch, termIn, wordStart } from "@/lib/termMatch";
import { findSignImages } from "@/lib/signs";
import { familyPattern, keyQuestions } from "@/lib/gpAtlas";
import { evidenceFor } from "@/lib/evidence";
import { HL, classify } from "@/lib/highlight";

const coloured = (text: string) => { HL.lastIndex = 0; const out: [string, string][] = []; let m: RegExpExecArray | null; while ((m = HL.exec(text))) out.push([m[0], classify(m)]); return out; };

describe("whole-term matching", () => {
  it("never matches a term inside a longer word", () => {
    expect(termIn("Binocular diplopia assessment", "bin")).toBe(false);
    expect(termIn("BIN", "bin")).toBe(true);
    expect(termIn("Hypertension review", "tension")).toBe(false);
    expect(termIn("Acute bronchitis", "itis")).toBe(false);
    expect(termIn("tension-type headache", "Tension type headache")).toBe(true);
    expect(termIn("BINOCULAR DIPLOPIA", "binocular diplopia")).toBe(true);
  });
  it("prefers the complete diagnosis over its anatomical word", () => {
    expect(longestTerm("Suspected carpal tunnel syndrome", ["carpal", "carpal tunnel", "carpal tunnel syndrome"])).toBe("carpal tunnel syndrome");
    expect(longestTerm("Carpal bone fracture", ["carpal tunnel syndrome", "optic neuritis"])).toBeUndefined();
    expect(sameTerm("Guillain–Barré syndrome", "guillain-barré  syndrome")).toBe(true);
  });
  it("search needs a whole word for short queries and a word start for longer ones", () => {
    expect(searchMatch("Binocular vision assessment", "bin")).toBe(false);
    expect(searchMatch("Binocular vision assessment", "binoc")).toBe(true);
    expect(searchMatch("Binocular vision assessment", "BINOCULAR Vision")).toBe(true);
    expect(searchMatch("Acute bronchitis", "itis")).toBe(false);
    expect(searchMatch("Hypertension", "tension")).toBe(false);
    expect(searchMatch("Tension-type headache", "tension type")).toBe(true);
  });
  it("gives stems a word-start boundary", () => {
    expect(wordStart(/rash|eczema/i).test("I was in a car crash")).toBe(false);
    expect(wordStart(/rash|eczema/i).test("I have rashes")).toBe(true);
  });
  it("does not attach another condition's picture, pattern box, questions or evidence grade", () => {
    expect(findSignImages("Splenomegaly suggests malaria")).toBeUndefined();
    expect(findSignImages("Malar rash suggests lupus")?.sign).toMatch(/Malar/);
    expect(findSignImages("Telangiectasia suggests Osler-Weber-Rendu disease")).toBeUndefined();
    expect(findSignImages("Splinter haemorrhages under the nails")?.sign).toMatch(/Splinter/);
    expect(familyPattern("Doctor, I was in a car crash.")).toBeUndefined();
    expect(familyPattern("Doctor, I have a rash.")?.name).toBeTruthy();
    expect(keyQuestions("I was exposed to an environmental hazard")).toEqual([]);
    expect(evidenceFor("Acute cholecystitis: surgical referral")).toBe("");
    expect(evidenceFor("Rib fracture with broken ribs")).toBe("");
    expect(evidenceFor("Opioid-induced respiratory depression")).toBe("");
    expect(evidenceFor("Irritable bowel syndrome (IBS)")).toMatch(/FODMAP/);
  });
  it("colours the complete clinical name, not a fragment", () => {
    for (const name of ["Guillain–Barré syndrome", "polycystic ovary syndrome", "carpal tunnel syndrome", "Horner syndrome", "bilateral optic neuritis", "tension-type headache"]) {
      expect(coloured(`Consider ${name} here.`).find(([, c]) => c === "hl-condition")?.[0]).toBe(name);
    }
    expect(coloured("Review weekly for a number of periodic checks.").filter(([, c]) => c === "hl-symptom")).toEqual([]);
  });
});
