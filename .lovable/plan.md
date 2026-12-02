# Add sleep scores and the missing assessment tools to GP Aids

GP Aids already has EPDS, PHQ-9, GAD-7, K10 and a text-only MMSE/GPCOG/RUDAS page. STOP-BANG, Epworth, DASS-21, GCS, AVPU, IPSS and functional scales are not there yet. This plan adds them as tick-and-score tools with result bands, pitfalls and references.

## New tools

1. **STOP-BANG** (obstructive sleep apnoea screen), 8 yes/no items: Snoring, Tiredness, Observed apnoeas, high blood Pressure, BMI >35, Age >50, Neck >40 cm, male sex. 0–2 low risk, 3–4 intermediate, 5–8 high risk. Also: 2 or more of S/T/O/P plus male sex, BMI >35 or neck >40 cm counts as high risk. Next step is a sleep study (home or lab).
2. **Epworth Sleepiness Scale**, 8 situations scored 0–3 (total 0–24). 0–10 normal, 11–12 mild, 13–15 moderate, 16–24 severe sleepiness. Includes a driving safety warning (Austroads fitness-to-drive).
3. **DASS-21**, 21 items scored 0–3, giving Depression, Anxiety and Stress subscales (each ×2) with Normal to Extremely severe bands.
4. **GCS with GCS-P, and AVPU**: eye 1–4, verbal 1–5, motor 1–6. 13–15 mild, 9–12 moderate, 3–8 severe (protect the airway). Also a paediatric verbal scale and AVPU/ACVPU mapping.
5. **IPSS** (prostate symptom score), 7 items scored 0–5 plus a quality-of-life item. 0–7 mild, 8–19 moderate, 20–35 severe. Links to PSA notes.
6. **Katz ADL** (0–6) and **Lawton–Brody IADL** (0–8).
7. **Barthel Index** (0–100).
8. **Timed Up and Go** and the **Clock Drawing Test**: guidance pages with cut-offs (TUG 12 s or more means higher falls risk).
9. **MMSE and GPCOG calculators**: the existing cognition page gets tick-box scoring. The text stays as it is.

Each tool gets the same layout as current aids: what it is, how to use it, score items, a result band, pitfalls and references (RACGP, Australian sleep and falls guidance, NICE, the original validation papers). Clinical text stays marked "AI-drafted, unreviewed".

## Technical details
- Add entries to `GP_AIDS` in `src/lib/gpAids.ts` using the existing `yes`/`e4` helpers. DASS-21 needs a small `subscales` field, and the route renders three totals.
- Add matching topic strings to the GP Aids chapter in `src/lib/chapters.ts` (append only, no renumbering).
- `src/lib/gpAids.test.ts`: one test per score band edge (STOP-BANG 3/5, Epworth 11/16, GCS 8/9/13, IPSS 8/20, DASS subscale ×2).
- Check `/gp-aids/stop-bang` and `/gp-aids/epworth` in the browser at desktop and phone widths.

## Optional ideas
- Interactive ABG analysis chart and WHO growth charts (requested earlier, still not built).
