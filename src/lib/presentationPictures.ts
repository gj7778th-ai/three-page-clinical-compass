/** Atlas pictures copied onto specific presentation sheets, keyed by catalogue number (owner 12 Dec 2026). */
export type SheetPicture = { src: string; sign: string; caption: string };
const P = (src: string, sign: string): SheetPicture => ({ src, sign, caption: sign });
const RASH = [P("/__l5e/assets-v1/c7c10820-808c-4ba3-8d8d-80f73bb8de7d/d54f0d43c57a1946.jpg", "Red scaly rashes"), P("/__l5e/assets-v1/e843c689-459c-4c38-9972-c8cc346265dc/2826ea7b1a81371e.jpg", "Red non-scaly rashes")];
const VIRAL = [P("/__l5e/assets-v1/461e0b39-e085-4729-80ed-8f9a663bb5a2/308fd16bb15c1aa0.jpg", "Viral rashes – clinical features at a glance"), P("/__l5e/assets-v1/335099b3-760a-486c-be68-72750d01ebc6/1fd67db8d9bdc616.jpg", "Common viral skin diseases")];
const VISION_TESTS = [P("/__l5e/assets-v1/576dd2ae-8b17-401c-9c00-06674e3cb7e9/general-vision-tests.webp", "General vision tests – acuity, fields and core eye assessment")];
const SEMEN = [P("/__l5e/assets-v1/96b6c4a9-84ed-4156-b2e8-f62a8768e5fc/semen-analysis.webp", "Semen analysis – normal values and abnormal findings")];
export const PRESENTATION_PICTURES: Record<number, SheetPicture[]> = {
  241: [...RASH, ...VIRAL], 242: [...RASH, ...VIRAL], 498: [...RASH, ...VIRAL], 1831: [...VIRAL, ...RASH], 2082: [...VIRAL, ...RASH], 2682: VIRAL,
  3132: [P("/__l5e/assets-v1/e86d256b-593d-48a4-9f1b-8bc50ab20e79/erythemas-clinical-patterns.webp", "Erythemas – key clinical patterns, causes and differentiation"), P("/__l5e/assets-v1/862f7f33-4c82-4a1f-a4a5-46479b46419f/Erythemas.png", "Erythemas"), P("/__l5e/assets-v1/3a66ba8a-3a29-4348-b2ea-60057b0b578e/2d9e14bbbbc9053c.jpg", "Seven clinical erythema patterns")],
  3133: [P("/__l5e/assets-v1/9fdbef62-4932-4ea8-90ea-7977eac62747/Lichenoid_Disorders.png", "Lichenoid disorders"), P("/__l5e/assets-v1/6f690f97-56a5-4ee3-a306-57a8417e1de1/2f26e755f7f17857.jpg", "Lichenoid disorders atlas")],
  3134: [P("/__l5e/assets-v1/a3fd6c14-0ace-4213-9eaa-2461160b36c3/Keratoses.png", "Keratoses"), P("/__l5e/assets-v1/6beb5aeb-3aa6-4ee7-9629-f207ee52ebf6/924456c685030891.jpg", "Keratoacanthoma dermoscopy")],
  3135: [P("/__l5e/assets-v1/742066d2-885b-460a-86ef-b8a5e4329061/948574ddeb6d0983.jpg", "Facial skin tumours"), P("/__l5e/assets-v1/4a7feba0-1729-4236-8d0d-a9f3aa7aa04a/b8476410c19f303c.jpg", "Facial skin diseases"), P("/__l5e/assets-v1/c4f50762-6109-4751-aa1a-22bee257a1d4/1e5d01e670addd76.jpg", "20 common skin lumps"), P("/__l5e/assets-v1/4f07b53a-5656-4616-9852-336d5fb4dedc/c4338a04a4e962bf.jpg", "Tumours of pilosebaceous structures and appendages")],
  845: [P("/__l5e/assets-v1/7592d8c7-245f-4bc8-92ee-0f53868adc48/shingles-chest-dermatome.jpg", "Herpes zoster (shingles) – grouped vesicles in a chest dermatome (Preston Hunt, CC BY 3.0, Wikimedia Commons)")],
  251: VISION_TESTS,  252: VISION_TESTS,  253: VISION_TESTS,  260: VISION_TESTS,  261: VISION_TESTS,  2914: VISION_TESTS,  2915: VISION_TESTS,  3054: VISION_TESTS,  482: SEMEN,  1251: SEMEN,  1253: SEMEN,  1256: SEMEN,  1261: SEMEN,
};
export const picturesFor = (id: string | number | undefined) => PRESENTATION_PICTURES[Number(id)] ?? [];

import LINKS from "@/data/refs/plate-links.json";
/** Automatic links from scripts/match-plates.mjs (owner 15 Dec 2026); owner removes one via content_overrides kind "plate-link", key "<n>:<sha256>". */
export type AutoPicture = { sha256: string; url: string; title: string; section: "examination" | "investigations"; word: string };
export const PLATE_LINKS = LINKS as Record<string, AutoPicture[]>;
/** Existing P56 posters now belong to GP Aids; retain assignment metadata and stable image URLs. */
const ASTHMA_TOOL_IDS = new Set([
  "2590d2c833759f29a29eebbda732251bacb30fbbc98193e7686486440757e36e",
  "422add7898e8623012725474886fe1a966aae9e6b121309b7829903f1a171e9a",
  "42e733ef61dc47489999cecc661a3367f6f76b94d39e82ba5b24eec7062d8dd5",
]);
export const ASTHMA_TOOL_POSTERS = (PLATE_LINKS["62"] ?? []).filter((p) => ASTHMA_TOOL_IDS.has(p.sha256));
export const plateLinkKey = (n: string | number, sha: string) => `${Number(n)}:${sha}`;
export function asthmaToolPosters(removed: Set<string>): AutoPicture[] {
  return ASTHMA_TOOL_POSTERS.filter((p) => !removed.has(plateLinkKey(62, p.sha256)));
}
/** Owner (24 Dec 2026): presentation sheets carry no posters or large infographic plates, only ordinary small pictures. */
export const isPosterTitle = (title: string) => /poster|infographic|\bguide\b|\batlas\b|\bapproach\b|at a glance|summary card|differential diagnos|quick.reference|overview|comprehensive|management|action plan|toolkit|flowchart|\bGP\b/i.test(title);
export function autoPicturesFor(id: string | number | undefined, removed: Set<string>, section: AutoPicture["section"]): SheetPicture[] {
  const have = new Set(picturesFor(id).map((x) => x.src));
  return (PLATE_LINKS[String(Number(id))] ?? []).filter((a) => a.section === section && !isPosterTitle(a.title) && !isFunctionalMedicinePicture(a.title) && !(Number(id) === 62 && ASTHMA_TOOL_IDS.has(a.sha256)) && !have.has(a.url) && !removed.has(plateLinkKey(id ?? 0, a.sha256))).map((a) => ({ src: a.url, sign: a.title, caption: a.title }));
}
/** Conceptual functional-medicine diagrams belong in their chapter, not as exam findings. */
export function isFunctionalMedicinePicture(title: string): boolean {
  return /\bfunctional medicine\b|\bgut[–— -]brain\b|\bmycotoxins?\b|\b(?:health|balance|relationships) (?:branch|root)\b|\bsleep disruption to health risks\b|\bstress management - from stress to disease\b|\bnutrition to disease\b/i.test(title);
}

/** Breathlessness sheets (owner, 24 Dec 2026), hand-checked: the physical signs section opens with the respiratory and cardiovascular examination-findings plates; general approach posters move to the decision pathway. */
export const BREATHLESS_SHEETS: ReadonlySet<number> = new Set([39, 40, 41, 60, 61, 64, 1839, 1986, 2514, 2780, 2835, 2836, 2839, 2866]);
export const isApproachPoster = (title: string) => /\bapproach\b|\bguide\b|differential diagnos/i.test(title);
/** Owner (24 Dec 2026): these plates count as posters, so presentation sheets show none; they remain in the Physical Examination chapter. */
export function examFindingPlates(_id: string | number | undefined): SheetPicture[] {
  return [];
}
