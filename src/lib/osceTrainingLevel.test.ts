import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { LICENSING_OSCE_IDS, osceTrainingLevel } from "./osceTrainingLevel";

describe("OSCE training allocation", () => {
  it("keeps exactly 150 unique licensing stations", () => {
    expect(LICENSING_OSCE_IDS).toHaveLength(150);
    expect(new Set(LICENSING_OSCE_IDS).size).toBe(150);
  });
  it("preserves original identifiers and defaults other stations to postgraduate", () => {
    for (const id of LICENSING_OSCE_IDS) {
      expect(osceTrainingLevel({ id })).toBe("licensing");
      expect(osceTrainingLevel({ sid: "ORIGINAL-" + id })).toBe("licensing");
    }
    expect(osceTrainingLevel({ id: "OSCE-B42-006" })).toBe("postgraduate");
  });
  it("references packaged stations", () => {
    const original = JSON.parse(readFileSync("public/studio-original/osce.json", "utf8")) as { id?: string; sid?: string }[];
    const generated = readdirSync("public/exam-studio").filter(f => /^osce-\d+\.json$/.test(f))
      .flatMap(f => JSON.parse(readFileSync("public/exam-studio/" + f, "utf8")).items as { id?: string; sid?: string }[]);
    const ids = new Set([...original, ...generated].map(row => String(row.id ?? row.sid ?? "").replace(/^ORIGINAL-/, "")));
    expect(LICENSING_OSCE_IDS.filter(id => !ids.has(id))).toEqual([]);
  });
});
