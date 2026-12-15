import { describe, expect, it } from "vitest";
import fs from "node:fs";
// @ts-expect-error plain development script module
import { checkEmergency } from "../../scripts/generate-emergency-sheets.mjs";

type Link = { label: string; href: string };
type Sheet = Record<string, unknown> & { id: string; title: string; review: string; reviewDate: string | null; medications: Record<string, string>[]; references: string[]; crosslinks?: Link[] };
const load = (id: string): Sheet => JSON.parse(fs.readFileSync(`public/emergency/${id}.json`, "utf8")) as Sheet;
const text = (v: unknown) => JSON.stringify(v ?? "");
const NEW = ["EMG-203", "EMG-204", "EMG-205", "EMG-206", "EMG-207", "EMG-208", "EMG-209", "EMG-210"];
const guide = fs.readFileSync("public/chat-guides/emergency-orthopaedic-care.html", "utf8");

describe("orthopaedic emergency sheets", () => {
  it("passes the mandated emergency gate and keeps explicit unreviewed status", () => {
    for (const id of NEW) {
      const s = load(id);
      expect(checkEmergency(s), id).toBeNull();
      expect(s.review, id).toBe("AI-drafted, unreviewed");
      expect(s.reviewDate, id).toBeNull();
      expect(String(s["sourceCheck"]), id).toMatch(/not clinician approved/i);
      expect(s.references.every((r) => r.includes("2026") && r.includes("https://")), id).toBe(true);
    }
  });

  it("adds no drug doses to the new sheets", () => {
    for (const id of NEW) for (const m of load(id).medications) {
      expect(m["adult"], id).not.toMatch(/\d/);
      expect(m["child"], id).not.toMatch(/\d/);
      expect(m["adult"], id).toMatch(/no drug dose is specified/i);
    }
  });

  it("EMG-203 restricts TMJ reduction and includes bite protection, direction and aftercare", () => {
    const s = text(load("EMG-203"));
    expect(s).toMatch(/open locked mouth/i);
    expect(s).toMatch(/drooling/i);
    expect(s).toMatch(/airway/i);
    expect(s).toMatch(/trauma, fracture/i);
    expect(s).toMatch(/external oblique mandibular ridge lateral to the molars/i);
    expect(s).toMatch(/downward pressure posteriorly, then guide the mandible posteriorly/i);
    expect(s).toMatch(/bite injury/i);
    expect(s).toMatch(/resistance, atypical findings or failure/i);
    expect(s).toMatch(/soft food in small bites/i);
    expect(s).toMatch(/avoid wide opening/i);
  });

  it("EMG-204 distinguishes hip posture and keeps reduction urgent and hospital-based", () => {
    const s = text(load("EMG-204"));
    expect(s).toMatch(/shortened, adducted and internally rotated/i);
    expect(s).toMatch(/abducted and externally rotated/i);
    expect(s).toMatch(/prosthetic/i);
    expect(s).toMatch(/sciatic nerve/i);
    expect(s).toMatch(/ideally within 6 hours/i);
    expect(s).toMatch(/Post-reduction radiographs and CT for native hips/i);
    expect(s).toMatch(/do not delay transfer for GP imaging/i);
  });

  it("EMG-205 never uses spontaneous reduction, pulses or normal ABI as clearance", () => {
    const s = text(load("EMG-205"));
    expect(s).toMatch(/spontaneous reduction/i);
    expect(s).toMatch(/palpable pulses/i);
    expect(s).toMatch(/ABI below 0\.9/i);
    expect(s).toMatch(/abnormal\/asymmetric pulses/i);
    expect(s).toMatch(/CT angiography/i);
    expect(s).toMatch(/serial neurovascular/i);
    expect(s).toMatch(/not outpatient clearance/i);
  });

  it("EMG-206 covers patellar reduction, extensor mechanism and osteochondral fracture", () => {
    const s = text(load("EMG-206"));
    expect(s).toMatch(/lateral/i);
    expect(s).toMatch(/gently extend the knee/i);
    expect(s).toMatch(/extensor mechanism/i);
    expect(s).toMatch(/osteochondral/i);
    expect(s).toMatch(/post-reduction imaging/i);
    expect(s).toMatch(/immobiliser in extension/i);
  });

  it("EMG-207 prioritises threatened ankle skin/perfusion and post-reduction checks", () => {
    const s = text(load("EMG-207"));
    expect(s).toMatch(/threatened skin or vascular compromise/i);
    expect(s).toMatch(/immediate reduction by a competent clinician/i);
    expect(s).toMatch(/do not delay urgent transfer/i);
    expect(s).toMatch(/posterior below-knee slab/i);
    expect(s).toMatch(/stirrup/i);
    expect(s).toMatch(/post-reduction films/i);
  });

  it("covers subtalar, elbow and digits without adding unsafe office techniques", () => {
    expect(text(load("EMG-208"))).toMatch(/subtalar-specific technique not independently verified/i);
    const elbow = text(load("EMG-209"));
    expect(elbow).toMatch(/posterior above-elbow slab/i);
    expect(elbow).toMatch(/do not force 90 degrees/i);
    expect(elbow).toMatch(/median, ulnar and radial/i);
    const digits = text(load("EMG-210"));
    expect(digits).toMatch(/MCP joints 70–90 degrees flexed and IP joints extended/i);
    expect(digits).toMatch(/buddy tape with padding/i);
    expect(digits).toMatch(/fight bite/i);
    expect(digits).toMatch(/great-toe/i);
  });

  it("expands rather than duplicates the existing open-fracture, compartment and shoulder sheets", () => {
    expect(text(load("EMG-132")["crosslinks"])).toContain("emergency-orthopaedic-care");
    expect(load("EMG-132").references.join(" ")).toContain("boast-4-pdf.html");
    expect(load("EMG-133").references.join(" ")).toContain("boast-10-pdf.html");
    expect(text(load("EMG-192")["management"])).toMatch(/No blind forceful reduction, repeated attempts or routine office sedation/);
  });
});

describe("orthopaedic guide and links", () => {
  it("is navigable, visibly unreviewed and contains three original named SVG schematics", () => {
    expect(guide).toContain("AI-drafted, unreviewed. Not clinician approved.");
    expect(guide).toContain('aria-label="Orthopaedic guide contents"');
    expect((guide.match(/<svg /g) ?? []).length).toBe(3);
    for (const name of ["TMJ reduction direction schematic", "Neutral hand splint position schematic", "Posterior slab and stirrup schematic"]) expect(guide).toContain(`">${name}</title>`);
    expect(guide).not.toMatch(/<img\b/i);
  });

  it("contains the upper and lower-limb immobilisation and cast-safety rules", () => {
    for (const term of ["Coaptation splint", "Monteggia or Galeazzi", "Sugar-tong", "thumb spica", "MCP joints 70–90°", "Traction splint only by a trained service", "Long-leg backslab", "Jones fracture", "Lisfranc", "Great-toe injury", "Avoid during acute or evolving swelling", "cool/tepid water", "Mould gently with the palms", "expose digits", "Palpable pulses do not exclude arterial injury or compartment syndrome"]) expect(guide).toContain(term);
  });

  it("includes every requested checked reference", () => {
    for (const url of [
      "https://aci.health.nsw.gov.au/ecat/adult/isolated-limb-injury",
      "https://aci.health.nsw.gov.au/ecat/adult/assessment/neurovascular-skin",
      "https://www.rch.org.au/fracture-education/management_principles/Management_Principles/",
      "https://www.rch.org.au/clinicalguide/fractures/",
      "https://www.merckmanuals.com/professional/dental-disorders/how-to-do-dental-procedures/how-to-reduce-a-mandibular-dislocation",
      "https://www.merckmanuals.com/professional/injuries-poisoning/dislocations/hip-dislocations",
      "https://www.merckmanuals.com/professional/injuries-poisoning/dislocations/knee-tibiofemoral-dislocations",
      "https://www.ncbi.nlm.nih.gov/books/NBK470595/",
      "https://www.merckmanuals.com/professional/injuries-poisoning/how-to-reduce-dislocations-and-subluxations/how-to-reduce-an-ankle-dislocation",
      "https://www.boa.ac.uk/resource/boast-4-pdf.html",
      "https://www.boa.ac.uk/resource/boast-10-pdf.html",
      "https://www.rch.org.au/clinicalguide/guideline_index/fractures/Phalangeal_Finger_Fractures/",
    ]) expect(guide).toContain(url);
  });

  it("resolves every linked emergency and presentation sheet and every named procedure", () => {
    const all = [guide, ...NEW.map((id) => text(load(id)["crosslinks"])), text(load("EMG-132")["crosslinks"]), text(load("EMG-133")["crosslinks"]), text(load("EMG-192")["crosslinks"])].join("\n");
    for (const m of all.matchAll(/\/emergency\/(EMG-\d{3})/g)) expect(fs.existsSync(`public/emergency/${m[1]}.json`), m[1]).toBe(true);
    for (const m of all.matchAll(/\/p\/(\d+)/g)) expect(fs.existsSync(`src/data/pres/${m[1]!.padStart(4, "0")}.json`), m[1]).toBe(true);
    const procedures = fs.readFileSync("drafts/procedure-atlas-src/base/catalog.json", "utf8") + fs.readFileSync("drafts/procedure-atlas-src/batches/b9/catalog_additions_batch9.json", "utf8");
    for (const m of all.matchAll(/\/procedures\/([a-z0-9-]+)/g)) expect(procedures, m[1]).toContain(`"${m[1]}"`);
  });
});

describe("fracture-specific immobilisation rows (owner specification 15 Dec 2026)", () => {
  const rows = [...guide.matchAll(/<article id="(fx-[a-z0-9-]+)" data-fracture-row>([\s\S]*?)<\/article>/g)].map((m) => ({ id: m[1]!, html: m[2]! }));
  const row = (id: string) => rows.find((r) => r.id === id)!.html;
  const LABELS = ["Initial immobilisation, position and joints", "Plaster layer range", "Padding and material", "Weight-bearing or limb use", "First review and repeat imaging", "Usual duration for stable non-operative patterns", "Removal criteria and location", "Referral: emergency, same day, early", "Children"];

  it("has a separate row for each of the 31 requested fracture patterns, each with all nine lines filled", () => {
    expect(rows.map((r) => r.id)).toEqual(["fx-clavicle", "fx-proximal-humerus", "fx-humeral-shaft", "fx-olecranon", "fx-radial-head", "fx-supracondylar", "fx-both-bone", "fx-ulna-shaft", "fx-distal-radius-adult", "fx-distal-radius-buckle", "fx-distal-radius-complete", "fx-scaphoid-suspected", "fx-scaphoid-confirmed", "fx-thumb-base", "fx-metacarpal", "fx-phalanx", "fx-mallet", "fx-hip-femur", "fx-patella", "fx-tibial-shaft", "fx-fibula", "fx-ankle-stable", "fx-ankle-unstable", "fx-talus", "fx-calcaneus", "fx-lisfranc", "fx-metatarsal", "fx-fifth-avulsion", "fx-jones", "fx-great-toe", "fx-lesser-toes"]);
    for (const r of rows) {
      for (const label of LABELS) expect(r.html.split(`<th scope="row">${label}</th><td>`)[1]?.split("</td>")[0]?.replace(/<[^>]+>/g, "").trim().length ?? 0, `${r.id}: ${label}`).toBeGreaterThan(8);
      expect(r.html, r.id).toMatch(/Sources: <a href="https:|No fracture-specific source was opened/);
    }
  });

  it("never gives a fracture-specific plaster layer count: sling, tape, boot and prefabricated rows say not applicable", () => {
    for (const id of ["fx-clavicle", "fx-proximal-humerus", "fx-mallet", "fx-hip-femur", "fx-patella", "fx-fifth-avulsion", "fx-lesser-toes"]) expect(row(id), id).toMatch(/Plaster layer range<\/th><td>Not applicable/);
    for (const r of rows) {
      const cell = r.html.match(/Plaster layer range<\/th><td>([\s\S]*?)<\/td>/)![1]!;
      if (/\d+–\d+ layers/.test(cell) && !/circumferential plaster typically 8–10/.test(cell)) expect(cell, r.id).toMatch(/not specific to this fracture|No fracture-specific number|one hospital.s local protocol, not a universal rule/);
    }
    expect(guide).toContain("No source gives a layer count for an individual fracture.");
    expect(guide).toMatch(/6–10 layers for an average-size adult; forearm backslab about 6–8/);
    expect(guide).toMatch(/below-knee about 10–12; above-knee \(long-leg\) about 12–15/);
    expect(guide).toMatch(/Typically 8–10 layers of plaster/);
    expect(guide).toMatch(/10–12 layers\. <strong>This is the Royal Children’s Hospital Melbourne local paediatric nursing protocol; it is not a universal requirement/);
  });

  it("states the owner-specified durations only on the matching pattern", () => {
    expect(row("fx-distal-radius-adult")).toContain("3–6 weeks depending on pattern");
    expect(row("fx-distal-radius-buckle")).toMatch(/Usual duration[^<]*<\/th><td>3 weeks \(RCH\)/);
    expect(row("fx-distal-radius-complete")).toMatch(/Usual duration[^<]*<\/th><td>6 weeks \(RCH\)/);
    expect(row("fx-distal-radius-complete")).toContain("Fracture clinic within 7 days");
    expect(row("fx-phalanx")).toContain("buddy tape 3–4 weeks");
    expect(row("fx-phalanx")).toContain("end-joint splint 4–6 weeks");
    expect(row("fx-mallet")).toContain("8 weeks continuous extension");
    expect(row("fx-metatarsal")).toContain("About 6 weeks");
    expect(row("fx-lesser-toes")).toContain("2–6 weeks");
    for (const id of ["fx-talus", "fx-calcaneus", "fx-tibial-shaft", "fx-humeral-shaft", "fx-patella", "fx-scaphoid-confirmed"]) expect(row(id), id).toContain("The checked sources give no fixed duration for this pattern");
  });

  it("keeps removal, referral and compartment syndrome safety rules", () => {
    expect(guide).toContain("never automatically on a calendar date");
    expect(guide).toContain("No home cutting.");
    expect(guide).toContain("Present pulses do not rule out compartment syndrome.");
    expect(guide).toContain("use a non-circumferential slab first");
    expect(guide).toContain("There are no blanket cut-offs.");
    for (const term of ["scaphoid proximal-pole or displaced fracture", "Jones fracture", "suspected Lisfranc injury", "Malrotation", "loss of reduction", "delayed union"]) expect(guide).toContain(term);
    expect(row("fx-jones")).toContain("Non-weight-bearing");
    expect(row("fx-supracondylar")).toContain("Never force flexion");
    expect(guide).toContain("Queensland Health Clinical Prioritisation Criteria");
    expect(guide).toContain("nothing in this guide is drawn from it");
  });
});
