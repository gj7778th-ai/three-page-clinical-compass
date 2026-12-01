/** Colour figures, warnings, key phrases and tests/imaging in static text so it scans easily (DOM only, browser-only). */
const NUM = String.raw`\b\d+(?:[.,]\d+)?(?:\s?(?:–|-|to)\s?\d+(?:[.,]\d+)?)?\s?(?:mg\/kg|mg|mcg|g\/L|g|mL|L\/min|L|mmol\/L|micromol\/L|U\/L|IU|units?|mmHg|bpm|%|°C|kg|cm|mm|hours?|hrs?|h|days?|weeks?|months?|years?|yrs?|min(?:utes)?)\b|≥\s?\d+(?:\.\d+)?|≤\s?\d+(?:\.\d+)?|[<>]\s?\d+(?:\.\d+)?`;
const WARN = String.raw`\b(?:red flags?|urgent(?:ly)?|emergency|immediately|000|avoid|contraindicated|do not|never|must not miss|not to be missed|life-threatening|sepsis|refer(?:ral)?)\b`;
const KEY = String.raw`\b(?:first[- ]line|second[- ]line|gold standard|diagnostic|investigation of choice|treatment of choice|most common|commonest|classic(?:ally)?|pathognomonic|hallmark)\b`;
export const TEST_TERMS = ["ECG", "FBC", "UEC", "EUC", "LFTs?", "CRP", "ESR", "HbA1c", "TSH", "eGFR", "ACR", "D-dimer", "troponin", "INR", "BNP", "NT-proBNP", "ferritin", "lipase", "urinalysis", "MSU", "MCS", "PCR", "serology", "blood cultures?", "biopsy", "spirometry", "audiometry", "EEG", "EMG", "nerve conduction studies", "echocardiogram", "echocardiography", "Holter", "CTCA", "CT(?: scan| brain| head| chest| abdomen| angiogram| KUB)?", "CTPA", "MRI", "MRA", "PET", "ultrasound", "Doppler", "X-ray", "CXR", "AXR", "DEXA", "mammogram", "mammography", "colonoscopy", "endoscopy", "gastroscopy", "ABG", "VBG", "ABI", "pulse oximetry"];
const TEST = String.raw`\b(?:${TEST_TERMS.join("|")})\b`;
export const HL = new RegExp(`(${NUM})|(${WARN})|(${KEY})|(${TEST})`, "gi");

export function classify(m: RegExpExecArray): string {
  return m[1] ? "hl-num" : m[2] ? "hl-warn" : m[3] ? "hl-key" : "hl-test";
}

export function highlight(root: HTMLElement) {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => {
    const e = n.parentElement;
    return !e || e.closest(".sheet-header,.sec-h,th,h1,h2,[class*=bg-sec-],[class*=bg-destructive],[class*=bg-primary],button,input,textarea,select,svg,.hl-num,.hl-warn,.hl-key,.hl-test,[data-nohl]") || !n.nodeValue?.trim() ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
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
