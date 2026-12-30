import acanthosis from "@/assets/signs/acanthosis-nigricans.png";
import conjunctivalPallor from "@/assets/signs/conjunctival-pallor.png";
import erythemaNodosum from "@/assets/signs/erythema-nodosum.png";
import fingerClubbing from "@/assets/signs/finger-clubbing.png";
import gottronPapules from "@/assets/signs/gottron-papules.png";
import heberdenNodes from "@/assets/signs/heberden-nodes.png";
import heliotropeRash from "@/assets/signs/heliotrope-rash.png";
import impetigoCrusting from "@/assets/signs/impetigo-crusting.png";
import janewayLesions from "@/assets/signs/janeway-lesions.png";
import kayserFleischerRing from "@/assets/signs/kayser-fleischer-ring.png";
import koilonychia from "@/assets/signs/koilonychia.png";
import malarRash from "@/assets/signs/malar-rash.png";
import oslerNode from "@/assets/signs/osler-node.png";
import palmarErythema from "@/assets/signs/palmar-erythema.png";
import roseSpots from "@/assets/signs/rose-spots.png";
import scleralIcterus from "@/assets/signs/scleral-icterus.png";
import spiderNaevus from "@/assets/signs/spider-naevus.png";
import splinterHaemorrhages from "@/assets/signs/splinter-haemorrhages.png";
import targetLesions from "@/assets/signs/target-lesions.png";
import xanthelasma from "@/assets/signs/xanthelasma.png";

export interface SignImage {
  /** The sign name shown as the picture caption. */
  sign: string;
  /** Lowercase words that, if found in an exam finding, pull this picture in. */
  keywords: string[];
  src: string;
  caption: string;
}

/** Illustrative teaching pictures (AI-generated, not patient photographs). */
export const SIGN_IMAGES: SignImage[] = [
  {
    sign: "Splinter haemorrhages",
    keywords: ["splinter haemorrh", "splinter hemorrh"],
    src: splinterHaemorrhages,
    caption: "Splinter haemorrhages — thin red-brown longitudinal streaks under the nail plate. Endocarditis, vasculitis, trauma.",
  },
  {
    sign: "Osler nodes",
    keywords: ["osler"],
    src: oslerNode,
    caption: "Osler nodes — tender, raised nodules on the finger pads. Associated with infective endocarditis; not diagnostic in isolation.",
  },
  {
    sign: "Janeway lesions",
    keywords: ["janeway"],
    src: janewayLesions,
    caption: "Janeway lesions — painless flat red-purple macules on the palms and soles. Associated with infective endocarditis; not diagnostic in isolation.",
  },
  {
    sign: "Finger clubbing",
    keywords: ["clubbing", "schamroth", "lovibond"],
    src: fingerClubbing,
    caption: "Finger clubbing — increased nail-fold angle (often >180°), loss of the Schamroth window with bulbous fingertips. Lung cancer, suppuration, cyanotic heart disease, IBD, liver disease.",
  },
  {
    sign: "Conjunctival pallor",
    keywords: ["conjunctival pallor", "conjunctival pail", "pallor of the conj"],
    src: conjunctivalPallor,
    caption: "Conjunctival pallor — pale lower palpebral conjunctiva. Suggests anaemia; confirm anaemia with FBC; investigate the cause, including iron studies when indicated.",
  },
  {
    sign: "Scleral icterus",
    keywords: ["scleral icter", "icterus", "jaundice", "yellow scler"],
    src: scleralIcterus,
    caption: "Scleral icterus — yellow staining of the sclera, usually visible once bilirubin exceeds ~35 µmol/L.",
  },
  {
    sign: "Acanthosis nigricans",
    keywords: ["acanthosis"],
    src: acanthosis,
    caption: "Acanthosis nigricans — velvety grey-brown plaques in the neck and axillae. Insulin resistance, type 2 diabetes, PCOS, rarely malignancy.",
  },
  {
    sign: "Rose spots",
    keywords: ["rose spot"],
    src: roseSpots,
    caption: "Rose spots — blanching pink macules on the trunk in enteric (typhoid) fever.",
  },
  {
    sign: "Xanthelasma",
    keywords: ["xanthelasma"],
    src: xanthelasma,
    caption: "Xanthelasma — yellow lipid plaques on the eyelids. Check lipids; tendon xanthomas suggest familial hypercholesterolaemia.",
  },
  {
    sign: "Spider naevus",
    keywords: ["spider naev", "spider angioma", "spider naevus"],
    src: spiderNaevus,
    caption: "Spider naevus — central arteriole with radiating vessels that blanch and refill from the centre. Chronic liver disease, pregnancy, oestrogens.",
  },
  {
    sign: "Palmar erythema",
    keywords: ["palmar eryth"],
    src: palmarErythema,
    caption: "Palmar erythema — redness of the thenar and hypothenar eminences. Liver disease, pregnancy, thyrotoxicosis, polycythaemia.",
  },
  {
    sign: "Koilonychia",
    keywords: ["koilonychia", "spoon nail"],
    src: koilonychia,
    caption: "Koilonychia — spoon-shaped nails with upturned edges. Classic for iron deficiency anaemia.",
  },
  {
    sign: "Gottron papules",
    keywords: ["gottron"],
    src: gottronPapules,
    caption: "Gottron papules — violaceous scaly papules over the knuckles. Highly characteristic of dermatomyositis; assess for muscle weakness and systemic involvement.",
  },
  {
    sign: "Heliotrope rash",
    keywords: ["heliotrope"],
    src: heliotropeRash,
    caption: "Heliotrope rash — violet swelling of the upper eyelids. Dermatomyositis.",
  },
  {
    sign: "Malar (butterfly) rash",
    keywords: ["malar", "butterfly rash"],
    src: malarRash,
    caption: "Malar butterfly rash — symmetric cheek and nasal-bridge erythema sparing the nasolabial folds. Systemic lupus erythematosus.",
  },
  {
    sign: "Erythema nodosum",
    keywords: ["erythema nodosum"],
    src: erythemaNodosum,
    caption: "Erythema nodosum — tender red nodules on the shins. Streptococcal infection, sarcoidosis, IBD, drugs, TB.",
  },
  {
    sign: "Heberden / Bouchard nodes",
    keywords: ["heberden", "bouchard"],
    src: heberdenNodes,
    caption: "Heberden nodes (DIP) and Bouchard nodes (PIP) — bony swellings of osteoarthritis.",
  },
  {
    sign: "Kayser-Fleischer ring",
    keywords: ["kayser"],
    src: kayserFleischerRing,
    caption: "Kayser-Fleischer ring — copper ring at the corneal limbus on slit lamp. Wilson disease.",
  },
  {
    sign: "Target lesions",
    keywords: ["target lesion", "erythema multiforme"],
    src: targetLesions,
    caption: "Target lesions — dusky centre, pale ring, outer red ring. Erythema multiforme, commonly triggered by HSV; distinguish from atypical targets with mucosal erosions or skin pain requiring urgent assessment.",
  },
  {
    sign: "Honey-coloured crusting",
    keywords: ["honey-coloured", "honey colored", "impetigo", "meliceric"],
    src: impetigoCrusting,
    caption: "Honey-coloured crusting — non-bullous impetigo, usually Staphylococcus aureus or streptococcal.",
  },
];

/**
 * Match a free-text exam finding to its teaching picture.
 * Returns each picture once, even if several findings point to it.
 */
/** Keywords start a word; single complete words must also end one ("malar" never matches "malaria"), and Osler nodes never match Osler–Weber–Rendu. */
const STEMS = /(?:haemorrh|hemorrh|pail|icter|xanthom|naev|eryth)$/;
const keywordCache = new Map<string, RegExp>();
function signKeyword(k: string): RegExp {
  let re = keywordCache.get(k);
  if (!re) {
    const body = k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const tail = STEMS.test(k) ? "" : k === "osler" ? "(?![\\p{L}\\p{N}])(?![\\s–-]*weber)" : "(?![\\p{L}\\p{N}])";
    re = new RegExp(`(?<![\\p{L}\\p{N}])${body}${k === "clubbing" || k === "spoon nail" || k === "rose spot" || k === "target lesion" ? "\\w*" : ""}${tail}`, "iu");
    keywordCache.set(k, re);
  }
  return re;
}
export function findSignImages(text: string): SignImage | undefined {
  const t = (text || "").toLowerCase();
  if (!t.trim()) return undefined;
  return SIGN_IMAGES.find((s) => s.keywords.some((k) => signKeyword(k).test(t)));
}

/** Match a list of findings, de-duplicated by picture. */
export function findSignImagesFor(texts: string[]): SignImage[] {
  const seen = new Set<string>();
  const out: SignImage[] = [];
  for (const t of texts) {
    for (const hit of SIGN_IMAGES) {
      if (!seen.has(hit.src) && hit.keywords.some((k) => signKeyword(k).test(t || ""))) {
        seen.add(hit.src);
        out.push(hit);
      }
    }
  }
  return out;
}
