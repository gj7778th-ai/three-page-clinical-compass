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

import { readFileSync } from "node:fs";
import { stripWithdrawnAids } from "../../scripts/withdrawn-assets.mjs";

describe("withdrawn GP aids are stripped from the published app", () => {
  const src = readFileSync("src/lib/gpAids.ts", "utf8");
  const ebm = readFileSync("src/lib/ebmAids.ts", "utf8");
  it("removes the aid's content but keeps its slot and title", () => {
    const out = stripWithdrawnAids(src, ["has-bled"]);
    expect(out).toContain('slug: "has-bled", topic: "CHA2DS2-VA and HAS-BLED", title: "HAS-BLED bleeding risk on anticoagulation", what: "This aid has been withdrawn."');
    expect(out).not.toMatch(/slug: "has-bled",[^\n]*\n    what: /);
    expect(out.match(/^  (?:mk\()?\{ slug: /gm)?.length).toBe(src.match(/^  (?:mk\()?\{ slug: /gm)?.length);
    expect(out).toContain('slug: "wells-dvt"');
  });
  it("handles the last aid and EBM chapters", () => {
    expect(stripWithdrawnAids(src, ["murtagh-prompt"])).toMatch(/slug: "murtagh-prompt"[^\n]*withdrawn: true[^\n]*\n\];/);
    expect(stripWithdrawnAids(ebm, ["ebm-data"])).toContain('slug: "ebm-data", topic: "", title: "EBM 1 · Types of data and describing data"');
  });
  it("reference pages map to their static file", () =>
    expect(withdrawnPaths("reference", "pathology", { pathology: "pathology.html" })).toEqual(["refs/pathology.html"]));
});
