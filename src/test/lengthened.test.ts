import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { applyLengthened, type ExamUnit } from "@/lib/examBank";

describe("longer scenarios overlay", () => {
  it("replaces only the stems named in the overlay and keeps answers and options", () => {
    const u = JSON.parse(readFileSync("public/exam/emq-bank.json", "utf8")) as ExamUnit;
    const long = JSON.parse(readFileSync("public/exam/lengthened.json", "utf8")) as Record<string, string>;
    const out = applyLengthened(u, "emq-bank", long);
    u.emq!.forEach((e, si) => e.vignettes.forEach((v, vi) => {
      const o = out.emq![si]!.vignettes[vi]!;
      expect(o.stem).toBe(long[`emq-bank|emq|${si}|${vi}`] ?? v.stem);
      expect(o.answer).toBe(v.answer);
    }));
    expect(out.emq!.map((e) => e.options)).toEqual(u.emq!.map((e) => e.options));
  });
});
