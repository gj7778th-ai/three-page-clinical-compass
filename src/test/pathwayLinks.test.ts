import { describe, expect, it } from "vitest";
import fs from "node:fs";
import links from "@/data/refs/pathway-links.json";
import { PATHWAYS } from "@/lib/pathways";
import { pathwaysForEmergency, pathwaysForPresentation, linksForPathway } from "@/lib/pathwayLinks";
import { autoPicturesFor, isPosterTitle, PLATE_LINKS } from "@/lib/presentationPictures";

const L = links as Record<string, { p: number[]; e: string[] }>;
const emg = JSON.parse(fs.readFileSync("public/emergency/index.json", "utf8")) as { id: string; title: string; written: boolean }[];

describe("clinical pathway links", () => {
  it("every link points at a pathway, presentation sheet and emergency sheet that exist", () => {
    const slugs = new Set(PATHWAYS.map((p) => p.slug));
    for (const [slug, e] of Object.entries(L)) {
      expect(slugs.has(slug), slug).toBe(true);
      for (const n of e.p) expect(fs.existsSync(`src/data/pres/${String(n).padStart(4, "0")}.json`), `${slug} P${n}`).toBe(true);
      for (const id of e.e) expect(emg.some((x) => x.id === id && x.written), `${slug} ${id}`).toBe(true);
    }
  });
  it("links chest pain both ways", () => {
    expect(pathwaysForPresentation(26).map((p) => p.slug)).toContain("acute-chest-pain-stratification");
    expect(pathwaysForEmergency("EMG-013").map((p) => p.slug)).toContain("acute-chest-pain-stratification");
    expect(linksForPathway("acute-chest-pain-stratification").p).toContain(26);
  });
  it("does not cross topics: heat stroke is not a stroke pathway, child asthma is not the adult asthma pathway", () => {
    const stroke = linksForPathway("acute-ischaemic-stroke-emergency-window").e.map((id) => emg.find((x) => x.id === id)?.title ?? "");
    expect(stroke.some((t) => /heat/i.test(t))).toBe(false);
    const adult = linksForPathway("acute-adult-asthma-exacerbation-triage").e.map((id) => emg.find((x) => x.id === id)?.title ?? "");
    expect(adult.some((t) => /child/i.test(t))).toBe(false);
  });
  it("a sheet with no matching pathway shows none", () => {
    expect(pathwaysForPresentation(-1)).toEqual([]);
    expect(pathwaysForEmergency("EMG-000")).toEqual([]);
  });
});

describe("no posters on presentation sheets", () => {
  it("automatic sheet pictures never include a poster, guide or infographic plate", () => {
    for (const id of Object.keys(PLATE_LINKS)) for (const sec of ["examination", "investigations"] as const)
      for (const pic of autoPicturesFor(id, new Set(), sec)) expect(isPosterTitle(pic.caption), `P${id} ${pic.caption}`).toBe(false);
  });
});
