# GP Atlas — Lifestyle, therapeutic nutrition and rehabilitation editorial pass

Date: 30 December 2026. Scope: nine existing source-derived guides and one new picture atlas.

**159 unique local WebP images; 373 placements within the nine chapters and 159 in the full picture atlas. 208 original image references preserved.**

| Guide | New labelled placements | Original images retained |
|---|---:|---:|
| lifestyle-diet-exercise | 148 | 141 |
| nutrition-rehabilitation-handbook | 83 | 0 |
| therapeutic-diets-booklet | 25 | 19 |
| therapeutic-diets-clinical-guide | 33 | 20 |
| therapeutic-diets-expanded-article | 24 | 18 |
| therapeutic-diets-illustrated-article | 13 | 10 |
| therapeutic-diets-volume-1 | 13 | 0 |
| therapeutic-diets-volume-2 | 22 | 0 |
| therapeutic-diets-volume-2a | 12 | 0 |
| lifestyle-illustrated-gallery | 159 | 0 |

## Actual changes
- Each added figure has an explicit subject, descriptive alt text, clinical technique or food context, caution and AI-origin statement. Captions are ordinary responsive text, not embedded pixels.
- The main chapter's 140 uncaptioned raster source illustrations were retained under expandable section-context labels. GitHub only provides CDN pointers; the exact pictured subjects and actual source-image resolution were not independently verified. The original eating-plate image is fully captioned. The 67 existing diet illustrations and their captions remain.
- Five SVG workflow/meal examples replaced by accessible readable text; four malformed empty page-number tables removed and three mislabeled header rows reconstructed; a broken static BMI example is now clearly termed a worked example, not a calculator.
- Added dedicated vestibular section, safer symptom- and diagnosis-directed rehabilitation notes, red flags, referral context and nutritional safety cautions. High-risk techniques including BPPV manoeuvres and IDDSI texture classification are not inferred from synthetic pictures.
- Four existing diet-article routes registered in the existing guide list; new picture atlas appended, preserving preceding G identifiers. Original PDF sources, original chapter section IDs, and all source image paths preserved.
- Static assets load only on demand. No runtime AI or third-party image hotlink introduced.

## Selected clinical sources consulted
- Australian Government, 24-hour movement guidelines: https://www.health.gov.au/topics/physical-activity/24-hour-movement-guidelines-for-all-australians
- Australian Dietary Guidelines five food groups: https://www.eatforhealth.gov.au/food-essentials/five-food-groups
- Monash University FODMAP three-step approach: https://www.monashfodmap.com/blog/3-phases-low-fodmap-diet/
- National Heart Foundation, cardiac rehabilitation: https://www.heartfoundation.org.au/for-professionals/cardiac-rehabilitation
- Healthdirect, vertigo: https://www.healthdirect.gov.au/symptoms/vertigo
- NIDCR, TMD: https://www.nidcr.nih.gov/health-info/tmd
- IDDSI Framework: https://www.iddsi.org/standards/framework

## Validation and review limits
- Focused automated checks: all figures captioned, alt text present, local image paths exist, all original source image references retained, guide registration unique, existing section IDs retained, gallery coverage complete, idempotent. Seven focused unit tests passed, including illustration coverage for all 56 numbered diet summaries and all 21 numbered exercise/rehabilitation entries (77 of 77).
- All newly generated contact sheets visually inspected; three misleading or duplicate panels excluded. Generated illustrations do not establish diagnostic signs, nutrient content, actual swallowing texture or a complete treatment sequence.
- Full app and live CDN rendering not tested in the restricted scratch environment; no runtime app dependencies were installed. Clinician approval of the new illustrations and clinical changes is still required before treating as validated patient handouts.
- Prior main branch and source PDFs unchanged by this review branch; no force-push, no unrelated repository changes.
