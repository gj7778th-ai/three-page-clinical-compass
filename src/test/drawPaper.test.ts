import { describe, it, expect } from "vitest";
import { drawPaper } from "@/lib/examPractice";
import type { Item } from "@/lib/examStudio";

const bank: Item[] = ["Moderate", "Difficult", "Very difficult"].flatMap((level) =>
  Array.from({ length: 200 }, (_, i) => ({ sid: `${level}-${i}`, level, topic: `t${i % 7}` }) as Item));

describe("mock exam level mix", () => {
  it("draws 40% Moderate, 40% Difficult, 20% Very difficult", () => {
    const p = drawPaper(bank, 150, 42);
    const n = (l: string) => p.filter((i) => i.level === l).length;
    expect(p).toHaveLength(150);
    expect([n("Moderate"), n("Difficult"), n("Very difficult")]).toEqual([60, 60, 30]);
  });
});
