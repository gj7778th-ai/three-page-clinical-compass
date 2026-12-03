# Evidence-Based Medicine & Biostatistics – brief chapters in GP Aids

## Sources
- Your 80-page Evidence-Based Medicine notes.
- The Medical Statistics at a Glance Workbook (122 pages; the two uploads are the same file).
- Both are rewritten in my own words with standout facts only. Nothing is copied verbatim, and neither book's name appears on the pages.

## Brief chapters (one short page each, under a new "Evidence-Based Medicine & Biostatistics" group in GP Aids)
1. Types of data and describing data (mean/median/SD/IQR, normal and skewed distributions)
2. Sampling, standard error and confidence intervals
3. Hypothesis testing, p-values, errors and power, sample size
4. Choosing a statistical test (flowchart and table)
5. Correlation and regression (linear, logistic, Cox; survival and Kaplan–Meier)
6. Diagnostic tests (2×2 table, sensitivity/specificity, PPV/NPV, likelihood ratios, ROC, Fagan nomogram)
7. Risk and treatment effect (RR, OR, ARR, RRR, NNT/NNH, hazard ratio)
8. Study designs and levels of evidence (NHMRC, GRADE)
9. Bias, confounding and causation (Bradford Hill)
10. Critical appraisal and reporting tools (PICO, ITT, CONSORT/PRISMA/STARD/CASP)
11. Systematic reviews and meta-analysis (forest and funnel plots, heterogeneity)
12. Screening and explaining risk to patients

Each chapter gets a short dot-point summary, its formula cards with a worked GP example, one diagram where useful, and 3 quick self-check questions with hidden answers. Each is marked "AI-drafted, unreviewed".

The existing long Medical Statistics page stays as the combined version, and every short chapter links to it. Existing S/G numbers are unchanged; new entries are added at the end of GP Aids.

## Radiology Album (status)
- The last run filled all 8 normal anatomy strip pictures and brought the clinical findings to 18. The picture site then started refusing downloads.
- Run it once more later with smaller thumbnail sizes, which that site permits, to fill more tiles.

## Technical details
- scripts/build-ebm-chapters.py extracts text from both PDFs with pdftotext into /tmp for reading only, then writes public/chat-guides/ebm-<slug>.html (inline SVG, deterministic).
- Register the chapters in src/lib/gpAids.ts or the GP Aids page list, appended after the existing items, then browser-check /gp-aids and two chapters.
- Change the Radiology builder to request ?width=330 thumbnails with longer pauses.
- Add roadmap.md entry; record the rule in AGENTS.md.
