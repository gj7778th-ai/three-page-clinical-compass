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
    expect(names.filter((n) => / — picture \d+ of \d+$/.test(n)).length).toBeGreaterThan(200);
    const v2 = read("clinical-signs-volumes-pictures-2");
    expect(v2).toContain('alt="9. Syphilis serology — picture 1 of 9" data-uncaptioned="1"');
  });

  it("attaches owner pictures to classified entries only with a matching name and context", () => {
    const report = JSON.parse(fs.readFileSync("docs/audits/sign-picture-attachment-20261228.json", "utf8")) as { pages: Record<string, { picturesAttached: number; attached: string[]; sameNameButContextNotConfirmed: string[] }> };
    for (const slug of ["clinical-signs-physical", "clinical-signs-radiology", "clinical-signs-pathology"]) {
      const page = report.pages[slug];
      expect(page, slug).toBeDefined();
      expect((read(slug).match(/data-sign-picture>/g) ?? []).length, slug).toBe(page?.picturesAttached);
    }
    // The catalogue's target sign is intussusception; an uncaptioned same-name picture must not be attached.
    expect(report.pages["clinical-signs-radiology"]?.sameNameButContextNotConfirmed).toContain("Target sign");
    expect(report.pages["clinical-signs-radiology"]?.attached).not.toContain("Target sign");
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
});
