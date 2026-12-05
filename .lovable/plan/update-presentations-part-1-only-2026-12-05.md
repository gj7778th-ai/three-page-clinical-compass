# Update presentations (Part 1 only)

## Goal
Save the 11 new presentation sheets and enrich the existing sheets you asked about. Part 3 and procedures stay untouched.

## Steps
1. Save the 11 new sheets (P2197–P2207) and check a few in the app on desktop and phone.
2. Enrich existing sheets, keeping their numbers and links:
   - P1846 peripheral nervous system: add numbness and tingling in hands and feet, and the neuropathy patterns.
   - Sciatica and multiple sclerosis sheets: fuller discriminating questions and causes.
   - P1563 concussion: graded return to school, work, sport and driving, plus patient advice.
   - P1568 anti-doping: drug testing process, TUE, positive-test steps.
   - P2160 breast pain: cyclical vs non-cyclical, triple test, red flags, all medicines.
   - P852 whiplash: grading, return to activity, advice.
3. Each enriched sheet keeps the standard layout: SOCRATES → discriminating questions → systems review, all causes, all generic medicines, GP domains, safety-netting. Added text is marked "AI-drafted, unreviewed".
4. Check every changed sheet opens correctly, then save.

## Technical details
- New sheets come from scripts/generate-presentations.mjs. Enrichments are written at development time and pass checkSheet and the import validator. The published app still makes no AI calls.
- Existing files in src/data/pres are edited in place. presentation-numbers.json is not renumbered.
