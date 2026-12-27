import { describe, expect, it } from "vitest";
import fs from "node:fs";
// @ts-expect-error plain script modules
import { applyEdits, SRC } from "../../scripts/emergency-corrections.mjs";
// @ts-expect-error plain script modules
import { scanSheet } from "../../scripts/audit-emergency-clinical.mjs";

type Sheet = Record<string, unknown> & { id: string; title: string; references: string[]; medications: Record<string, string>[] };
const load = (id: string): Sheet => JSON.parse(fs.readFileSync(`public/emergency/${id}.json`, "utf8"));
const txt = (v: unknown) => JSON.stringify(v ?? "");
const ids = (JSON.parse(fs.readFileSync("public/emergency/index.json", "utf8")) as { id: string }[]).map((e) => e.id);
const ANAPHYLAXIS = ["EMG-005", "EMG-006", "EMG-057", "EMG-058", "EMG-059"];
const CHOKING = ["EMG-007", "EMG-008", "EMG-060", "EMG-061"];
const PAEDIATRIC_CPR = ["EMG-003", "EMG-008", "EMG-036", "EMG-057", "EMG-060", "EMG-061", "EMG-127"];

describe("anaphylaxis sheets (ASCIA 2026)", () => {
  it.each(ANAPHYLAXIS)("%s gives the intramuscular adrenaline dose, concentration and per-dose maximum", (id) => {
    const im = load(id).medications.find((m) => /adrenaline/i.test(m["drug"]!) && /intramuscular|\bIM\b/.test(txt(m)))!;
    expect(im["adult"]).toMatch(/0\.5 mg/);
    expect(txt(im)).toMatch(/1 mg\/mL/);
    expect(im["child"]).toMatch(/0\.01 mg\/kg/);
    expect(im["child"]).toMatch(/maximum 0\.5 mg/);
    expect(txt(im)).toMatch(/every (5|five) minutes/);
  });
  it.each(ANAPHYLAXIS)("%s calls 000 and gives adrenaline in the first 30 seconds", (id) => {
    const first = txt(load(id)["first30Seconds"]);
    expect(first).toMatch(/\b000\b/);
    expect(first).toMatch(/adrenaline/i);
    expect(first).toMatch(/stand(ing)? or walk/i);
  });
  it.each(ANAPHYLAXIS)("%s escalates as refractory after two doses, early and in management", (id) => {
    const s = load(id), two = /(2|two) (appropriate )?(intramuscular |IM )?(adrenaline )?doses/i;
    expect(txt([s["first30Seconds"], s["first5Minutes"]])).toMatch(two);
    expect(txt(s["management"])).toMatch(two);
    expect(txt(s)).not.toMatch(/2–3 (IM |intramuscular )?(adrenaline )?doses/);
    expect(txt(s["management"])).toMatch(/expert/i);
  });
  it.each(ANAPHYLAXIS)("%s never presents an intravenous adrenaline bolus as routine", (id) => {
    for (const part of txt(load(id)).split(/(?<=[.;])\s+|","/)) {
      if (/bolus/i.test(part) && /adrenaline/i.test(part) && !/sodium chloride|fluid|saline/i.test(part)) expect(part).toMatch(/not recommended|do not|without|outside|instead of|incorrectly/i);
    }
  });
  it.each(ANAPHYLAXIS)("%s observes at least 4 hours, advises overnight stay, action plan and allergy follow-up", (id) => {
    const s = load(id), end = txt([s["disposition"], s["safetyNetting"], s["management"]]);
    expect(txt(s["disposition"])).toMatch(/(4|four) hours after the last adrenaline dose/);
    expect(txt(s["disposition"])).toMatch(/overnight/i);
    expect(end).toMatch(/action plan/i);
    expect(end).toMatch(/allergy|immunology/i);
    expect(s.references.some((r) => r.includes(SRC.ASCIA.url) && r.includes("2026"))).toBe(true);
  });
  it.each(ANAPHYLAXIS)("%s states fluid boluses as 10–20 mL/kg", (id) => {
    const row = load(id).medications.find((m) => /sodium chloride/i.test(m["drug"]!))!;
    expect(row["adult"]).toMatch(/10–20 mL\/kg/);
    expect(row["child"]).toMatch(/10–20 mL\/kg/);
  });
  it("infusion starting rate is 0.5 mL/kg/hour of 1 mg in 100 mL wherever an infusion is listed", () => {
    for (const id of ["EMG-006", "EMG-058", "EMG-059"]) {
      const row = load(id).medications.find((m) => /infusion/i.test(txt(m)) && /adrenaline/i.test(m["drug"]!))!;
      expect(row["adult"]).toMatch(/0\.5 mL\/kg\/hour/);
      expect(txt(row)).not.toMatch(/0\.6 mL\/kg|0\.5–1 mL\/kg/);
    }
  });
  it("EMG-058 separates bee stings from ticks", () => {
    const s = txt(load("EMG-058"));
    expect(s).toMatch(/flick out/i);
    expect(s).toMatch(/freeze/i);
    expect(s).toMatch(/do not pull, squeeze or tweezer/i);
  });
  it("positioning covers infants, pregnancy and no standing until stable", () => {
    expect(txt(load("EMG-005")["management"])).toMatch(/never upright or over the shoulder/);
    expect(txt(load("EMG-005")["management"])).toMatch(/left side in pregnancy/);
    expect(txt(load("EMG-057"))).toMatch(/never upright or over the shoulder/);
    for (const id of ANAPHYLAXIS) expect(txt(load(id))).toMatch(/haemodynamically stable/);
  });
});

describe("choking sheets (ANZCOR 4 and 12.1)", () => {
  it.each(CHOKING)("%s uses up to five back blows then up to five chest thrusts, checking after each", (id) => {
    const s = txt(load(id));
    expect(s).toMatch(/up to (5|five) (firm |sharp )?back blows/i);
    expect(s).toMatch(/up to (5|five) (sharp )?chest thrusts/i);
    expect(s).not.toMatch(/give (5|five) back blows/i);
    expect(s).toMatch(/check(ing)? after each/i);
  });
  it.each(CHOKING)("%s forbids abdominal thrusts and blind finger sweeps, and starts CPR when unresponsive", (id) => {
    const s = load(id);
    expect(txt(s)).toMatch(/abdominal thrusts/i);
    expect(txt(s)).toMatch(/blind(ly)?/i);
    expect(scanSheet(s)).not.toContain("abdominal thrusts mentioned without a prohibition");
    expect(txt([s["first30Seconds"], s["first5Minutes"]])).toMatch(/unresponsive[^"]*CPR/i);
    expect(txt([s["initialNotification"], s["first30Seconds"]])).toMatch(/\b000\b/);
  });
  it.each(CHOKING)("%s lists no medicine as choking treatment", (id) => {
    for (const m of load(id).medications) {
      if (/oxygen/i.test(m["drug"]!)) continue;
      expect(`${m["drug"]} ${m["indication"] ?? ""} ${m["adult"]}`).toMatch(/ALTERNATIVE DIAGNOSIS ONLY|CARDIAC ARREST ONLY|only if anaphylaxis is suspected/);
    }
  });
  it("infant technique keeps the head supported and down", () => {
    expect(txt(load("EMG-060")["management"])).toMatch(/head lower than the chest/);
    expect(txt(load("EMG-060")["management"])).toMatch(/head down and supported/);
    expect(txt(load("EMG-008")["management"])).toMatch(/head lower than the body/);
  });
  it("no sheet cites a choking guideline that does not exist", () => {
    for (const id of ids) expect(txt(load(id).references)).not.toMatch(/9\.2\.9: First Aid Management of a Choking/);
  });
  it.each(PAEDIATRIC_CPR)("%s distinguishes 30:2 from the 15:2 used by paediatric-trained clinicians", (id) => {
    const s = txt(load(id));
    expect(s).toMatch(/30:2|30 compressions/);
    expect(s).toMatch(/15:2|15 compressions/);
    expect(s).toMatch(/trained in paediatric basic life support/);
  });
});

describe("all emergency sheets", () => {
  it("corrections are fully applied and re-running changes nothing", () => {
    const { changes, problems } = applyEdits(load);
    expect(problems).toEqual([]);
    expect(changes).toEqual([]);
  });
  it("no sheet claims clinician approval", () => {
    for (const id of ids) {
      const s = load(id);
      expect(s["review"]).toBe("AI-drafted, unreviewed");
      expect(s["reviewDate"] ?? null).toBeNull();
      // Corrected sheets carry a dated record; EMG-183 onwards carry a one-line note. Both must deny clinician approval.
      const check = s["sourceCheck"] as string | { status: string } | undefined;
      if (check) expect(typeof check === "string" ? check : check.status).toMatch(/not clinician approved/i);
    }
  });
  it("every sheet names 000 or an ambulance at the start and never recommends abdominal thrusts", () => {
    for (const id of ids) {
      const flags = scanSheet(load(id)) as string[];
      // EMG-193 (bat or rabies exposure) is urgent wound care and public health advice, not a collapse: reported for owner review, not rewritten.
      // EMG-214 (interstitial nephritis) and EMG-216 (antidepressant discontinuation) are owner-pushed urgent, non-collapse sheets: reported for owner review, not rewritten.
      // EMG-235, 236, 248, 249 and 252 are hidden from readers (owner final list, 27 Dec 2026) and must gain an ambulance line before being shown again.
      const REPORTED = ["EMG-193", "EMG-214", "EMG-216", "EMG-235", "EMG-236", "EMG-248", "EMG-249", "EMG-252"];
      if (!REPORTED.includes(id)) expect(flags, id).not.toContain("no 000 or ambulance in the opening or first 30 seconds");
      expect(flags, id).not.toContain("abdominal thrusts mentioned without a prohibition");
    }
  });
  it("intramuscular adrenaline for anaphylaxis is never above 0.01 mg/kg or 0.5 mg per dose", () => {
    for (const id of ids) for (const m of load(id).medications) {
      if (!/adrenaline/i.test(m["drug"] ?? "") || !/intramuscular|\bIM\b/.test(`${m["adult"]} ${m["child"]}`)) continue;
      for (const d of `${m["child"]}`.matchAll(/(\d+(?:\.\d+)?) mg\/kg/g)) expect(Number(d[1]), id).toBeLessThanOrEqual(0.01);
      expect(`${m["adult"]}`, id).not.toMatch(/\b1 mg (IM|intramuscular)/);
    }
  });
});
