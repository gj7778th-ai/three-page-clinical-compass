import { describe, expect, it } from "vitest";
import fs from "node:fs";
// @ts-expect-error plain development script module
import { checkEmergency } from "../../scripts/generate-emergency-sheets.mjs";
import { emergencySearch } from "@/lib/emergencySearch";

type Link = { label: string; href: string };
type Sheet = Record<string, unknown> & { id: string; title: string; category: string; review: string; reviewDate: string | null; medications: Record<string, string>[]; references: string[]; crosslinks: Link[]; diagrams: { title: string; svg: string; caption: string }[] };
const load = (id: string): Sheet => JSON.parse(fs.readFileSync(`public/emergency/${id}.json`, "utf8")) as Sheet;
const text = (v: unknown) => JSON.stringify(v ?? "");
const NEW = ["EMG-211", "EMG-212", "EMG-213"];
const index = JSON.parse(fs.readFileSync("public/emergency/index.json", "utf8")) as { id: string; title: string; category: string; written: boolean }[];
const ids = (q: string) => emergencySearch(index, q).map((e) => e.id);

describe("wound, corneal foreign body and motor vehicle collision sheets", () => {
  it("pass the emergency gate, stay unreviewed and carry dated linked references", () => {
    for (const id of NEW) {
      const s = load(id);
      expect(checkEmergency(s), id).toBeNull();
      expect(s.review, id).toBe("AI-drafted, unreviewed");
      expect(s.reviewDate, id).toBeNull();
      expect(String(s["sourceCheck"]), id).toMatch(/not clinician approved/i);
      expect(s.references.every((r) => r.includes("2026") && r.includes("https://")), id).toBe(true);
    }
    expect(load("EMG-211").category).toBe("Trauma & injuries");
    expect(load("EMG-212").category).toBe("Eye emergencies");
    expect(load("EMG-213").category).toBe("Trauma & injuries");
  });

  it("cite the owner's checked sources", () => {
    expect(text(load("EMG-211").references)).toContain("aci.health.nsw.gov.au/ecat/adult/minor-wounds");
    expect(text(load("EMG-211").references)).toContain("rch.org.au/clinicalguide/guideline_index/Lacerations/");
    expect(text(load("EMG-212").references)).toContain("aci.health.nsw.gov.au/ecat/adult/ocular");
    expect(text(load("EMG-212").references)).toContain("ajgp.racgp.org.au/issues/july-2026/clinical-ophthalmic-trauma-first-line-management-in-primary-care");
    expect(text(load("EMG-212").references)).toContain("rch.org.au/clinicalguide/guideline_index/Acute_eye_injury/");
    expect(text(load("EMG-213").references)).toContain("aci.health.nsw.gov.au/ecat/adult/traumatic-injury");
  });

  it("links the NSW sources added on 16 December 2026 and labels nursing-scope protocols", () => {
    expect(text(load("EMG-211").references)).toContain("aci.health.nsw.gov.au/networks/eci/clinical/tools/wound-care");
    expect(text(load("EMG-212").references)).toContain("ACI-Eye-Emergency-Manual.pdf#page=104");
    expect(text(load("EMG-212").references)).toContain("linked, not copied");
    expect(text(load("EMG-213").references)).toContain("aci.health.nsw.gov.au/ecat/adult/isolated-limb-injury");
    expect(text(load("EMG-213").references)).toContain("aci.health.nsw.gov.au/networks/eci/clinical/tools/femur-splints");
    for (const id of NEW) {
      expect(text(load(id).references), id).toContain("nurse-initiated protocol");
      expect(text(load(id)["management"]), id).toMatch(/nurs|supervis/i);
      expect(text(load(id)["sourceCheck"]), id).toContain("Not clinician approved");
    }
    const eye = text(load("EMG-212")["management"]);
    expect(eye).toContain("tangential to the cornea");
    expect(eye).toContain("outside the central 5 mm");
    expect(eye).not.toMatch(/\d\s*%|\bqid\b|\bbd\b/);
  });

  it("add no drug doses", () => {
    for (const id of NEW) for (const m of load(id).medications) {
      expect(m["adult"], id).not.toMatch(/\d/);
      expect(m["child"], id).not.toMatch(/\d/);
      expect(m["adult"], id).toMatch(/no drug dose is specified/i);
    }
  });

  it("EMG-211 tests nerve, tendon and circulation before anaesthetic and keeps high-risk wounds open", () => {
    const s = load("EMG-211"); const all = text(s);
    expect(text(s["first5Minutes"])).toMatch(/BEFORE any local anaesthetic/);
    expect(text(s["first30Seconds"])).toMatch(/000/);
    expect(text(s["first30Seconds"])).toMatch(/Do not delay ambulance transfer/i);
    expect(all).toMatch(/sodium chloride 0\.9% or clean running \(potable\) water/);
    for (const w of ["strips", "tissue adhesive", "sutures", "staples", "high-pressure injection", "Bites", "tetanus immunoglobulin", "anticoagulant", "diabetes"]) expect(all, w).toContain(w);
    expect(all).toMatch(/Not indicated for healthy people with clean minor wounds/);
    expect(text(s["criticalErrors"])).toMatch(/Pulling out a deeply embedded object/);
    expect(all).not.toMatch(/antibiotics? for all wounds/i);
  });

  it("EMG-212 protects a possible open globe and limits removal to trained clinicians", () => {
    const s = load("EMG-212"); const all = text(s);
    expect(text(s["first30Seconds"])).toMatch(/rigid shield/i);
    expect(text(s["first30Seconds"])).toMatch(/no pad, no pressure, no drops/);
    expect(text(s["first5Minutes"])).toMatch(/visual acuity in each eye before any intervention/i);
    expect(text(s["first5Minutes"])).toMatch(/Only if there is no suspicion of an open globe/);
    expect(all).toMatch(/Never use a needle blind/);
    expect(all).toMatch(/No MRI when a metallic foreign body is possible/);
    expect(all).toMatch(/no tonometry/);
    expect(all).toMatch(/antipseudomonal/);
    expect(all).toMatch(/not supplied to take home/);
    expect(all).toMatch(/No contact lenses until healed/);
    expect(all).toMatch(/within 24 hours/);
    for (const w of ["Central", "rust ring", "unsuccessful", "reduced vision"]) expect(text(s["management"]).toLowerCase(), w).toContain(w.toLowerCase());
  });

  it("EMG-213 separates major trauma from the stable minor collision pathway", () => {
    const s = load("EMG-213"); const all = text(s);
    expect(text(s["first30Seconds"])).toMatch(/scene safe/i);
    expect(text(s["first30Seconds"])).toMatch(/catastrophic external bleeding first/i);
    expect(text(s["first30Seconds"])).toMatch(/000/);
    for (const w of ["seatbelt", "pelvi", "pregnan", "children", "anticoagulant", "ATMIST", "validated", "Whiplash", "Transport Accident Commission"]) expect(all, w).toContain(w);
    expect(all).toMatch(/never delay transfer for community/i);
    expect(all).toMatch(/do not image routinely/);
    expect(text(s["management"])).toMatch(/Stable minor collision/);
    expect(text(s["management"])).toMatch(/Delayed red flags/);
  });

  it("carries no drawn or generated picture (owner 16 Dec 2026: real photographs only)", () => {
    for (const id of NEW) {
      const raw = fs.readFileSync(`public/emergency/${id}.json`, "utf8");
      expect(raw, id).not.toMatch(/<svg|"diagrams"/);
    }
  });

  it("every crosslink resolves, and existing sheets link back without losing their own links", () => {
    const procedures = fs.readFileSync("drafts/procedure-atlas-src/base/catalog.json", "utf8") + fs.readFileSync("drafts/procedure-atlas-src/batches/b9/catalog_additions_batch9.json", "utf8");
    for (const id of NEW) for (const l of load(id).crosslinks) {
      const e = /^\/emergency\/(EMG-\d{3})$/.exec(l.href); const p = /^\/procedures\/([a-z0-9-]+)$/.exec(l.href);
      if (e) expect(fs.existsSync(`public/emergency/${e[1]}.json`), l.href).toBe(true);
      else if (p) expect(procedures, l.href).toContain(`"${p[1]}"`);
      else expect(l.href, l.href).toBe("/guide/emergency-orthopaedic-care");
    }
    expect(fs.existsSync("public/chat-guides/emergency-orthopaedic-care.html")).toBe(true);
    for (const [from, to] of [["EMG-019", "EMG-211"], ["EMG-132", "EMG-211"], ["EMG-184", "EMG-211"], ["EMG-138", "EMG-212"], ["EMG-128", "EMG-213"], ["EMG-130", "EMG-213"], ["EMG-191", "EMG-213"]] as const) expect(text(load(from).crosslinks), from).toContain(`/emergency/${to}`);
    expect(text(load("EMG-132").crosslinks)).toContain("/guide/emergency-orthopaedic-care");
  });

  it("is found by bedside search terms", () => {
    for (const q of ["wound", "laceration", "cut", "stitches"]) expect(ids(q), q).toContain("EMG-211");
    for (const q of ["corneal", "corneal fb", "foreign body in eye", "abrasion"]) expect(ids(q), q).toContain("EMG-212");
    for (const q of ["mva", "mvc", "car crash", "motor vehicle", "whiplash"]) expect(ids(q), q).toContain("EMG-213");
    expect(ids("emg 212")).toEqual(["EMG-212"]);
  });
});
