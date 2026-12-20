/** Master-template keyword colours (owner palette, 18 Dec 2026): runs after the shared highlighter and adds the categories it lacks. DOM only. */
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const alt = (list: string[]) => [...new Set(list.map((s) => s.trim()).filter((s) => s.length > 3))].sort((a, b) => b.length - a.length).map(esc).join("|");

const IMAGING = ["CT pulmonary angiography", "CT pulmonary angiogram", "computed tomography pulmonary angiogram", "CT coronary angiography", "CT aortogram", "CTPA", "CTCA", "chest radiograph", "chest X-ray", "erect chest X-ray", "CXR", "transthoracic echocardiography", "echocardiography", "echocardiogram", "ultrasound", "MRI", "angiography", "X-ray", "radiograph"];
const DESCRIPTIVE = ["tearing", "ripping", "throbbing", "stabbing", "sharp", "dull", "aching", "crushing", "heavy", "tight", "tightness", "squeezing", "pressure-like", "pressure", "colicky", "pulsatile", "radiating", "radiates", "migrating", "progressive", "intermittent", "persistent", "constant", "fluctuating", "episodic", "pleuritic", "positional", "exertional", "nocturnal", "unilateral", "bilateral", "symmetrical", "asymmetrical", "painless", "tender", "fluctuant", "indurated", "non-blanching", "blanching", "scaly", "vesicular", "ulcerated", "friable", "sudden", "abrupt", "band-like", "retrosternal", "localised", "reproducible"];
const ANATOMY = ["jaw", "neck", "left arm", "arms", "shoulder blades", "epigastrium", "chest wall", "sternum", "breastbone", "costochondral junctions", "intercostal spaces", "calves", "calf", "mediastinum", "aorta", "aortic root", "pericardium", "pleura", "trachea", "apex beat", "jugular venous pressure", "coronary arteries", "right ventricle", "left ventricle", "mitral valve", "aortic valve", "median nerve", "oesophagus", "gallbladder", "thoracic spine", "dermatome"];
const ABNORMAL = ["ST-elevation", "ST elevation", "ST-depression", "ST depression", "T-wave inversions?", "PR-segment depression", "S1Q3T3", "elevated", "raised", "markedly elevated", "widened", "absent breath sounds", "hyper-resonance", "friction rub", "filling defect", "pulse deficit", "tracheal deviation", "hypoxaemia", "tachycardia", "bradycardia", "tachypnoea", "diaphoresis", "pallor", "positive", "abnormal", "dynamic", "new murmur", "crackles", "wheeze"];
const NORMAL = ["normal", "sinus rhythm", "isoelectric", "within normal limits", "negative", "symmetric", "vesicular breath sounds"];
const CAUTION = ["caution", "cautions", "with care", "reduce dose", "dose-reduced", "dose reduction", "adjust dose", "withhold", "review need", "verify", "confirm"];
const REFER = ["cardiology", "cardiologist", "emergency department", "respiratory physician", "gastroenterologist", "hospital", "specialist", "cardiac rehabilitation", "ambulance", "transfer"];
const DRUG_CLASSES = ["antiplatelets?", "anticoagulants?", "nitrates?", "beta-blockers?", "calcium channel blockers?", "statins?", "opioids?", "anti-inflammator(?:y|ies)", "proton pump inhibitors?", "ACE inhibitors?", "angiotensin receptor blockers?", "phosphodiesterase-5 inhibitors?", "corticosteroids?"];

export type ClinicalTerms = { conditions?: string[]; drugs?: string[] };
const CLASSES = ["hl-condition", "hl-drug", "hl-imaging", "hl-abn", "hl-normal", "hl-desc", "hl-anat", "hl-caution", "hl-refer"] as const;

/** Condition names as they appear in sheet data: no brackets, split on "or" and "/". */
export function termsFromNames(names: string[]): string[] {
  // The complete name is offered first (the pattern prefers the longest), then its alternatives, so a whole name is coloured rather than a fragment.
  const clean = (x: string) => x.replace(/\([^)]*\)/g, " ").replace(/\s+/g, " ").trim();
  return names.flatMap((n) => { const whole = clean(n); const parts = whole.split(/\s+or\s+|\s*\/\s*/i).map((x) => x.replace(/^(acute|severe|massive|thoracic)\s+/i, "").trim()); return [whole, ...parts]; }).filter((x) => x.length > 4 && x.split(" ").length <= 7);
}

export function clinicalPattern(terms: ClinicalTerms = {}): RegExp {
  const cond = alt([...(terms.conditions ?? []), "acute coronary syndrome", "myocardial infarction", "STEMI", "NSTE-ACS", "unstable angina", "stable angina", "angina", "aortic dissection", "pulmonary embolism", "pneumothorax", "pericarditis", "costochondritis"]);
  const drug = alt(terms.drugs ?? []);
  const b = (s: string) => `(?<![A-Za-z-])(?:${s})(?![A-Za-z])`;
  // Drug classes are not escaped (they carry plural patterns), so they are appended after the escaped names.
  const drugGroup = [drug, DRUG_CLASSES.join("|")].filter(Boolean).join("|");
  return new RegExp([cond, drugGroup, alt(IMAGING), ABNORMAL.join("|"), alt(NORMAL), alt(DESCRIPTIVE), alt(ANATOMY), alt(CAUTION), alt(REFER)].map((g) => `(${b(g)})`).join("|"), "gi");
}
export function classifyClinical(text: string, terms: ClinicalTerms = {}): string | null {
  const re = clinicalPattern(terms); const m = re.exec(text);
  if (!m || m[0].length !== text.length) return null;
  const i = m.slice(1).findIndex((g) => g !== undefined);
  return CLASSES[i] ?? null;
}

const IMAGING_RE = new RegExp(`^(?:${alt(IMAGING)}|CT(?: scan| chest| angiogram)?|PET|DEXA|mammogra\\w+|Doppler|AXR)$`, "i");
export function highlightClinical(root: HTMLElement, terms: ClinicalTerms = {}) {
  const re = clinicalPattern(terms);
  for (const s of root.querySelectorAll<HTMLElement>(".hl-test:not(.hl-imaging)")) if (IMAGING_RE.test(s.textContent ?? "")) s.classList.add("hl-imaging");
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => {
    const e = n.parentElement;
    return !e || !n.nodeValue?.trim() || e.closest(".sec-h,th,h1,h2,button,svg,nav,[data-nohl],[class*='hl-'],[contenteditable=true],.sheet-banner") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
  } });
  const nodes: Text[] = [];
  while (w.nextNode()) nodes.push(w.currentNode as Text);
  for (const t of nodes) {
    const v = t.nodeValue ?? ""; re.lastIndex = 0;
    let m: RegExpExecArray | null; let last = 0; let frag: DocumentFragment | null = null;
    while ((m = re.exec(v))) {
      if (!m[0]) { re.lastIndex++; continue; }
      frag ??= document.createDocumentFragment();
      if (m.index > last) frag.append(v.slice(last, m.index));
      const s = document.createElement("span");
      s.className = CLASSES[m.slice(1).findIndex((g) => g !== undefined)] ?? "hl-key"; s.textContent = m[0]; frag.append(s);
      last = m.index + m[0].length;
    }
    if (!frag) continue;
    if (last < v.length) frag.append(v.slice(last));
    t.replaceWith(frag);
  }
}
