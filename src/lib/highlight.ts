/** Colour figures, warnings, key phrases and tests/imaging in static text so it scans easily (DOM only, browser-only). */
const NUM = String.raw`\b\d+(?:[.,]\d+)?(?:\s?(?:–|-|to)\s?\d+(?:[.,]\d+)?)?\s?(?:mg\/kg|mg|mcg|g\/L|g|mL|L\/min|L|mmol\/L|micromol\/L|U\/L|IU|units?|mmHg|bpm|%|°C|kg|cm|mm|hours?|hrs?|h|days?|weeks?|months?|years?|yrs?|min(?:utes)?)\b|≥\s?\d+(?:\.\d+)?|≤\s?\d+(?:\.\d+)?|[<>]\s?\d+(?:\.\d+)?`;
const WARN = String.raw`\b(?:red flags?|urgent(?:ly)?|emergency|immediately|000|avoid|contraindicated|do not|never|must not miss|not to be missed|life-threatening|sepsis|refer(?:ral)?)\b`;
const KEY = String.raw`\b(?:first[- ]line|second[- ]line|gold standard|diagnostic|investigation of choice|treatment of choice|most common|commonest|classic(?:ally)?|pathognomonic|hallmark|shared decision[- ]making|safety[- ]net(?:ting)?|informed consent|confidentiality|capacity|bladder training|pelvic floor|follow[- ]up|risk factors?|monitoring|prevention)\b`;
export const TEST_TERMS = ["ECG", "FBC", "UEC", "EUC", "LFTs?", "CRP", "ESR", "HbA1c", "TSH", "eGFR", "ACR", "D-dimer", "troponin", "INR", "BNP", "NT-proBNP", "ferritin", "lipase", "urinalysis", "MSU", "MCS", "PCR", "serology", "blood cultures?", "biopsy", "spirometry", "audiometry", "EEG", "EMG", "nerve conduction studies", "echocardiogram", "echocardiography", "Holter", "CTCA", "CT(?: scan| brain| head| chest| abdomen| angiogram| KUB)?", "CTPA", "MRI", "MRA", "PET", "ultrasound", "Doppler", "X-ray", "CXR", "AXR", "DEXA", "mammogram", "mammography", "colonoscopy", "endoscopy", "gastroscopy", "ABG", "VBG", "ABI", "pulse oximetry"];
const TEST = String.raw`\b(?:${TEST_TERMS.join("|")})\b`;
/** Complete multiword names come first so the whole name is coloured, never a fragment. */
const FULL_NAMES = "Guillain[–-]Barr[eé] syndrome|polycystic ovar(?:y|ian) syndrome|carpal tunnel syndrome|cubital tunnel syndrome|tarsal tunnel syndrome|Horner(?:'s|’s)? syndrome|(?:bilateral |unilateral )?optic neuritis|irritable bowel syndrome|acute coronary syndrome|nephrotic syndrome|nephritic syndrome|Cushing(?:'s|’s)? syndrome|restless legs syndrome|chronic fatigue syndrome|metabolic syndrome|Down syndrome|Turner syndrome|Marfan syndrome|cauda equina syndrome|compartment syndrome|serotonin syndrome|toxic shock syndrome|tension[- ]type headache|cluster headache|temporal arteritis|giant cell arteritis|biliary colic|renal colic|renal calcul(?:i|us)|Bell(?:'s|’s)? palsy|Parkinson(?:'s|’s)? disease|Crohn(?:'s|’s)? disease|Graves(?:'|’)? disease|Addison(?:'s|’s)? disease|Paget(?:'s|’s)? disease|M[eé]ni[eè]re(?:'s|’s)? disease|coeliac disease|inflammatory bowel disease|peptic ulcer disease|ischaemic heart disease|peripheral vascular disease|(?:breast|lung|bowel|colorectal|prostate|cervical|ovarian|endometrial|pancreatic|gastric|oesophageal|bladder|kidney|thyroid|skin|testicular|liver) cancer|(?:type 1|type 2|gestational) diabetes(?: mellitus)?|(?:community-acquired|aspiration) pneumonia|(?:iron deficiency|pernicious|haemolytic) anaemia|subarachnoid haemorrhage|subdural haematoma|intraocular pressure";
const CONDITION = String.raw`\b(?:${FULL_NAMES}|asthma|COPD|diabetes(?: mellitus)?|hypoglycaemia|hyperglycaemia|hypertension|hypotension|anaemia|iron deficiency|pneumonia|heart failure|atrial fibrillation|arrhythmia|myocardial infarction|pulmonary embolism|deep vein thrombosis|stroke|TIA|migraine|epilepsy|hypothyroidism|hyperthyroidism|renal impairment|chronic kidney disease|urinary tract infection|meningitis|appendicitis|ectopic pregnancy|malignancy|cancer|fracture|dislocation|osteoarthritis|rheumatoid arthritis|dementia|depression|anxiety disorder|delirium|anaphylaxis)\b`;
const ACTION = String.raw`\b(?:reassess|review|monitor|repeat testing|recheck|reassurance|hydration|vaccination|immunisation|screening|lifestyle modification|exercise|smoking cessation|physiotherapy|counselling|shared decision making)\b`;


export function classify(m: RegExpExecArray): string {
  return m[1] ? "hl-num" : m[2] ? "hl-warn" : m[3] ? "hl-key" : m[4] ? "hl-test" : m[5] ? "hl-condition" : m[6] ? "hl-action" : "hl-symptom";
}

import { expandAbbreviations } from "./abbreviations";

export function highlight(root: HTMLElement) {
  expandAbbreviations(root);
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => {
    const e = n.parentElement;
    return !e || e.closest(".sheet-header,.sec-h,th,h1,h2,[class*=bg-sec-],[class*=bg-destructive],[class*=bg-primary],button,input,textarea,select,svg,.hl-num,.hl-warn,.hl-key,.hl-test,.hl-symptom,.hl-condition,.hl-action,[data-nohl],[contenteditable=true]") || !n.nodeValue?.trim() ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
  } });
  const nodes: Text[] = [];
  while (w.nextNode()) nodes.push(w.currentNode as Text);
  for (const t of nodes) {
    const v = t.nodeValue!; HL.lastIndex = 0;
    if (!HL.test(v)) continue;
    HL.lastIndex = 0;
    const frag = document.createDocumentFragment(); let last = 0; let m: RegExpExecArray | null;
    while ((m = HL.exec(v))) {
      if (!m[0]) { HL.lastIndex++; continue; }
      if (m.index > last) frag.append(v.slice(last, m.index));
      const s = document.createElement("span");
      s.className = classify(m); s.textContent = m[0]; frag.append(s);
      last = m.index + m[0].length;
    }
    if (last < v.length) frag.append(v.slice(last));
    t.replaceWith(frag);
  }
}

/** Symptom or sign keyword in a presentation title, for bold colour in chapter indexes. Returns [before, keyword, after]; keyword "" when none. */
const SYMPTOM = /\b(?:chest pain|pain in (?:my |the )?\w+|painful|pain|ache|aches|aching|headaches?|migraine|cough(?:ing)?|short of breath|breathless(?:ness)?|wheez\w*|noisy breathing|breathing very fast|vomit\w*|nausea|diarrhoea|constipat\w*|bloat\w*|dizz\w*|vertigo|faint\w*|blackouts?|collapse\w*|bleed\w*|blood in \w+|lump in (?:the )?\w+|loss of \w+|difficulty \w+|trouble \w+|discharge|swollen|swelling|lumps?|rash\w*|itch\w*|fevers?|temperature|tired\w*|fatigue|exhaust\w*|night sweats|sweat\w*|appetite|weight loss|losing weight|weight gain|hearing|deaf\w*|tinnitus|memory loss|confusion|confused|forgetful\w*|flashes of light|floaters|blurred vision|vision|red eyes?|palpitations|heart racing|numb(?:ness)?|tingl\w*|pins and needles|weak\w*|tremor|shak\w*|seizures?|fits?|cramps?|stiff\w*|limp\w*|bruis\w*|jaundice|yellow skin|hoarse\w*|sore throat|ulcers?|sores?|hair loss|insomnia|can't sleep|snor\w*|anxious|anxiety|low mood|depress\w*|panic|hallucinat\w*|incontinen\w*|urinat\w*|wee(?:ing|s)?|burning|periods?|lump|nosebleeds?|blocked nose|earache|stroke|TIA|wounds?|burns?|bites?|stings?|high blood pressure|blood pressure|blood sugar|cholesterol|withdrawal symptoms|psychological distress|autism|dependence)\b/i;
export const HL = new RegExp(`(${NUM})|(${WARN})|(${KEY})|(${TEST})|(${CONDITION})|(${ACTION})|(${SYMPTOM.source})`, "gi");
export function titleKeyword(title: string): [string, string, string] {
  const m = SYMPTOM.exec(title);
  if (m) {
    let end = m.index + m[0].length;
    // An adjective keyword ("painful", "swollen") takes the body part after it: "painful tongue".
    const next = /^(?:painful|swollen|sore|itch\w*|numb|weak|stiff\w*|red|burning|bleeding|blocked)$/i.test(m[0]) ? /^\s+(?:my |the |a |an )?([A-Za-z][A-Za-z'’-]+)/.exec(title.slice(end)) : null;
    if (next && !STOP.has(next[1]!.toLowerCase())) end += next[0].length;
    return [title.slice(0, m.index), title.slice(m.index, end), title.slice(end)];
  }
  // Fallback: the first run of up to three meaningful words, so every topic shows a coloured key word.
  const re = /[A-Za-z][A-Za-z'’-]*/g; let r: RegExpExecArray | null; let start = -1; let end = -1; let n = 0;
  while ((r = re.exec(title))) {
    if (STOP.has(r[0].toLowerCase())) { if (start >= 0) break; continue; }
    if (start < 0) start = r.index;
    end = r.index + r[0].length;
    if (++n === 3) break;
  }
  if (start < 0) return [title, "", ""];
  return [title.slice(0, start), title.slice(start, end), title.slice(end)];
}

const STOP = new Set("doctor dr i i'm im i’m my me mine we our us he she his her him they their them it its it's this that these those a an the and or of in on at to for with without from about after before by is am are was were be been being have has had having do does did can can't cannot could will would should may might must not no so very really just keep keeps kept getting get gets got feel feels feeling felt think thinks worried worry concerned need needs want wants like some something any all much many more since when what why how who which there here baby child son daughter mum mother dad father husband wife partner patient person man woman boy girl year years old new again still too also request requesting requested asking ask asks wanting help advice check checkup review reviewing follow up follow-up appointment visit come came came in see seeing seen told says said going go went problem problems issue issues question questions about worried form letter note management managing".split(" "));
