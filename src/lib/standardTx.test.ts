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
