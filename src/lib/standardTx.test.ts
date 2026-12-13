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

describe("clinical safety audit batch 001", () => {
  it("pronator syndrome gets specific advice", () => { const t = findStandardTx("Pronator Syndrome (Compression in forearm, involves palmar cutaneous branch)"); expect(t?.tx).toMatch(/Activity modification/); expect(t?.refer).toMatch(/Hand surgeon/); });
  it("does not invent treatment for unknown syndromes", () => expect(findStandardTx("Rare xyz syndrome")).toBeUndefined());
  it("does not infer infection from an itis suffix", () => expect(findStandardTx("Unspecified sterile inflammationitis")).toBeUndefined());
  it("CTS gets specific treatment and no generic drug menu", async () => { const { findAllDrugs } = await import("./standardTx"); expect(findStandardTx("Carpal tunnel syndrome")?.tx).toMatch(/night wrist splint/); expect(findAllDrugs("Carpal tunnel syndrome")).toBeUndefined(); });
});

describe("clinical safety audit batch 002", () => {
  it("type 1 diabetes is not treated as type 2", async () => { const { findAllDrugs } = await import("./standardTx"); expect(findStandardTx("Type 1 diabetes mellitus")?.tx).toMatch(/Insulin is essential/); expect(findAllDrugs("Type 1 diabetes mellitus")).toBeUndefined(); });
  it("DKA takes priority over type 2 diabetes", () => expect(findStandardTx("Type 2 diabetes with DKA")?.refer).toMatch(/Urgent ambulance/));
  it("gestational diabetes is pregnancy-specific", () => expect(findStandardTx("Gestational diabetes")?.tx).toMatch(/Pregnancy-specific/));
  it("ovarian torsion is gynaecological, not scrotal", () => expect(findStandardTx("Ovarian torsion")?.proc).toMatch(/gynaecological/));
  it("bronchiolitis does not get routine bronchodilators", () => expect(findStandardTx("Bronchiolitis")?.tx).toMatch(/no routine salbutamol/));
  it("anaphylaxis with urticaria gets immediate adrenaline", () => expect(findStandardTx("Anaphylaxis with urticaria")?.tx).toMatch(/Immediate adrenaline IM/));
});

describe("clinical safety audit batch 004", () => {
  it("distinguishes AKI from CKD", () => {
    expect(findStandardTx("Acute kidney injury")?.tx).toContain("Do not initiate CKD medicines");
    expect(findStandardTx("AKI")?.refer).toContain("Same-day assessment");
    expect(findStandardTx("Chronic kidney disease")?.tx).toContain("Confirm chronicity");
  });
  it("tension pneumothorax requires immediate decompression", () => {
    expect(findStandardTx("Tension pneumothorax")?.tx).toContain("do not wait for imaging");
    expect(findStandardTx("Pneumothorax")?.refer).toContain("Call 000");
  });
  it("cholangitis is an emergency rather than elective gallstone management", () => {
    expect(findStandardTx("Acute cholangitis with gallstones")?.refer).toContain("Immediate ED");
    expect(findStandardTx("Acute cholangitis")?.proc).toContain("ERCP");
  });
  it("acute pancreatitis permits early feeding as tolerated", () => {
    expect(findStandardTx("Acute pancreatitis")?.tx).toContain("early oral feeding as tolerated");
    expect(findStandardTx("Chronic pancreatitis")?.tx).not.toContain("24–48 hours");
  });
  it("distinguishes adrenal crisis and secondary adrenal insufficiency", () => {
    expect(findStandardTx("Adrenal crisis")?.refer).toContain("Call 000");
    expect(findStandardTx("Secondary adrenal insufficiency")?.tx).toContain("not routine in secondary");
  });
  it("long COVID pacing avoids fixed progression with PESE", () => {
    const items = specialActionsFor("Long COVID").find(s => s.key === "Activity pacing")?.items.join(" ");
    expect(items).toContain("avoid fixed graded exercise");
    expect(items).not.toContain("10% per week");
  });
});
