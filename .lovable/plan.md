# ECG Interpretation chapter: build out the existing chapter

## What is there now
The Book already has an "ECG Interpretation" chapter with 17 topics. None of them has a page yet, so they all show greyed out as "Coming soon". The plan fills this chapter in place. Its chapter number, S numbers and topic order stay as they are, and no new chapter is added.

## Topic pages
Each of the 17 topics gets its own page, opened from the Book like Physical Examination topics:
1. Normal ECG and systematic reading. This is the anchor page: before you read (identity, calibration 10 mm/mV and 25 mm/s, lead errors, old ECGs, stable vs unstable), then 10 coloured numbered steps: rate → rhythm → axis → P → PR → QRS → ST → T → QT/QTc and U → summary and comparison.
2. Rate, rhythm and axis, with quick tools: rate by 300/1500, an axis finder from leads I and aVF, and a QTc calculator (Bazett and Fridericia) that warns at >470 ms (female), >450 ms (male) and >500 ms.
3–17. The remaining topics as listed in the Book: sinus rhythms, AF and flutter, SVT and WPW, VT and VF, heart blocks, bundle branch blocks, STEMI territories, NSTEMI/ischaemia, pericarditis, LVH, PE, electrolytes, long QT and drug effects, paediatric and athlete variants, and pacemakers.

Each pattern on a page has:
- a drawn strip
- key features with figures
- causes
- a "do not miss" flag
- urgency (000 / same day / routine)
- GP action, with generic medicine names only
- links to the matching P sheets

Every page ends with GP pitfalls and safety-netting (for example, a normal ECG doesn't exclude ACS), and with sources: Heart Foundation/CSANZ, Therapeutic Guidelines: Cardiovascular, AMH, NICE, ESC, Geeky Medics and Oxford Medical Education, written in our own words. These appear in the new citation list with currency flags.

Pages are marked "AI-drafted, unreviewed", with the review box and your owner Review/Edit/Mark reviewed tools. Cardiovascular sheets that show an ECG strip get a link to the matching topic.

## Technical details
- Content goes in `public/ecg/<topic>.json`, one file per topic, written once at development time (no runtime AI) and checked for: every pattern field filled, no brand names, sources present. It is fetched by `src/routes/ecg.$slug.tsx`, and `src/lib/ecgTopics.ts` maps the 17 topic titles to slugs.
- `src/routes/book.tsx`: link the ECG Interpretation topics to `/ecg/$slug`, as is done for the Physical Examination topics.
- `src/components/Ecg.tsx`: add strips for Mobitz I/II, RBBB/LBBB, fascicular block, torsades, VF, asystole, paced, Brugada, Wellens, de Winter, posterior MI, long QT, hypokalaemia, digoxin effect, Osborn wave, ectopics, junctional and RVH. Existing pattern keys are unchanged.
- `src/lib/ecgTools.ts` holds the QTc and axis functions, with tests.
- An OwnerToolbar on each page (kind "guide", key "ecg-<slug>").
- Add the task to roadmap.md.
