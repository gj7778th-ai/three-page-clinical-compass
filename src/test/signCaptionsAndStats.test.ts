import { describe, expect, it } from "vitest";
import fs from "node:fs";

const read = (slug: string) => fs.readFileSync(`public/chat-guides/${slug}.html`, "utf8");
const alts = (html: string) => [...html.matchAll(/<img[^>]*alt="([^"]*)"/g)].map((m) => m[1] ?? "");

describe("sign picture captions come from the owner's text", () => {
  it("names each volume picture after the caption below it, not the text above", () => {
    const v1 = alts(read("clinical-signs-volumes-pictures-1"));
    expect(v1.slice(0, 6)).toEqual(["Neuropathic ulcer", "Rocker-bottom foot", "Loss of protective sensation", "Reduced vibration perception", "Subcallosal haemorrhage", "Digital gangrene"]);
    expect(v1).toHaveLength(310);
    expect(v1).not.toContain("176. Diabetic foot signs");
  });

  it("labels grouped pictures by section only and never leaves a generic radiology name", () => {
    const rad = read("radiology-interpretation");
    const names = alts(rad);
    expect(names).toHaveLength(281);
    expect(names).not.toContain("Radiology illustration");
    expect(names[2]).toMatch(/^Pneumonia /);
    // Owner 2 Jan: specific existing alt labels now replace section-only placeholders where available.
    expect(names.every((n) => n.trim() && n !== "Picture" && n !== "Image")).toBe(true);
    expect(names).toContain("Pneumothorax Visible pleural line with absent peripheral lung markings.");
    const v2 = read("clinical-signs-volumes-pictures-2");
    expect(v2).toContain('alt="9. Syphilis serology — picture 1"');
    expect(v2).toContain("9. Syphilis serology — picture 1 of 9</figcaption>");
    expect(v2).toContain('data-uncaptioned="1"');
  });

  it("keeps every original illustrated section, picture and caption in the rebuilt signs chapters", () => {
    const audit = JSON.parse(fs.readFileSync("docs/audits/signs-rebuild-20261229.json", "utf8")) as { preservation: { originalSections: number; originalPictures: number; originalCaptions: number; pictureAndCaptionIdentityParity: boolean }; } & Record<string, { pictures: number; rows: number } | undefined>;
    expect(audit.preservation).toEqual({ originalSections: 230, originalPictures: 1079, originalCaptions: 598, pictureAndCaptionIdentityParity: true });
    const src = (h: string) => new Set([...h.matchAll(/<img[^>]*src="([^"]+)"/g)].map((m) => m[1] ?? ""));
    const rebuilt = new Set(["physical", "radiology", "pathology"].flatMap((k) => [...src(read(`clinical-signs-${k}`))]));
    for (const slug of ["clinical-signs-illustrated-atlas-pictures", "clinical-signs-volumes-pictures-1", "clinical-signs-volumes-pictures-2"]) {
      for (const picture of src(read(slug))) expect(rebuilt.has(picture), `${slug} ${picture}`).toBe(true);
    }
    for (const k of ["physical", "radiology", "pathology"]) {
      const html = read(`clinical-signs-${k}`);
      const added = [...html.matchAll(/<figure[^>]*class="gpa-recovered-figure"[^>]*>[\s\S]*?<img/g)].length;
      expect((html.match(/<img/g) ?? []).length, k).toBe((audit[k]?.pictures ?? 0) + added);
      expect(html, k).not.toContain("Illustrated signs source · View full size");
      expect(html, k).not.toContain("data-withheld-sign");
    }
  });
});

describe("Medical Statistics indications", () => {
  const html = read("medical-statistics");
  const section = html.slice(html.indexOf('id="stats-indications"'), html.indexOf("<p><em>Chapter scope:</em>"));

  it("covers ratios, hypothesis testing and test selection once", () => {
    expect(html.match(/data-stats-indications/g)).toHaveLength(1);
    for (const t of ["Indications for calculating each ratio", "Indications for testing a hypothesis", "Indications for each statistical test", "Odds ratio", "Hazard ratio", "Number needed to treat", "Likelihood ratios", "Paired t-test", "Mann–Whitney U", "Fisher exact test", "McNemar test", "Kruskal–Wallis", "Logistic regression", "Cox proportional hazards regression", "Log-rank test", "Cohen kappa", "Bland–Altman"]) expect(section, t).toContain(t);
  });

  it("states the rare-outcome limit for odds ratios and the small-cell rule for chi-square", () => {
    expect(section).toMatch(/outcome is rare \(under about 10%\)/);
    expect(section).toMatch(/expected cell count is below 5/);
  });
  it("explains what each ratio, hypothesis-testing term and test is, once, above the indications", () => {
    expect(html.match(/data-stats-definitions/g)).toHaveLength(1);
    expect(html.indexOf('id="stats-definitions"')).toBeLessThan(html.indexOf('id="stats-indications"'));
    const defs = html.slice(html.indexOf('id="stats-definitions"'), html.indexOf('id="stats-indications"'));
    for (const t of ["What each ratio and effect measure is", "What hypothesis testing is", "What each statistical test is", "1 ÷ absolute risk reduction", "Sensitivity ÷ (1 − specificity)", "It is not the probability that the null hypothesis is true", "Type II error", "Power = 1 − beta", "Fisher exact test", "Kaplan–Meier curve", "Cox proportional hazards regression"]) expect(defs, t).toContain(t);
  });
});
