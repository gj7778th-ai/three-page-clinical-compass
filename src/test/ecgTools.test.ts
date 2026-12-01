import { describe, expect, it } from "vitest";
import { qtc, qtcBand, axisQuadrant, rateFromLargeSquares } from "@/lib/ecgTools";
describe("ECG tools", () => {
  it("QTc at 60/min equals QT", () => { expect(qtc(400, 60)).toEqual({ bazett: 400, fridericia: 400 }); });
  it("Bazett at 100/min", () => { expect(qtc(400, 100).bazett).toBe(516); });
  it("bands by sex and 500 ms", () => {
    expect(qtcBand(460, "female")).toBe("normal"); expect(qtcBand(460, "male")).toBe("prolonged"); expect(qtcBand(510, "female")).toBe("high-risk");
  });
  it("axis quadrants", () => {
    expect(axisQuadrant(true, true)).toBe("normal"); expect(axisQuadrant(true, false, false)).toBe("left");
    expect(axisQuadrant(true, false, true)).toBe("normal"); expect(axisQuadrant(false, true)).toBe("right"); expect(axisQuadrant(false, false)).toBe("extreme");
  });
  it("rate from squares", () => { expect(rateFromLargeSquares(4)).toBe(75); });
});
