import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { isPatientVoice, patientWords, otherWordings } from "@/lib/sheetHeader";
import { sameQuestion, dropRepeats } from "@/lib/questionOverlap";
import { deriveRedesign } from "@/lib/masterTemplate";

/** Owner rules of 2 Jan 2027: "Doctor," only on patient-worded titles; mnemonic first and no repeated history questions; false picture links removed. */
describe("owner rules, 2 Jan 2027", () => {
  it("keeps 'Doctor,' only where the title is a patient's own words", () => {
    expect(patientWords("I have chest pain.")).toBe("Doctor, I have chest pain.");
    expect(patientWords("She’s coughing non-stop")).toMatch(/^Doctor, she/);
    for (const t of ["A GP discovers that a colleague may have made a serious clinical error.", "Telehealth: Chest pain triage via video", "MBS 80/20 rule for provider volume", "Parents disagree about vaccination.", "Halitosis"]) {
      expect(isPatientVoice(t), t).toBe(false);
      expect(patientWords(t), t).toBe("");
      expect(otherWordings(t), t).toEqual([]);
    }
    expect(isPatientVoice("Doctor, can you prescribe antibiotics during this phone consultation (telehealth and antibiotics)?")).toBe(true);
  });
  it("treats reworded questions as the same ask and keeps the first", () => {
    expect(sameQuestion("Does the pain travel to your arm, jaw or back?", "Does the pain travel anywhere, such as the arm, jaw or back?")).toBe(true);
    expect(sameQuestion("Have you had a fever?", "Do you smoke?")).toBe(false);
    expect(dropRepeats(["Any fever or night sweats?", "Do you smoke?", "Have you had fever or night sweats?"], (x) => x)).toEqual(["Any fever or night sweats?", "Do you smoke?"]);
  });
  it("puts the mnemonic first and moves a repeated question's reason under it", () => {
    const r = deriveRedesign({ number: 99999, presentation: "I have pain in my knee.", history: { mnemonic: "SOCRATES", items: [{ letter: "R", label: "Radiation", question: "Does the pain travel anywhere, such as down the leg?" }] }, template: { historyQuestions: [{ area: "Radiation", q: "Does the pain travel down the leg?", why: "Suggests referred pain from the hip or spine." } as { area: string; q: string }, { area: "Locking", q: "Does the knee lock or give way?" }] } });
    expect(r.history.map((g) => g.group)).toEqual(["SOCRATES questions", "Other questions"]);
    expect(r.history[0]?.items[0]?.yes).toEqual(["Suggests referred pain from the hip or spine."]);
    expect(r.history[1]?.items).toEqual([{ idx: 1 }]);
  });
  it("has no 'Focused clarification' box left in the sheet layouts", () => {
    for (const f of ["src/components/MasterSheet.tsx", "src/components/MixedSheet.tsx", "src/components/HistoryFull.tsx"]) expect(readFileSync(f, "utf8"), f).not.toContain("Focused clarification");
  });
  it("older layouts no longer carry separate side-effect and contraindication columns", () => {
    const sheets = readFileSync("src/components/Sheets.tsx", "utf8"), mixed = readFileSync("src/components/MixedSheet.tsx", "utf8");
    for (const old of ["<th>Common Side Effects</th>", "<th>Contraindications / Cautions</th>", "<th>Key Interactions</th>", '["sideEffects", "Common side effects"]', '["interactions", "Interactions"]']) { expect(sheets).not.toContain(old); expect(mixed).not.toContain(old); }
  });
  it("removes the false 'fluid', 'balance' and 'laboratory' picture links and files the two pathology posters under Pathology", () => {
    const links = JSON.parse(readFileSync("src/data/refs/plate-links.json", "utf8")) as Record<string, { title: string; word: string }[]>;
    for (const n of ["537", "864", "1657", "3043", "3125"]) expect((links[n] ?? []).filter((x) => /Body Fluid/i.test(x.title)), n).toEqual([]);
    expect(Object.values(links).flat().filter((x) => /^(fluid|balance|laboratory|black|double|tissue|consultation)$/.test(x.word))).toEqual([]);
    const plates = JSON.parse(readFileSync("public/data/uploaded-clinical-plates.json", "utf8")) as { title: string; group: string }[];
    for (const t of ["Illustrated Signs Poster 9 ", "Illustrated Signs Poster 11 "]) expect(plates.find((p) => p.title.startsWith(t))?.group, t).toBe("07_Pathology_and_Laboratory_Medicine");
  });
});
