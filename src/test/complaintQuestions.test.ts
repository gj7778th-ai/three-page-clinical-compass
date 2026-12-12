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

import { mergeDiscriminatingQuestions } from "@/lib/discriminatingQuestions";
import type { Presentation } from "@/lib/presentations";
describe("questions fit the topic", () => {
  it("sheet with its own discriminating questions gets no generic block", () => {
    const own = [1, 2, 3].map((k) => ({ question: `Own question ${k}?`, positive: "", cause: "" }));
    const p = { number: 485, presentation: "I have testicular pain, swelling or a lump.", discriminators: own } as unknown as Presentation;
    expect(mergeDiscriminatingQuestions(p).map((r) => r.question)).toEqual(own.map((o) => o.question));
  });
  it("sweating is not mental health, a tick is not pain, foreskin is not a rash", () => {
    expect(openingQuestions("I have excessive sweating affecting my daily activities.").archetype).not.toBe("mental");
    expect(openingQuestions("I have a tick attached to my skin after bushwalking.").archetype).not.toBe("pain");
    expect(openingQuestions("Doctor, my foreskin will not pull back.").archetype).not.toBe("rash");
  });
  it("dilemma chapter uses request questions", () => {
    expect(openingQuestions("A pharmaceutical company offers the GP a benefit", false, "Dilemmas in General Practice").archetype).toBe("request");
  });
});

import { archetypeFor as af2 } from "@/lib/complaintQuestions";
import { isRequestPresentation as irp } from "@/lib/nonClinical";
describe("flagged sheets fit their topic", () => {
  it("maps the ten former mismatches", () => {
    expect(af2("I develop headaches when I climb to high altitude.", false, "Expedition, High-Altitude & Environmental")).toBe("general");
    expect(af2("I have a wound caused by an animal bite.", false, "Skin")).toBe("general");
    expect(af2("I have a foot ulcer and diabetes.", false, "Skin")).toBe("chronicReview");
    expect(irp(900, "I need a treatment or referral plan for a confirmed skin cancer.")).toBe(false);
    expect(af2("Doctor, I have a rash on my penis.", false, "Men's Health")).toBe("sexual");
    expect(af2("I have vulval discomfort and itching.", false, "Women's Health")).toBe("sexual");
    expect(af2("Doctor, I am very itchy during pregnancy (obstetric cholestasis)", false, "Gynaecology & Obstetrics")).toBe("general");
  });
});
