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
  it("places functional medicine in its own guide, not diet, examination, radiology or the general atlas", () => {
    const key = "10_Functional_Medicine_and_Nutrition";
    expect(groupsForGuide("functional-integrative-medicine")).toContain(key);
    for (const slug of ["lifestyle-diet-exercise", "clinical-picture-atlas", "radiology-album", "pathology-test-selection"])
      expect(groupsForGuide(slug)).not.toContain(key);
    expect(groupsByHome("exam")).not.toContain(key);
  });
});
