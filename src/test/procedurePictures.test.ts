import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { withProcedurePictures, procedurePictureSlugs } from "@/lib/procedurePictures.server";

const json = (f: string) => JSON.parse(readFileSync(f, "utf8"));
const reg = json("drafts/procedure-atlas-src/uploaded-pictures.json") as { pictures: Record<string, { file: string; sha256: string; caption: string }>; assign: Record<string, string[]>; held: { sourceTitle: string; sha256: string; reason: string }[] };
const built = json("src/data/refs/procedure-pictures.json") as Record<string, { url: string; caption: string }[]>;
const index = json("drafts/hidden-sheets/index.json") as { slug: string; aliasOf?: string }[];

describe("Part 4 uploaded procedure pictures", () => {
  it("attaches pictures only to existing procedures that are not consolidated duplicates", () => {
    const live = new Map(index.map((e) => [e.slug, e]));
    expect(procedurePictureSlugs().sort()).toEqual(Object.keys(reg.assign).sort());
    for (const slug of procedurePictureSlugs()) { expect(live.has(slug), slug).toBe(true); expect(live.get(slug)?.aliasOf, slug).toBeUndefined(); expect(existsSync(`drafts/hidden-sheets/${slug}.json`), slug).toBe(true); }
  });
  it("uses every listed picture, each with a stored file and a caption", () => {
    const used = new Set(Object.values(reg.assign).flat());
    expect([...used].sort()).toEqual(Object.keys(reg.pictures).sort());
    for (const [key, pic] of Object.entries(reg.pictures)) { expect(existsSync(`src/assets/procedure-atlas/${pic.file}.asset.json`), key).toBe(true); expect(pic.caption.length, key).toBeGreaterThan(20); }
    for (const [slug, keys] of Object.entries(reg.assign)) expect(built[slug]?.map((p) => p.caption), slug).toEqual(keys.map((k) => reg.pictures[k]!.caption));
  });
  it("never shows a held-back picture, including the Mantoux chart with reversed risk thresholds", () => {
    const shown = new Set(Object.values(reg.pictures).map((p) => p.sha256));
    for (const h of reg.held) expect(shown.has(h.sha256), h.sourceTitle).toBe(false);
    expect(reg.held.some((h) => /Mantoux/.test(h.sourceTitle))).toBe(true);
    expect(Object.keys(reg.assign).some((s) => /mantoux/.test(s))).toBe(false);
  });
  it("adds pictures after the sheet's own without changing the stored sheet or repeating a picture", () => {
    const slug = "sheet-026-trilobed-flap", extra = built[slug]!;
    const stored = { slug, title: "Trilobed Flap", sections: [{ heading: "Technique", md: "x" }], checklist: [], plates: [{ url: "/own.png" }] };
    const copy = structuredClone(stored);
    const out = withProcedurePictures(slug, stored) as typeof stored;
    expect(stored).toEqual(copy);
    expect(out.plates.map((p) => p.url)).toEqual(["/own.png", ...extra.map((p) => p.url)]);
    expect(out.sections).toEqual(stored.sections);
    expect((withProcedurePictures(slug, out) as typeof stored).plates).toHaveLength(out.plates.length);
  });
  it("leaves other sheets and consolidated records alone", () => {
    const other = { slug: "x", plates: [] };
    expect(withProcedurePictures("no-such-procedure", other)).toBe(other);
    const alias = { slug: "sheet-026-trilobed-flap", aliasOf: "y", plates: [] };
    expect(withProcedurePictures("sheet-026-trilobed-flap", alias)).toBe(alias);
    expect(withProcedurePictures("sheet-026-trilobed-flap", null)).toBeNull();
  });
});
