# ECG chapter: systematic interpretation and common patterns

## Where it sits
A new chapter, "ECG Interpretation", in Book Part 1 straight after Physical Examination, with its own page at /ecg. Existing chapter and P numbers don't change. Cardiovascular sheets that show an ECG strip get a "Read the ECG chapter" link.

## Contents
1. **Before you read**: patient identity, date and time, calibration (10 mm/mV, 25 mm/s), lead placement errors, comparison with old ECGs, and whether the patient is stable or unstable (unstable means ABCDE and 000 first).
2. **Systematic 10-step interpretation**, one coloured numbered step each with normal values and what an abnormal result means:
   rate → rhythm → axis → P wave → PR interval → QRS (width, morphology, Q waves) → ST segment → T wave → QT/QTc and U waves → overall summary and comparison.
3. **Quick tools**: rate by the 300/1500 methods, an axis finder using leads I and aVF (with II), and a QTc calculator (Bazett and Fridericia) that warns at >470 ms (female), >450 ms (male) and >500 ms.
4. **Common ECG patterns gallery**, about 35 patterns grouped into:
   - Rhythms: sinus tachy/brady, AF, flutter, SVT, junctional, ectopics, VT, torsades, VF, asystole, paced
   - Blocks: first degree, Mobitz I, Mobitz II, complete heart block, RBBB, LBBB, fascicular blocks
   - Ischaemia: STEMI by territory, posterior MI, ST depression, Wellens, de Winter, LBBB with Sgarbossa
   - Other: pericarditis, early repolarisation, LVH, RVH, WPW, Brugada, long QT, hyper- and hypokalaemia, hypocalcaemia, digoxin effect, hypothermia, PE, athlete's heart
   Each card has a drawn strip, key features, causes, a "do not miss" flag, urgency (000 / same day / routine), GP action, and links to the matching P sheets.
5. **GP pitfalls and safety-netting**: a normal ECG doesn't exclude ACS (repeat it and check troponin), when to send the ECG to ED versus a cardiologist, and medicines that prolong QT (generic names).
6. **Sources**: Heart Foundation/CSANZ ACS guideline, Therapeutic Guidelines: Cardiovascular, AMH, NICE, ESC, and Geeky Medics/Oxford Medical Education ECG guides, in our own words, using the new citation list with currency flags.

The chapter is marked "AI-drafted, unreviewed" until you review it, and the review box and Mark reviewed tools apply as on presentation sheets.

## Technical details
- Content in `public/ecg/ecg-guide.json` (steps, patterns, pitfalls, refs), fetched by `src/routes/ecg.tsx`. It is not bundled, and it is written once at development time and checked for no brand names and every pattern field filled.
- Extend `src/components/Ecg.tsx` with the new strip drawings (Mobitz I/II, BBBs, torsades, VF, asystole, paced, Brugada, Wellens, de Winter, long QT, hypokalaemia, digoxin, Osborn wave, ectopics, junctional, RVH). Existing patterns keep their keys.
- QTc and axis tools go in `src/lib/ecgTools.ts`, with tests for Bazett/Fridericia values and axis quadrants.
- Book: add the chapter to `LEAD_NAMES` order after Physical Examination via a skills entry. S numbers are computed after existing ones so links stay stable.
- Owner toolbar on /ecg (kind "guide", key "ecg").
