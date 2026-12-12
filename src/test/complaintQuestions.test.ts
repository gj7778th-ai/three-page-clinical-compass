import { describe, it, expect } from "vitest";
import { openingQuestions, chronologyQuestion } from "@/lib/complaintQuestions";
import { isRequestPresentation } from "@/lib/nonClinical";

describe("tailored history openings", () => {
  it("uses SOCRATES only for pain", () => {
    expect(openingQuestions("I have chest pain").name).toMatch(/SOCRATES/);
    expect(openingQuestions("I have a rash").name).not.toMatch(/SOCRATES/);
    expect(openingQuestions("I feel dizzy").name).toBe("TiTrATE");
  });
  it("acute asks when it started, chronic asks how long", () => {
    expect(chronologyQuestion("I have chest pain")).toBe("When did it start?");
    expect(chronologyQuestion("I have chronic back pain")).toBe("How long have you had it?");
  });
  it("request presentations never get SOCRATES", () => {
    expect(isRequestPresentation(0, "I need a Centrelink form completed")).toBe(true);
    expect(isRequestPresentation(0, "I want a blood test")).toBe(true);
    expect(isRequestPresentation(0, "I have chest pain")).toBe(false);
    expect(openingQuestions("I want a blood test", true).name).not.toMatch(/SOCRATES/);
  });
});

import { keyQuestions } from "@/lib/gpAtlas";
describe("testicular topics use genitourinary questions, not skin", () => {
  it("testicular lump", () => {
    expect(keyQuestions("I have testicular pain, swelling or a lump.")).toEqual(keyQuestions("I have penile discharge"));
    expect(keyQuestions("I have testicular pain, swelling or a lump.")).not.toEqual(keyQuestions("I have a rash"));
  });
});
