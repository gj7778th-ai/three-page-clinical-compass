import { describe, expect, it } from "vitest";
import { Namer, namePatients } from "./patientNames";

describe("patient names in exam questions", () => {
  it("names an anonymous patient and keeps the rest of the sentence", () => {
    const t = new Namer("MCQ-1").text("A 45-year-old man presents with chest pain.");
    expect(t).toMatch(/^[A-Z][a-z]+, a 45-year-old man presents with chest pain\.$/);
  });
  it("gives the same person the same name in the stem and the explanation", () => {
    const out = namePatients({ id: "X1", stem: "You see a 30-year-old woman.", explanation: "In a 30-year-old woman this is common." }, "X1");
    const name = out.stem.match(/see ([A-Z][a-z ]+),/)?.[1];
    expect(name).toBeTruthy();
    expect(out.explanation).toContain(`${name}, a 30-year-old woman`);
  });
  it("is stable for the same item ID", () => {
    const a = namePatients({ stem: "A 6-year-old boy has a rash." }, "K9");
    const b = namePatients({ stem: "A 6-year-old boy has a rash." }, "K9");
    expect(a).toEqual(b);
  });
  it("leaves patients who already have a name alone", () => {
    const s = "Mrs Jones, a 72-year-old woman, attends. She is a 72-year-old retired teacher.";
    expect(new Namer("Z").text(s)).toBe(s);
  });
  it("never changes IDs, answer keys or the number of options", () => {
    const item = { id: "A 1-year-old", sid: "S", correct_index: 2, options: ["Asthma", "Croup", "Bronchiolitis"], stem: "A 2-year-old girl is brought in." };
    const out = namePatients(item, "S");
    expect(out.id).toBe(item.id); expect(out.sid).toBe("S"); expect(out.correct_index).toBe(2); expect(out.options).toEqual(item.options);
    expect(out.stem).not.toBe(item.stem);
  });
  it("names each EMQ case separately", () => {
    const out = namePatients({ vignettes: [{ stem: "A 50-year-old man has pain." }, { stem: "A 50-year-old man has a cough." }] }, "E");
    expect(out.vignettes[0]?.stem).toMatch(/^[A-Z][a-z ]+, a 50-year-old man/);
    expect(out.vignettes[1]?.stem).toMatch(/^[A-Z][a-z ]+, a 50-year-old man/);
  });
  it("names a bare 'A woman presents'", () => {
    expect(new Namer("B").text("A woman presents with fatigue.")).toMatch(/^[A-Z][a-z ]+ presents with fatigue\.$/);
  });
});
describe("patient names: other phrasings", () => {
  it("names a case line that starts with the age", () => {
    expect(new Namer("C").text("46-year-old man attending for driver's medical.")).toMatch(/^[A-Z][a-z ]+, a 46-year-old man attending/);
  });
  it("keeps a describing word after the article", () => {
    expect(new Namer("D").text("You see an obese 52-year-old woman.")).toMatch(/^You see [A-Z][a-z ]+, an obese 52-year-old woman\.$/);
  });
});
