import { describe, expect, it } from "vitest";
import { drawMixedPaper, MIXED } from "@/lib/examPractice";
import type { Item } from "@/lib/examStudio";

const mk = (f: string, n: number, extra: (i: number) => Record<string, unknown> = () => ({})): Item[] =>
  Array.from({ length: n }, (_, i) => ({ sid: `${f}-${i}`, level: ["Moderate", "Difficult", "Very difficult"][i % 3]!, topic: `${f} topic ${i}`, ...extra(i) }));
const banks = {
  mcq: mk("mcq", 40), kfp: mk("kfp", 20),
  emq: mk("emq", 10, (i) => ({ options: ["a", "b", "c", "d", "e", "f", "g", "h"], vignettes: Array.from({ length: 5 + (i % 6) }, (_, k) => ({ stem: `s${k}`, answer_index: k % 8 })) })),
  cce: mk("cce", 5), osce: mk("osce", 5), stamps: mk("stamps", 5),
};

describe("short mixed mock", () => {
  for (const seed of [1, 7, 42, 999]) it(`has the owner's section counts (seed ${seed})`, () => {
    const p = drawMixedPaper(banks as never, seed);
    const n = (f: string) => p.filter((x) => x._fmt === f).length;
    expect(n("mcq")).toBe(MIXED.mcq);
    expect(n("kfp")).toBe(MIXED.kfp);
    expect(n("emq")).toBe(7);
    expect(n("cce") + n("osce") + n("stamps")).toBe(2);
    const clin = p.filter((x) => ["cce", "osce", "stamps"].includes(x._fmt));
    expect(new Set(clin.map((x) => x._fmt)).size).toBe(2);
    const emq = p.filter((x) => x._fmt === "emq");
    expect(new Set(emq.map((x) => x.sid.split("#")[0])).size).toBeLessThanOrEqual(2);
    for (const e of emq) {
      const set = banks.emq.find((s) => s.sid === e.sid.split("#")[0])!;
      const k = Number(e.sid.split("#")[1]);
      expect((e["vignettes"] as unknown[])[0]).toEqual((set["vignettes"] as unknown[])[k]);
    }
  });
});
