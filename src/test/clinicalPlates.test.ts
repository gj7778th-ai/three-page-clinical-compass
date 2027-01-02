import { describe, expect, it } from "vitest";
import { groupsForGuide, platesForGroups, groupsByHome, signGroupsForExam, CLINICAL_PLATE_GROUPS, type ClinicalPlate } from "@/lib/clinicalPlateGroups";
const plate = (title: string, group: string): ClinicalPlate => ({ title, group, sha256: title, url: "/picture", width: 100, height: 100 });
describe("uploaded clinical plate allocation", () => {
  it("keeps procedure diagrams outside browsable chapter groups", () => {
    expect(CLINICAL_PLATE_GROUPS.some((g) => g.key.startsWith("03_"))).toBe(false);
    expect(platesForGroups([plate("Suture", "03_Procedures_Surgery_and_Anaesthesia")], groupsForGuide("clinical-picture-atlas"))).toEqual([]);
  });
  it("puts radiology plates in the radiology chapter only", () => {
    const radiology = plate("Chest X-ray", "01_Radiology_and_Ultrasound");
    expect(platesForGroups([radiology, plate("Skin", "02_Dermatology_and_Dermoscopy")], groupsForGuide("radiology-album"))).toEqual([radiology]);
  });
  it("keeps radiology, skin, genetics and signs plates out of the picture atlas", () => {
    const atlas = groupsForGuide("clinical-picture-atlas");
    for (const k of ["01_Radiology_and_Ultrasound", "02_Dermatology_and_Dermoscopy", "06_Genetics", "08_Clinical_Examination_and_Signs"]) expect(atlas).not.toContain(k);
    expect(groupsByHome("exam")).toContain("08_Clinical_Examination_and_Signs");
    expect(signGroupsForExam("cns")).toContain("04_Neurology_and_Neuroanatomy");
  });
  it("selects cannabis plates by title without attaching unrelated functional medicine pictures", () => {
    const cannabis = plate("Endocannabinoid system", "10_Functional_Medicine_and_Nutrition");
    expect(platesForGroups([cannabis, plate("Root sleep", "10_Functional_Medicine_and_Nutrition")], groupsForGuide("cannabis-medicine"))).toEqual([cannabis]);
  });
  it("gives history taking its own group and keeps cannabis plates with the cannabis guides only", () => {
    const history = plate("History guide", "14_History_Taking"), shared: ClinicalPlate = { ...plate("Cardiovascular history and examination", "08_Clinical_Examination_and_Signs"), also: ["14_History_Taking"] };
    expect(platesForGroups([history, shared, plate("Hip", "08_Clinical_Examination_and_Signs")], signGroupsForExam("history"))).toEqual([history, shared]);
    const cannabis = plate("Plant types", "16_Medicinal_Cannabis");
    expect(platesForGroups([cannabis], groupsForGuide("cannabis-medicine"))).toEqual([cannabis]);
    expect(platesForGroups([cannabis], groupsForGuide("functional-integrative-medicine"))).toEqual([]);
    expect(groupsForGuide("emergency-airway")).toEqual(["15_Airway_Anaesthesia_and_Ventilation"]);
  });
  it("packaged plates carry only known groups, with no screenshots or untitled plates", async () => {
    const { readFileSync } = await import("node:fs");
    const all = JSON.parse(readFileSync("public/data/uploaded-clinical-plates.json", "utf8")) as ClinicalPlate[];
    const keys = CLINICAL_PLATE_GROUPS.map((g) => g.key as string);
    expect(all.filter((p) => !keys.includes(p.group) || (p.also ?? []).some((g) => !keys.includes(g)))).toEqual([]);
    expect(all.filter((p) => /CaseLens|Exam Studio|^[0-9a-f]{8}-[0-9a-f]{4}-/.test(p.title))).toEqual([]);
    expect(all.filter((p) => /history.taking/i.test(p.title)).every((p) => p.group === "14_History_Taking")).toBe(true);
    expect(all.filter((p) => p.group.startsWith("13_") && /\b(CT|MRI|HRCT|X-?ray|ECG|Imaging|Cannabis|Airway|Anaesthesia|Ventilation|CPAP)\b/i.test(p.title))).toEqual([]);
  });
  it("places functional medicine in its own guide, not diet, examination, radiology or the general atlas", () => {
    const key = "10_Functional_Medicine_and_Nutrition";
    expect(groupsForGuide("functional-integrative-medicine")).toContain(key);
    for (const slug of ["lifestyle-diet-exercise", "clinical-picture-atlas", "radiology-album", "pathology-test-selection"])
      expect(groupsForGuide(slug)).not.toContain(key);
    expect(groupsByHome("exam")).not.toContain(key);
  });
});

// Owner 31 Dec 2026: original radiology signs posters stay beside their replacements; imaging signs posters are cross-listed.
describe("radiology and ultrasound plates keep the owner's originals", () => {
  const RAD = "01_Radiology_and_Ultrasound";
  const load = async () => { const { readFileSync } = await import("node:fs"); return JSON.parse(readFileSync("public/data/uploaded-clinical-plates.json", "utf8")) as ClinicalPlate[]; };
  it("lists the five restored original posters with hosted pictures", async () => {
    const all = await load();
    for (const id of ["5100a9f1921ddc84", "eddee404f218497c", "6c7aab2d4077664a", "102cceb7f8e9cf68", "e9ea4016cf8569d0"]) {
      const hit = all.filter((p) => p.sha256.startsWith(id));
      expect(hit.length, id).toBe(1);
      expect(hit[0]?.group).toBe(RAD);
      expect(hit[0]?.url).toMatch(new RegExp(`^/__l5e/assets-v1/[0-9a-f-]{36}/${id}\\.jpg$`));
    }
  });
  it("cross-lists the six imaging signs posters without moving them out of physical signs", async () => {
    const all = await load();
    const ids = ["e83b8b22803ddb6d", "7691f6d60529e1bd", "671b5a79b64362f6", "6abbc2075d8baa9c", "82c390489276f318", "15f35b6c1bd23cb6"];
    for (const id of ids) {
      const p = all.find((x) => x.sha256.startsWith(id));
      expect(p?.group, id).toBe("08_Clinical_Examination_and_Signs");
      expect(p?.also, id).toEqual([RAD]);
    }
    // Non-imaging posters formerly filed under radiology are not pulled back in.
    expect(all.filter((p) => p.group.startsWith("08_") && (p.also ?? []).includes(RAD)).length).toBe(ids.length);
    expect(platesForGroups(all, groupsForGuide("clinical-signs-compendium")).filter((p) => ids.some((id) => p.sha256.startsWith(id))).length).toBe(ids.length);
  });
  it("retains every radiology plate present before the restoration, including the six replacement posters", async () => {
    const all = await load(), shown = platesForGroups(all, [RAD]);
    expect(shown.length).toBe(308);
    expect(all.filter((p) => p.group === RAD).length).toBe(302);
    expect(shown.filter((p) => /^Radiology Signs – Poster [1-6]:/.test(p.title)).length).toBe(6);
    for (const id of ["0ad15a52", "53b076ad", "0c1a918c", "ebc40d47", "95bf83e0", "f44c1fff", "048baa8e", "73ce8cfd", "8e621857", "3dd6f62c", "f900283a"]) expect(shown.some((p) => p.sha256.startsWith(id)), id).toBe(true);
    expect(new Set(all.map((p) => p.sha256)).size).toBe(all.length);
    expect(platesForGroups(all, groupsForGuide("radiology-album")).length).toBe(308);
    expect(shown.filter((p) => p.title.startsWith("Adenoids and Epiglottitis X-ray Guide")).map((p) => p.sha256.slice(0, 8))).toEqual(["6aab3bab", "1a1a9f62"]);
    expect(platesForGroups(all, groupsForGuide("diagnostic-imaging")).length).toBe(308);
  });
  it("lists the owner's radiology sign pictures after the earlier plates, including the six owner-approved previous holds with their review notes", async () => {
    const { readFile, access } = await import("node:fs/promises");
    const reg = JSON.parse(await readFile("scripts/radiology-sign-pictures.json", "utf8")) as { pictures: { sha256: string; title: string; note: string; kind: string; assetId: string }[]; held: { assetId: string }[]; previouslyHeld: { assetId: string; reason: string }[] };
    const all = await load(), rad = all.filter((p) => p.group === RAD);
    expect(reg.pictures.length).toBe(227);
    expect(reg.held).toEqual([]);
    expect(reg.previouslyHeld.map((h) => h.assetId)).toEqual(["GPA-IMG-0609", "GPA-IMG-0610", "GPA-IMG-0712", "GPA-IMG-0714", "GPA-IMG-0715", "GPA-IMG-0724"]);
    expect(rad.slice(75).map((p) => p.sha256)).toEqual(reg.pictures.map((p) => p.sha256));
    for (const r of reg.pictures) {
      const p = all.find((x) => x.sha256 === r.sha256);
      expect(p?.title, r.assetId).toBe(r.title);
      expect(p?.note, r.assetId).toBe(r.note);
      expect(p?.url, r.assetId).toMatch(new RegExp(`^/__l5e/assets-v1/[0-9a-f-]{36}/${r.sha256.slice(0, 16)}\\.jpg$`));
      await access(`src/assets/clinical-plates/${RAD}/${r.sha256.slice(0, 16)}.jpg.asset.json`);
      // A drawing is never presented as a patient scan.
      if (r.kind === "illustration") expect(r.note).toContain("Teaching illustration – not a patient scan"); else expect(r.note).toMatch(/^Source: owner-supplied /);
    }
    expect(reg.pictures.filter((r) => r.kind === "illustration").length).toBe(30);
    for (const h of reg.previouslyHeld) {
      const r = reg.pictures.find((x) => x.assetId === h.assetId);
      expect(r, h.assetId).toBeTruthy();
      expect(r?.note, h.assetId).toContain(h.reason);
    }
  });
});
