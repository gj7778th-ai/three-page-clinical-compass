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
  it("is navigable, visibly unreviewed and contains no drawn or generated pictures", () => {
    expect(guide).toContain("AI-drafted, unreviewed. Not clinician approved.");
    expect(guide).toContain('aria-label="Orthopaedic guide contents"');
    expect(guide).not.toMatch(/<svg\b|<canvas\b|schematic/i);
  });

  it("shows only registered real photographs, each stored in the app with author, licence and source", () => {
    const reg = JSON.parse(fs.readFileSync("scripts/emergency-casting-photos.json", "utf8")) as Record<string, { url: string; licence: string; author: string; source: string; change: string; pointer: string; width: number; height: number }>;
    const dx = JSON.parse(fs.readFileSync("scripts/emergency-dislocation-images.json", "utf8")) as typeof reg;
    const urls = new Map([...Object.entries(reg), ...Object.entries(dx)].map(([k, v]) => [v.url, k]));
    const imgs = [...guide.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
    expect(imgs.length).toBeGreaterThanOrEqual(35);
    for (const img of imgs) {
      const src = /src="([^"]+)"/.exec(img)![1]!;
      expect(src, src).toMatch(/^\/__l5e\/assets-v1\//); // app-owned storage, never a hotlink
      expect(urls.has(src), src).toBe(true);
      expect(img).toMatch(/alt="[^"]{15,}"/);
      expect(img).toMatch(/width="\d+" height="\d+"/);
    }
    for (const [key, v] of Object.entries(reg)) {
      expect(v.licence, key).toMatch(/^(Public domain|CC0|CC BY(-SA)? [234]\.0)$/); // no NC or ND material is copied
      expect(v.author.length, key).toBeGreaterThan(3);
      expect(v.source, key).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
      expect(v.change.length, key).toBeGreaterThan(5);
      expect(JSON.parse(fs.readFileSync(v.pointer, "utf8")).url, key).toBe(v.url);
      expect(guide, key).toContain(`data-cast-photo="${key}"`);
    }
    const figs = [...guide.matchAll(/<figure class="cast-photo" data-cast-photo[\s\S]*?<\/figure>/g)].map((m) => m[0]);
    for (const f of figs) { expect(f).toContain("Photograph: "); expect(f).toContain("Licence: "); expect(f).toContain(">Source file</a>"); expect(f).toContain("Change made: "); }
  });

  it("covers all sixteen techniques, marking those without a verified photograph and linking restricted sources only", () => {
    const ids = ["volar-below-elbow", "dorsal-below-elbow", "sugar-tong", "above-elbow-posterior", "thumb-spica", "radial-gutter", "ulnar-gutter", "coaptation", "posterior-below-knee", "ankle-stirrup", "posterior-plus-stirrup", "posterior-long-leg", "short-arm-cast", "long-arm-cast", "short-leg-cast", "long-leg-cast"];
    for (const id of ids) {
      const start = guide.indexOf(`id="plate-${id}"`); expect(start, id).toBeGreaterThan(0);
      const sec = guide.slice(start, guide.indexOf("</section>", start));
      expect(sec, id).toMatch(/data-photo-status="(stored|none)"/);
      expect((sec.match(/<li><strong>/g) ?? []).length, id).toBe(6);
      expect(sec, id).toContain("External demonstrations (links only");
      if (sec.includes('data-photo-status="none"')) { expect(sec, id).toContain("No verified reusable photograph"); expect(sec, id).not.toMatch(/<img\b/); }
    }
    for (const id of ["sugar-tong", "radial-gutter", "coaptation", "ankle-stirrup"]) expect(guide.slice(guide.indexOf(`id="plate-${id}"`)).slice(0, 400), id).toContain('data-photo-status="none"');
    for (const pmc of ["PMC7053410", "PMC12341944", "PMC12341709", "PMC12341714", "PMC12345343", "PMC10777705"]) { expect(guide).toContain(`https://pmc.ncbi.nlm.nih.gov/articles/${pmc}/`); expect(guide).not.toMatch(new RegExp(`<img[^>]*${pmc}`)); }
    expect(guide).not.toMatch(/<img[^>]*(ncbi|aafp|wikimedia)/i);
  });

  it("puts the Australian primary references first, as links only, with paediatric and adult sources kept apart", () => {
    const start = guide.indexOf('data-testid="australian-primary-references"');
    expect(start).toBeGreaterThan(0);
    expect(start).toBeLessThan(guide.indexOf('id="cm-materials"'));
    const sec = guide.slice(start, guide.indexOf("</article>", start));
    for (const url of ["https://www.health.qld.gov.au/__data/assets/pdf_file/0022/1447051/PCCM_full.pdf#page=161", "https://pch.health.wa.gov.au/For-health-professionals/Emergency-Department-Guidelines/Plaster-application", "https://www.rch.org.au/clinicalguide/guideline_index/Fracture_casting_videos/", "https://www.rch.org.au/rchcpg/hospital_clinical_guideline_index/Cast_Care/", "https://ajgp.racgp.org.au/issues/november-2025/professional-basic-fracture-management-in-general-practice"]) expect(sec, url).toContain(`href="${url}"`);
    for (const w of ["10–12 layers", "2–3 layers with 25–50% overlap", "stockinette 2–3 cm beyond the slab", "Children only", "10 layers", "two stirrups of 5 layers", "one-third overlap", "first review usually at 7–14 days", "CC BY-NC-SA 4.0: link only", "Figures checked by the owner", "follow the product instructions for use"]) expect(sec, w).toContain(w);
    expect(sec).not.toMatch(/<img\b/);
    expect(guide).not.toMatch(/<img[^>]*(health\.qld|health\.wa|healthywa|rch\.org|racgp)/i);
    const older = guide.slice(guide.indexOf('id="plaster-layers"'), guide.indexOf("</article>", guide.indexOf('id="plaster-layers"')));
    expect(older.indexOf("Primary Clinical Care Manual")).toBeLessThan(older.indexOf("AAFP 2009"));
    expect(older).toContain("(overseas sources)");
  });

  it("states plaster and fibreglass layer ranges by material, construct and age without inventing fracture-specific numbers", () => {
    const t = guide.slice(guide.indexOf('data-testid="layer-table"'), guide.indexOf("</table>", guide.indexOf('data-testid="layer-table"')));
    for (const w of ["6–10 layers", "12–15 layers", "do not exceed about 10", "10–12 layers when plaster is used", "local paediatric protocol, not a universal rule", "Typically 8–10 layers", "Typically 2–4 layers", "Do not carry cast layer numbers across to splints", "Do not stack extra pre-padded strips"]) expect(t, w).toContain(w);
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
  it("adds the remote, Queensland ambulance and NSW sources as labelled links, each kept to its own scope (owner 16 Dec 2026)", () => {
    const start = guide.indexOf('data-testid="australian-primary-references"');
    const sec = guide.slice(start, guide.indexOf("</article>", start));
    for (const url of ["https://remotephcmanuals.com.au/download/resources/manuals/Clinical_Procedures_Manual_for_remote_and_rural_practice_5th_Edition.pdf#page=351", "https://www.crana.org.au/resource/resource-title-2/", "https://www.ambulance.qld.gov.au/__data/assets/pdf_file/0029/219296/CPP_Orthopaedic-splinting-Upper-limb-casting.pdf", "https://aci.health.nsw.gov.au/networks/eci/clinical/tools/orthopaedic-and-musculoskeletal/upper-limb-injuries", "https://aci.health.nsw.gov.au/networks/eci/clinical/tools/orthopaedic-and-musculoskeletal/lower-limb-injuries", "https://aci.health.nsw.gov.au/networks/eci/clinical/tools/smiths-fracture", "https://aci.health.nsw.gov.au/networks/eci/clinical/tools/femur-splints", "https://aci.health.nsw.gov.au/ecat/adult/isolated-limb-injury", "https://www.clinicalexcellence.qld.gov.au/improvement-exchange/ed-reference-guideline-for-common-adult-orthopaedic-limb-injuries", "https://www.health.qld.gov.au/cpc/orthopaedics", "https://qte.csds.qld.edu.au/resources/ankle-fracture/"]) expect(sec, url).toContain(url);
    for (const w of ["5–10 layers", "never more than 20", "two-thirds of the limb circumference", "Paramedics before hospital only", "Nursing scope", "Adults in a NSW emergency department", "not read", "not copied"]) expect(sec, w).toContain(w);
    expect(guide).not.toMatch(/<img[^>]*(remotephcmanuals|crana\.org|ambulance\.qld|aci\.health\.nsw|qte\.csds)/i);
    const cut = guide.slice(guide.indexOf('data-testid="cutting-by-source"'), guide.indexOf('id="cm-slabs"'));
    expect((cut.match(/data-cut-card/g) ?? []).length).toBe(10);
    expect((cut.match(/<strong>Scope:<\/strong>/g) ?? []).length).toBe(10);
    for (const w of ["palmar crease to three finger widths from the elbow crease; 20 cm bandage", "10 (five sheets doubled over)", "15 cm bandage", "one-third of the circumference uncovered", "Add about 10%", "For review"]) expect(cut, w).toContain(w);
    expect(cut).not.toMatch(/<img\b|<svg\b/);
    const layers = guide.slice(guide.indexOf('data-testid="layer-table"'));
    expect(layers.indexOf("Clinical Procedures Manual for remote and rural practice")).toBeLessThan(layers.indexOf("United States sources"));
    expect(guide).toContain('id="cm-crutches"');
    expect(guide).toContain("Remote clinic method — Clinical Procedures Manual");
    expect((guide.match(/data-au-note/g) ?? []).length).toBe(11);
    expect((guide.match(/data-state-links/g) ?? []).length).toBe(2);
    expect(row("fx-distal-radius-adult")).toContain("sandwich slab");
    expect(row("fx-scaphoid-confirmed")).toContain("flagged for review");
  });
  it("shows a gallery of real dislocation photographs and X-rays, each stored, credited and never presented as a shared patient without a source", () => {
    type Img = { url: string; licence: string; author: string; source: string; change: string; pointer: string; width: number; height: number; file: string };
    const dx = JSON.parse(fs.readFileSync("scripts/emergency-dislocation-images.json", "utf8")) as Record<string, Img>;
    const start = guide.indexOf('data-testid="dislocation-gallery"');
    expect(start).toBeGreaterThan(guide.indexOf('id="dislocations"'));
    const sec = guide.slice(start, guide.indexOf('id="upper-matrix"'));
    expect(sec).toContain("AI-drafted, unreviewed. Not clinician approved.");
    expect(sec).not.toMatch(/<svg\b/);
    const figs = [...sec.matchAll(/<figure class="cast-photo" data-dx-image="([^"]+)" data-dx-kind="([^"]+)">([\s\S]*?)<\/figure>/g)];
    expect(figs.length).toBeGreaterThanOrEqual(38);
    expect(new Set(figs.map((f) => f[1])).size).toBe(figs.length);
    for (const [, key, kind, body] of figs) {
      const r = dx[key!]!;
      expect(r, key).toBeTruthy();
      expect(r.licence, key).toMatch(/^(Public domain|CC0|CC BY(-SA)? [234]\.[05])$/);
      expect(r.url, key).toMatch(/^\/__l5e\/assets-v1\//);
      expect(fs.existsSync(r.pointer), key).toBe(true);
      expect(r.source, key).toMatch(/^https:\/\/(commons\.wikimedia\.org\/wiki\/File:|pmc\.ncbi\.nlm\.nih\.gov\/articles\/PMC)/);
      expect(r.source + r.file, key).not.toMatch(/radiopaedia|PosteriorKneeDIsclocation|Lateral-knee-dislocation/i);
      expect(kind, key).toMatch(/^(X-ray|CT|CT and X-ray|Clinical photograph|Clinical photograph with inset X-ray)$/);
      expect(body, key).toContain(`src="${r.url}"`);
      expect(body, key).toMatch(/<em>Case [A-Z]{1,2}\b/);
      for (const w of ["Source: ", "Licence: ", "Original</a>", "Change made: "]) expect(body, key).toContain(w);
    }
    const group = (id: string) => sec.slice(sec.indexOf(`<article id="${id}"`), sec.indexOf("</article>", sec.indexOf(`<article id="${id}"`)));
    for (const [id, emg] of [["dx-shoulder-anterior", "EMG-192"], ["dx-shoulder-posterior", "EMG-192"], ["dx-shoulder-inferior", "EMG-192"], ["dx-ac-joint", "EMG-192"], ["dx-hip-native", "EMG-204"], ["dx-hip-prosthetic", "EMG-204"], ["dx-knee-true", "EMG-205"], ["dx-patella", "EMG-206"], ["dx-elbow", "EMG-209"], ["dx-wrist", "EMG-210"], ["dx-ankle", "EMG-207"], ["dx-finger-thumb", "EMG-210"], ["dx-toe", "EMG-210"], ["dx-tmj", "EMG-203"]] as const) {
      expect(group(id), id).toContain(`href="/emergency/${emg}"`);
      expect(sec, id).toContain(`href="#${id}"`);
    }
    expect(group("dx-knee-true")).toContain('data-photo-status="none"');
    expect(group("dx-knee-true")).not.toMatch(/<img\b/);
    expect(group("dx-knee-true")).toContain("https://commons.wikimedia.org/wiki/File:PosteriorKneeDIsclocation.jpg");
    expect(group("dx-patella")).toContain("Subluxation, not a full dislocation.");
    expect(group("dx-hip-native")).toMatch(/No verified reusable picture of an <strong>anterior<\/strong> native hip dislocation/);
    expect(group("dx-ankle")).toContain("No verified reusable picture of a subtalar dislocation");
    expect(group("dx-ac-joint")).toContain("earlier, unrelated injury");
    expect(group("dx-tmj")).toContain("chronic, not acute");
    expect(group("dx-finger-thumb")).toContain("not independently confirmed");
    for (const href of ["/guide/radiology-album", "/guide/radiology-interpretation", "/signs"]) expect(sec).toContain(`href="${href}"`);
    for (const id of ["EMG-192", "EMG-203", "EMG-204", "EMG-205", "EMG-206", "EMG-207", "EMG-208", "EMG-209", "EMG-210"]) {
      const link = load(id).crosslinks!.find((c) => c.href.startsWith("/guide/emergency-orthopaedic-care#dx-"));
      expect(link, id).toBeTruthy();
      expect(guide, id).toContain(`id="${link!.href.split("#")[1]}"`);
      expect(load(id).review, id).toBe("AI-drafted, unreviewed");
    }
  });
});
