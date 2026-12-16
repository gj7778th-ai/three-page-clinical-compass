// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { VolumeVIAtlas } from "./VolumeVIAtlas";
import original from "@/data/clinical-atlas/volume-vi.html?raw";

describe("Volume VI content preservation", () => {
  it("retains every visible word, all 48 signs, diagrams and index entries", () => {
    const parser = new DOMParser();
    const source = parser.parseFromString(original, "text/html");
    source.body.querySelectorAll("script").forEach((s) => s.remove());
    const app = parser.parseFromString(renderToStaticMarkup(<VolumeVIAtlas />), "text/html");
    const reader = app.querySelector(".volume-vi-reader > div");
    expect(reader?.textContent).toBe(source.body.textContent);
    expect(reader?.querySelectorAll("article.card")).toHaveLength(48);
    expect(reader?.querySelectorAll("article.card svg")).toHaveLength(48);
    expect(reader?.querySelectorAll("section.chapter")).toHaveLength(24);
    expect(reader?.querySelectorAll("#index li")).toHaveLength(48);
    expect(reader?.querySelectorAll("script, [onclick]")).toHaveLength(0);
    expect(reader?.querySelector("button")?.hasAttribute("disabled")).toBe(true);
  });
});
