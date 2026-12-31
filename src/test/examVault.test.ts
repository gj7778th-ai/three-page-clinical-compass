import { describe, it, expect } from "vitest";
import { existsSync, mkdtempSync, mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { isPrivateExamAsset, privateExamFiles, stripPrivateExamFiles } from "../../scripts/exam-bank-assets.mjs";
import { withdrawnPaths } from "../../scripts/withdrawn-assets.mjs";
import { isEditorOnlyPath, isPublicExamPath, isVaultPath } from "@/lib/examVaultPaths";
import { drawMixedPaper, MIXED_PAPER } from "@/lib/examPractice";
import type { Format, Item } from "@/lib/examStudio";

describe("subscriber exam files are never served as public files", () => {
  it("keeps only counts and exhibits public", () => {
    for (const p of ["exam-studio/index.json", "exam-studio/college/index.json", "studio-original/index.json", "exam-studio/exhibits/index.json", "exam-studio/exhibits/CCE-00211.svg"]) {
      expect(isPrivateExamAsset(p)).toBe(false); expect(isPublicExamPath(p)).toBe(true); expect(isVaultPath(p)).toBe(false);
    }
    for (const p of ["exam-studio/mcq-001.json", "/exam-studio/college/mcq-001.json", "studio-original/mcq.json", "exam-studio/cbd/CBD-001.json", "exam-studio/cbd/index.json", "exam-studio/quality/summary.json", "exam-studio/ccfp-practice.json"])
      expect(isPrivateExamAsset(p)).toBe(true);
    expect(isPrivateExamAsset("exam-free/pool.json")).toBe(false);
    expect(isPrivateExamAsset("exam-modules/knee.html")).toBe(false);
  });
  it("the build rule and the app agree on every packaged exam file", () => {
    const files = privateExamFiles("exam-bank");
    expect(files.length).toBeGreaterThan(300);
    for (const f of files) { expect(isPublicExamPath(f)).toBe(false); if (f.endsWith(".json")) expect(isVaultPath(f), f).toBe(true); }
  });
  it("public/ holds only the counts and exhibits, byte for byte", () => {
    expect(privateExamFiles("public")).toEqual([]);
    for (const p of ["exam-studio/index.json", "exam-studio/college/index.json", "studio-original/index.json", "exam-studio/exhibits/index.json"])
      expect(readFileSync(`public/${p}`).equals(readFileSync(`exam-bank/${p}`)), p).toBe(true);
  });
  it("only well-formed addresses inside the exam folders can be requested", () => {
    for (const p of ["exam-studio/../hidden-sheets/conditions.json", "exam-studio//mcq-001.json", "other/mcq-001.json", "exam-studio/mcq-001.json?x=1", "exam-studio/mcq-001", "exam-studio/.env.json"]) expect(isVaultPath(p), p).toBe(false);
    expect(isEditorOnlyPath("exam-studio/quality/summary.json")).toBe(true);
    expect(isEditorOnlyPath("exam-studio/mcq-001.json")).toBe(false);
  });
  it("removes question files from a built site and leaves the rest", () => {
    const dir = mkdtempSync(join(tmpdir(), "bank-"));
    for (const [p, body] of [["exam-studio/mcq-001.json", "{}"], ["exam-studio/quality/summary.json", "{}"], ["studio-original/kfp.json", "[]"], ["exam-studio/index.json", "{}"], ["exam-studio/exhibits/a.svg", "<svg/>"], ["exam-free/pool.json", "{}"], ["ecg/af.json", "{}"]] as const) {
      mkdirSync(join(dir, p, ".."), { recursive: true }); writeFileSync(join(dir, p), body);
    }
    expect(stripPrivateExamFiles(dir)).toBe(3);
    for (const gone of ["exam-studio/mcq-001.json", "exam-studio/quality/summary.json", "studio-original/kfp.json"]) expect(existsSync(join(dir, gone))).toBe(false);
    for (const kept of ["exam-studio/index.json", "exam-studio/exhibits/a.svg", "exam-free/pool.json", "ecg/af.json"]) expect(existsSync(join(dir, kept))).toBe(true);
  });
});

describe("the free practice paper has its own public sample", () => {
  const pool = (JSON.parse(readFileSync("public/exam-free/pool.json", "utf8")) as { formats: Partial<Record<Format, Item[]>> }).formats;
  it("is a small sample, not the bank", () => {
    const total = Object.values(pool).reduce((n, rows) => n + (rows?.length ?? 0), 0);
    expect(total).toBeGreaterThan(80); expect(total).toBeLessThan(150);
  });
  it("fills the whole short mixed paper", () => {
    const paper = drawMixedPaper(pool, 12345);
    expect(paper.length).toBe(MIXED_PAPER.count);
    expect(paper.filter((x) => x._fmt === "mcq").length).toBe(10);
    expect(paper.filter((x) => x._fmt === "kfp").length).toBe(5);
    expect(paper.filter((x) => x._fmt === "emq").length).toBe(7);
  });
});

describe("withdrawn care plan and ECG sheets leave the published files", () => {
  it("maps each to its file", () => {
    expect(withdrawnPaths("guide", "care-plan:diabetes")).toEqual(["care-plans/diabetes.html"]);
    expect(withdrawnPaths("guide", "ecg-af")).toEqual(["ecg/af.json"]);
    expect(withdrawnPaths("guide", "care-plan:../x")).toEqual([]);
  });
});
