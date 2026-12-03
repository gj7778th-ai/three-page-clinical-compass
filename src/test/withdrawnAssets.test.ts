import { describe, it, expect } from "vitest";
import { withdrawnPaths } from "../../scripts/withdrawn-assets.mjs";

describe("withdrawn pages are left out of published files", () => {
  it("maps each withdrawable page to its file", () => {
    expect(withdrawnPaths("presentation", "12")).toEqual(["data/pres/12.json", "data/cardio/12.json"]);
    expect(withdrawnPaths("pathway", "chest-pain")).toEqual(["pathways/chest-pain.html"]);
    expect(withdrawnPaths("exam", "cvs")).toEqual(["exam-modules/cvs.html"]);
    expect(withdrawnPaths("guide", "ecg-af")).toEqual(["ecg/af.json"]);
    expect(withdrawnPaths("guide", "telehealth")).toEqual(["chat-guides/telehealth.html"]);
  });
  it("never touches files outside the page folders", () => {
    expect(withdrawnPaths("guide", "../index")).toEqual([]);
    expect(withdrawnPaths("pathway", "a/b")).toEqual([]);
  });
});
