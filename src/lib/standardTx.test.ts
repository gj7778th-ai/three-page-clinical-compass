import { describe, it, expect } from "vitest";
import { findStandardTx, specialActionsFor } from "./standardTx";
describe("standard treatment", () => {
  it("gout → colchicine", () => expect(findStandardTx("Gout")?.tx).toMatch(/colchicine/));
  it("hoarseness → voice hygiene", () => expect(specialActionsFor("Hoarseness").map((s) => s.key)).toContain("Voice hygiene"));
  it("insomnia → sleep hygiene", () => expect(specialActionsFor("Insomnia").map((s) => s.key)).toContain("Sleep hygiene"));
  it("unknown cancer → urgent referral", () => expect(findStandardTx("Rare sarcoma")?.refer).toMatch(/Urgent/));
});
describe("all drug options", () => {
  it("migraine lists triptans and CGRP", async () => { const { findAllDrugs } = await import("./standardTx"); const t = findAllDrugs("Migraine")!; expect(t).toMatch(/rizatriptan/); expect(t).toMatch(/fremanezumab/); });
});
describe("exhaustive drug lists", () => {
  it("iron deficiency includes iron polymaltose and ferrous sulfate", async () => { const { findAllDrugs } = await import("./standardTx"); const t = findAllDrugs("Iron deficiency anaemia")!; expect(t).toMatch(/iron polymaltose/i); expect(t).toMatch(/ferrous sulfate/i); });
  it("glaucoma lists latanoprost and timolol", async () => { const { findAllDrugs } = await import("./standardTx"); const t = findAllDrugs("Glaucoma")!; expect(t).toMatch(/latanoprost/); expect(t).toMatch(/timolol/); });
  it("chlamydia lists doxycycline", async () => { const { findAllDrugs } = await import("./standardTx"); expect(findAllDrugs("Chlamydia")!).toMatch(/doxycycline/); });
});
describe("no false genetics referrals", () => {
  for (const c of ["Pronator teres syndrome", "Chronic fatigue syndrome", "Serotonin syndrome", "Subclavian steal syndrome", "Nephrotic syndrome"])
    it(`${c} gets no genetic counselling`, () => expect(`${findStandardTx(c)?.tx ?? ""} ${findStandardTx(c)?.refer ?? ""}`).not.toMatch(/genetic/i));
  it("pronator syndrome gets hand surgeon referral", () => expect(findStandardTx("Pronator syndrome")?.refer).toMatch(/surgeon/));
  it("Down syndrome as trisomy still gets genetics", () => expect(findStandardTx("Trisomy 21")?.refer).toMatch(/genetics/i));
  it("arthritis gets no empirical antibiotic", () => expect(findStandardTx("Rheumatoid arthritis")?.tx ?? "").not.toMatch(/antibiotic/i));
  it("special advice comes from the title only", () => expect(specialActionsFor("Ankle swelling").map((s) => s.key)).not.toContain("Pelvic floor"));
});

 describe("Spinal safety audit 2026-12-15", () => {
 it("prioritises cauda equina over sciatica", () => expect(findStandardTx("Sciatica with cauda equina syndrome")?.refer).toContain("Immediate ED"));
 it("separates malignant cord compression", () => expect(findStandardTx("Metastatic spinal cord compression")?.tx).toContain("dexamethasone"));
 it("avoids routine carpal tunnel procedures for radiculopathy", () => expect(findStandardTx("Lumbar radiculopathy")?.proc).toBeUndefined());
 it("suppresses generic drug menus for sciatica", async () => { const {findAllDrugs}=await import("./standardTx"); expect(findAllDrugs("Sciatica")).toBeUndefined(); });
 it("suppresses back care for spinal emergencies", () => expect(specialActionsFor("Back pain with cauda equina syndrome").some(s=>s.key==="Back care")).toBe(false));
 });

describe("Cardiovascular safety audit 2026-12-15", () => {
  it("ACS limits GTN and checks contraindications", () => expect(findStandardTx("Acute coronary syndrome")?.tx).toContain("up to 3 doses"));
  it("AF checks pre-excitation and valve disease", () => {expect(findStandardTx("Atrial fibrillation")?.tx).toContain("pre-excited AF"); expect(findStandardTx("Atrial fibrillation")?.tx).toContain("vitamin K antagonist");});
  it("PE requires urgent assessment", () => expect(findStandardTx("Pulmonary embolism")?.refer).toContain("Urgent same-day"));
  it("DVT includes food and pregnancy precautions", () => {expect(findStandardTx("DVT")?.tx).toContain("with food");expect(findStandardTx("DVT")?.tx).toContain("LMWH");});
  it("distinguishes stable AAA and dissection", () => {expect(findStandardTx("AAA")?.tx).toContain("Stable asymptomatic");expect(findStandardTx("Aortic dissection")?.refer).toContain("Call 000");});
});

describe("Obstetric and paediatric safety audit", () => {
  it("Anaphylaxis with urticaria", () => expect(JSON.stringify(findStandardTx("Anaphylaxis with urticaria"))).toContain("0.5 mg per dose"));
  it("Febrile seizure", () => expect(JSON.stringify(findStandardTx("Febrile seizure"))).toContain("5 minutes"));
  it("Bronchiolitis", () => expect(JSON.stringify(findStandardTx("Bronchiolitis"))).toContain("No routine salbutamol"));
  it("Ectopic pregnancy", () => expect(JSON.stringify(findStandardTx("Ectopic pregnancy"))).toContain("specialist protocol"));
  it("Miscarriage", () => expect(JSON.stringify(findStandardTx("Miscarriage"))).toContain("Confirm pregnancy location"));
  it("Pre-eclampsia", () => expect(JSON.stringify(findStandardTx("Pre-eclampsia"))).toContain("160 systolic"));
  it("Hyperemesis gravidarum", () => expect(JSON.stringify(findStandardTx("Hyperemesis gravidarum"))).toContain("before dextrose"));
  it("Vulvovaginal candidiasis", () => expect(JSON.stringify(findStandardTx("Vulvovaginal candidiasis"))).toContain("Pregnancy: topical"));
  it("Croup", () => expect(JSON.stringify(findStandardTx("Croup"))).toContain("max 12 mg"));
  it("Acute otitis media", () => expect(JSON.stringify(findStandardTx("Acute otitis media"))).toContain("middle-ear effusion"));
  it("Tonsillitis", () => expect(JSON.stringify(findStandardTx("Tonsillitis"))).toContain("rheumatic fever risk"));
});
