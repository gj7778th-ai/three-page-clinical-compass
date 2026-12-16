# Part 1: finish unwritten presentations, then Clinical Guides

Part 3 (Exam Studio), Procedures and Conditions stay untouched.

## What I checked
- All 2,196 presentations in the catalogue already have a sheet; none are tiny placeholders.
- The "unfinished" work is topics you asked for in chat that were never added. Searches found no sheet for meralgia paraesthetica, Morton's neuroma, Guillain-Barré, phantom pain, CRPS, polyneuropathy, ulnar nerve entrapment, brachialgia, whiplash or the police blood-alcohol request. Sciatica, MS and anti-doping exist, but only as short versions.

## Step 1 — New Part 1 presentations (new P numbers, nothing renumbered)
Peripheral nervous system chapter:
1. Numbness and pins-and-needles in hands and feet
2. Neuropathic pain in a person who drinks heavily
3. Polyneuropathy
4. Guillain-Barré syndrome (acute ascending weakness)
5. Phantom limb pain
6. Complex regional pain syndrome
7. Meralgia paraesthetica (burning outer thigh)
8. Morton's neuroma (forefoot pain)
9. Brachialgia (arm pain from the neck)
10. Ulnar nerve entrapment (numb little finger)
Other chapters:
11. "Police stopped me for drink driving — I want a blood alcohol test" (medicolegal, no ABCDE)
12. Whiplash after a car accident (if P852 doesn't already cover it, otherwise enrich P852)

## Step 2 — Enrich existing sheets (P numbers kept)
- P1846 (PNS), sciatica, MS: full causes list and full medicine list
- P1563 concussion: return-to-learn, work and sport stages
- P1568 anti-doping: full doping-control test, therapeutic use exemption, adverse finding
- P2160 sore breasts: complete mastalgia content

Every sheet uses the standard layout: Step 1 then Step 2, SOCRATES → discriminating questions → systems review, all causes, all generic medicines with doses, GP domains, safety-netting. Each sheet is marked "AI-drafted, unreviewed".

## Step 3 — Clinical Guides
1. Split the combined pathology and imaging guide into two guides, and remove the duplicate link
2. Move the cannabis guide text out of the radiology guide into a Cannabis Medicine guide
3. Link Genetics guides S76–S93 and Adolescent S140–S157, and write the empty ones
4. Add new guides: anti-doping and drug testing, police and forensic blood alcohol
5. Merge the step-by-step cardiovascular examination into S15
6. Finish the chapter 56 missing article and the chapter 65 atlas merge
7. Add the full AUSDRISK calculator to GP Aids
8. Fix tables where text runs vertically, and colour all headings and key words

## Technical details
- Write new catalogue entries with fresh P numbers in presentation-numbers.json, then run `generate-presentations.mjs --only <n>` (gpt-6.1-terra, writing at development time only). Sheets pass checkSheet and the import-presentations validator, and are created as new files only.
- Enrichments edit src/data/pres JSON in place. Check for saved owner overrides first.
- Guides go through generate-guides.mjs / existing builders (checkPage gate, backups kept, never shortened). Run build-pathway-index.mjs afterwards.
- Run mental-health/non-clinical ABCDE removal check: mental health sheets currently still show ABCDE (your saved rule says they shouldn't) — fix only if you confirm.
- Check sheets and Book entries on desktop and phone, then commit.
