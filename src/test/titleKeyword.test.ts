import { describe, expect, it } from "vitest";
import { titleKeyword } from "@/lib/highlight";

describe("titleKeyword", () => {
  it("picks the symptom in a presentation title", () => {
    expect(titleKeyword("I have a cough")[1]).toBe("cough");
    expect(titleKeyword("Doctor, I have pain in my foot.")[1]).toBe("pain in my foot");
    expect(titleKeyword("I have night sweats.")[1]).toBe("night sweats");
  });
  it("emphasises meaningful words when there is no symptom", () => {
    expect(titleKeyword("Centrelink medical certificate requests")).toEqual(["", "Centrelink medical certificate", " requests"]);
  });
});
