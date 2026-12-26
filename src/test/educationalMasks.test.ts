import { describe, expect, it, vi } from "vitest";
import { drawShape, type Shape } from "@/components/DrawCanvas";

function context() {
  return { save: vi.fn(), restore: vi.fn(), beginPath: vi.fn(), fillRect: vi.fn(), ellipse: vi.fn(), fill: vi.fn(), stroke: vi.fn(), strokeRect: vi.fn(), strokeStyle: "", fillStyle: "", globalAlpha: 0.3, globalCompositeOperation: "destination-out", lineWidth: 1, lineCap: "", lineJoin: "" };
}
describe("Permanent educational picture masks", () => {
  it("fills a rectangle in opaque black even when the selected drawing colour is red", () => {
    const g = context(); const s: Shape = { tool: "mask-box", color: "#ff0000", width: 4, pts: [[10, 20], [50, 80]] };
    drawShape(g as unknown as CanvasRenderingContext2D, s);
    expect(g.fillStyle).toBe("#000000"); expect(g.globalAlpha).toBe(1); expect(g.globalCompositeOperation).toBe("source-over");
    expect(g.fillRect).toHaveBeenCalledWith(10, 20, 40, 60); expect(g.strokeRect).not.toHaveBeenCalled();
  });
  it("fills a circle in opaque black with reversed drag coordinates", () => {
    const g = context(); drawShape(g as unknown as CanvasRenderingContext2D, { tool: "mask-circle", color: "#ffffff", width: 4, pts: [[50, 80], [10, 20]] });
    expect(g.fillStyle).toBe("#000000"); expect(g.ellipse).toHaveBeenCalledWith(30, 50, 20, 30, 0, 0, Math.PI * 2); expect(g.fill).toHaveBeenCalledOnce(); expect(g.stroke).not.toHaveBeenCalled();
  });
});
