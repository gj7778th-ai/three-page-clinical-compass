# Station materials, prompts, device brand names, logo and picture viewer — 21 Dec 2026

## Exam stations (display-time, bank files byte-identical, zero AI)
| Bank | Cases | Materials panel filled (before → after) | Holds observations, results, imaging or documents | Three case-based prompts |
|---|---|---|---|---|
| CBD | 174 | 0 → 174 | 74 | 174 |
| PESCI | 100 | 0 → 100 | 55 | 100 |
| SOO | 450 | 0 → 450 | 205 | 450 |
| SAMP | 450 | 0 → 450 | 268 | 450 (study hints) |

Cases without results show their patient record and the line "No test results, imaging or documents are supplied with this case." Nothing was invented. Leak check (title or marking point inside a generated prompt): 0. Source: `bun scripts/audit-station-materials.ts`.
Not done: matched picture exhibits for SAMP (register holds none); SOO material is taken from the adapted case text, not re-read from the source station.

## Device brand names
45 entries in `src/data/refs/device-brands.json`, each with its source: National Asthma Council Asthma & COPD Medications chart (2023 edition read in full; September 2025 edition partly read), TGA product information list (insulins), PBS item pages (Implanon NXT, Zoladex, Mirena, Kyleena, EpiPen/Anapen, Nyxoid, GlucaGen HypoKit, Caverject Impulse), NDSS CGM device summary v21.
Shown on 433 medicine rows across 271 presentation sheets. Rows that are ambiguous (plain "Insulin", "Fluticasone" without its salt, plain "Adrenaline", nasal or oral forms) show no brand.
Not confirmed, left out: insulin pump brands, spacer brands, Semglee, human-insulin pen names. Not yet shown: guide articles, mixed-sheet medicine tables. Clinician review required; brand availability and PBS status change.

## Other owner requests the same day
- New VCE logo applied (front page, Atlas page, Book, browser tab) at 72 px (about a 5c coin).
- One picture viewer for the Atlas guide, clinical plates, signs atlas and poster thumbnails: single click, opens at 150% of fit-to-window, − / + / Fit window / 150% buttons. Verified at 1280 and 390 px: 75%, 100%, 125%, 150% widths exact.
- P1 layout withdrawn from 52 guide, skills and non-clinical sheets (History Taking, Physical Examination, Choosing Pathology Tests, Telehealth chapter topics, practice access and quality-improvement sheets); they render in the previous layout under the shared banner. P1 sheets: 1,824 → 1,772.
