import { describe, it, expect } from "vitest";
import { mergeDiscriminatingQuestions } from "./discriminatingQuestions";
describe("mergeDiscriminatingQuestions", () => {
  it("accepts opening questions stored as plain strings", () => {
    const rows = mergeDiscriminatingQuestions({ number: 992, presentation: "custody", openingQuestions: ["What medicines do you take?"] } as never);
    expect(rows.some((r) => r.question === "What medicines do you take?")).toBe(true);
  });
});
describe("questions come from the sheet's own causes", () => {
  const base = { number: 90, presentation: "Doctor, I have excessive wind" };
  it("turns the sheet's question links into rows naming the cause", () => {
    const rows = mergeDiscriminatingQuestions({ ...base, template: { questionLinks: [{ q: "Persistent diarrhoea after untreated water?", answers: [{ answer: "Yes", pointsTo: "Giardiasis", why: "Exposure supports stool testing." }] }] } } as never);
    expect(rows).toEqual([{ question: "Persistent diarrhoea after untreated water?", cause: "Giardiasis", positive: "Yes. Exposure supports stool testing", followUp: "" }]);
  });
  it("adds a probe for a must-not-miss cause that has no question, and none when it is covered", () => {
    const ddxRows = [
      { tier: "mustNotMiss", condition: "Colorectal cancer", discriminator: "Rectal bleeding or weight loss." },
      { tier: "mustNotMiss", condition: "Coeliac disease", discriminator: "Iron deficiency." },
      { tier: "common", condition: "Diet-related fermentation", discriminator: "Follows specific foods." },
    ];
    const rows = mergeDiscriminatingQuestions({ ...base, discriminators: [{ question: "Tired or iron deficient?", positive: "Yes", cause: "Coeliac Disease" }], template: { ddxRows } } as never);
    expect(rows.map((r) => r.cause)).toEqual(["Coeliac Disease", "Colorectal cancer"]);
    expect(rows[1]?.question).toBe("Not to miss – ask about: Rectal bleeding or weight loss?");
  });
  it("uses generic system questions only when the sheet has none of its own", () => {
    const generic = mergeDiscriminatingQuestions(base as never);
    expect(generic.length).toBeGreaterThan(0);
    const own = mergeDiscriminatingQuestions({ ...base, discriminators: [{ question: "Belching all day?", positive: "Yes", cause: "Aerophagia" }] } as never);
    expect(own).toHaveLength(1);
  });
  it("lists a repeated question once", () => {
    const d = { question: "Belching all day?", positive: "Yes", cause: "Aerophagia" };
    expect(mergeDiscriminatingQuestions({ ...base, discriminators: [d, { ...d, question: "belching all day" }] } as never)).toHaveLength(1);
  });
});

describe("condition columns and coverage", () => {
  it("puts the condition, not the patient's words, in the condition column", () => {
    const rows=mergeDiscriminatingQuestions({number:90,presentation:"Abdominal pain",openingQuestions:[{patientSays:"It hurts after meals",ask:"Does food bring it on?",pointsTo:"Biliary colic"}]} as never);
    expect(rows[0]?.cause).toBe("Biliary colic");
    expect(rows[0]?.cause).not.toBe("It hurts after meals");
  });
  it("does not suppress a missing question because another condition shares one word", () => {
    const rows=mergeDiscriminatingQuestions({number:90,presentation:"Abdominal pain",discriminators:[{question:"First source question?",cause:"Pulmonary hypertension",positive:"Source cue"}],template:{ddxRows:[{tier:"mustNotMiss",condition:"Pulmonary embolism",discriminator:"Source embolism cue"}]}} as never);
    expect(rows.map(r=>r.cause)).toContain("Pulmonary embolism");
  });
});
