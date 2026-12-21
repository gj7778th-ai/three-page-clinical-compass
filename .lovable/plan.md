# Fill the missing parts of CBD, SOO and SAMP stations, and add device brand names

## What I found (checked in the project today)

Exam stations

| Bank | Cases | Top Materials panel | Prompts |
|---|---|---|---|
| CBD | 174 cases, 653 tasks | Empty on every case. Only 17 tasks in 5 cases hold any material, and it shows under the task only | 1 written prompt per task, then 2 general ones |
| PESCI (same player as CBD) | 100 cases, 444 tasks | Empty on every case. 22 tasks in 15 cases hold material | Same as CBD |
| SOO | 450 | Empty on every case | 373 have 3 written prompts; 77 have fewer and are padded with general ones |
| SAMP | 450 | Empty on every case | None written; all 450 show the same 3 general lines |

Device brand names: not added across the book. Only the rule was saved, and the sheet layout was changed so it no longer strips a device brand that is already written. Counts of sheets that currently name a device: Turbuhaler 14, Respimat 11, Accuhaler 10, Ellipta 7, EpiPen 7, Caverject 6, Zoladex 5, FreeStyle 2, Breezhaler 1, SoloStar 1, NovoRapid 1. Implanon, Symbicort, Ventolin, Lantus, Mirena (presentations), Kyleena, Anapen and Dexcom appear on none, although 279 sheets mention inhaled medicines, 54 insulin and 86 implants or hormone devices.

## Part A. Exam stations

1. Top Materials panel, every CBD, PESCI, SOO and SAMP case
   - Filled only from what the case already contains, sorted under plain headings: Patient record, Observations, Current medicines and allergies, Test results, Imaging and ECG, Documents or forms.
   - CBD and PESCI: facts from the case text at the start; each task's own material joins the panel when that task is reached, so an evolving case is not given away early.
   - SOO: taken from the CCE, OSCE or CBD case it was adapted from, limited to what a candidate may see before the consultation; later findings appear after submission.
   - SAMP: results, observations and medicines stated in the case, plus any matched picture exhibit.
   - A heading with nothing in the case is left out. If a case truly has no results or documents, the panel shows its patient record and says so in one line. Nothing is invented.
   - Examiner notes, role-player script, diagnosis and marking points stay hidden until submission or examiner mode, as now.

2. Three cascading prompts, tied to the checklist
   - Built for each task from that case's own marking points, without stating the answer:
     - Prompt 1, open nudge naming the area missed (history, examination, tests, treatment, follow-up).
     - Prompt 2, narrower pointer within that area.
     - Prompt 3, safety or escalation cue when the case has a critical point; otherwise a closing check.
   - A written prompt already in the case is kept as Prompt 1.
   - The Prompt button is flagged when the typed answer misses a checklist point (same detection the CCE, OSCE and StAMPS player already uses). Prompt 2 opens only after 1, and 3 only after 2.
   - College format respected: CBD and PESCI use examiner prompts; SOO prompts are worded as patient cues; SAMP is a written paper, so its prompts are labelled study hints and do not alter the key or score.

3. Checks
   - Count report: cases with a filled Materials panel and with three case-based prompts, per bank, before and after.
   - Tests that no prompt or material contains the case title, diagnosis or a marking point word for word.
   - Screen check on desktop and phone for one case of each type, before and after submission.

## Part B. Device brand names (inhalers, implants, insulin and other device products)

1. One reference list of device products: generic name, device name, Australian brand name, covering asthma and COPD inhalers and spacers, contraceptive and hormone implants and intrauterine devices, goserelin and similar implants, insulin pens and pumps, glucose sensors, adrenaline autoinjectors, glucagon, naloxone nasal spray, alprostadil injection.
2. Each entry checked against a current Australian source (PBS schedule, TGA register, National Asthma Council inhaler chart, Australian Diabetes Society) with the source and date recorded. Any entry I cannot confirm is left out and listed for you.
3. Shown beside the generic name in the medicine tables of presentations and articles, for example "budesonide + formoterol (Symbicort Turbuhaler)". Ordinary tablets and other non-device medicines stay generic only.
4. Report listing which sheets gained brand names and how many.

## Not touched
Original case wording, answers, scores, timers, case numbers, the 25 picture exhibits, Part 4 and Part 5. Nothing is published.

## Technical details
- New deterministic script `scripts/build-station-materials.mjs` (dry run default) writes `public/exam-studio/station-materials.json`, keyed by case id, holding `materials` (grouped) and `prompts` per task. Source banks, `ccfp-practice.json`, `ccfp-additional.json`, `soo-samp-practice.json`, CBD and PESCI files stay byte-identical.
- Classification reuses `caseMaterial` / `stationMaterial` in `src/lib/stationMaterial.ts`; prompt areas from checklist text via the whole-term matcher in `src/lib/termMatch.ts`.
- `StationCaseTabs` gains grouped `material`; `CbdPlayer.tsx` and `CcfpPractice.tsx` pass it and the per-task prompts; `loadCcfpBank()` and the CBD loader merge the new file by id. Missed-checklist flag uses `stationMode.ts` detection.
- Brand list: `src/data/refs/device-brands.json` read through one helper used by `MasterSheet.tsx`, `MixedSheet.tsx` and the article renderer at display time; no sheet JSON is rewritten. `brandNames.test.ts` extended to accept only listed device brands.
- No AI model calls at build or run time; verification of brand names uses web lookups only.
