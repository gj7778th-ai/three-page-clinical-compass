// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { additionsBySection, cleanSign, figureNeedsCaption, SIGN_PAGES, type SignAddition } from "@/lib/signAdditions";

const figure = (html: string) => { const f = document.createElement("figure"); f.innerHTML = html; return f; };
const row = (o: Partial<SignAddition>): SignAddition => ({ id: "1", page_slug: "clinical-signs-physical", section_id: "block-a", name: "Sign", appearance: "", meaning: "", hidden: false, created_at: "2026-12-29T00:00:00Z", ...o });

describe("signs chapters: captions and added signs", () => {
  it("offers Add caption only on a picture with no caption of its own and no saved owner caption", () => {
    expect(figureNeedsCaption(figure('<img src="/a.jpg">'))).toBe(true);
    expect(figureNeedsCaption(figure('<img src="/a.jpg"><figcaption>  </figcaption>'))).toBe(true);
    expect(figureNeedsCaption(figure('<img src="/a.jpg"><figcaption><strong>Clubbing</strong></figcaption>'))).toBe(false);
    expect(figureNeedsCaption(figure('<img src="/a.jpg"><span data-owner-caption="1">Owner caption</span>'))).toBe(false);
    expect(figureNeedsCaption(figure("<p>No picture</p>"))).toBe(false);
  });

  it("requires a sign name and trims the text", () => {
    expect(cleanSign({ name: "   ", appearance: "x", meaning: "y" })).toBeNull();
    expect(cleanSign({ name: "  Koilonychia \n (spoon nails) ", appearance: " Concave nail ", meaning: " Iron deficiency " })).toEqual({ name: "Koilonychia (spoon nails)", appearance: "Concave nail", meaning: "Iron deficiency" });
  });

  it("keeps added signs in their own section, oldest first, and hides hidden ones from readers", () => {
    const rows = [row({ id: "2", name: "Second", created_at: "2026-12-29T02:00:00Z" }), row({ id: "1", name: "First" }), row({ id: "3", name: "Hidden", hidden: true }), row({ id: "4", name: "Other", section_id: "block-b" })];
    expect(additionsBySection(rows, false).get("block-a")?.map((r) => r.name)).toEqual(["First", "Second"]);
    expect(additionsBySection(rows, true).get("block-a")?.map((r) => r.name)).toEqual(["First", "Hidden", "Second"]);
    expect(additionsBySection(rows, false).get("block-b")?.map((r) => r.name)).toEqual(["Other"]);
  });

  it("applies to the three signs chapters only", () => {
    expect([...SIGN_PAGES].sort()).toEqual(["clinical-signs-pathology", "clinical-signs-physical", "clinical-signs-radiology"]);
  });
});
