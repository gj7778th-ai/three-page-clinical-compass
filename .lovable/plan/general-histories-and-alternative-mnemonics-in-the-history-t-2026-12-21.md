# General histories and alternative mnemonics in the History Taking chapter

## Goal
Add general questions for non-pain histories and clear guidance on choosing a suitable mnemonic within the History Taking chapter at `/p/1957` (display P1745). Include PQRST as an alternative pain framework, while keeping SOCRATES limited to pain. Use the existing owner-supplied “Clinical history-taking beyond SOCRATES” guide and existing question sets as the wording source; no AI-generated clinical content.

## What is there now
- The chapter has a general opening and additional-question list, but its objectives, pathway, opening explanation, key points and pearls still tell the reader to use SOCRATES first or apply it to every presenting concern.
- Its main presenting-concern framework is SOCRATES, followed by discriminators, systems review and the patient’s perspective.
- The separate `/guide/history-beyond-socrates` guide already contains DETAILS for general non-pain symptoms and frameworks for injury, foreign bodies, eyes, rashes, lumps, bleeding, discharge, fever, dizziness, collapse, neurological impairment, poisoning, mental health, sexual health, adolescents, genetic counselling and chronic disease review.
- The existing presentation-question selector also contains complaint-specific sets, but this request does not require changing individual presentation sheets.

## Step 1 — Add a general history question set
Insert a new “General questions for any history” section before the symptom-specific frameworks. Keep it compact and avoid repeating the full background and sensitive-history checklists already shown later in the chapter.

Include example wording for:
- the opening agenda and uninterrupted narrative;
- acute onset or chronic duration, evolution and previous episodes;
- the patient’s own description of the problem;
- timing, frequency, triggers and relieving factors where relevant;
- associated symptoms and important pertinent negatives;
- severity, functional impact and change from baseline;
- relevant exposures, risks, previous tests and treatments tried;
- ideas, concerns, expectations and what the patient hopes to achieve;
- focused red flags, relevant systems review, summary and checking understanding.

Make clear that questions are selected according to the presentation rather than asked as one mandatory exhaustive script.

## Step 2 — Add “Choosing the right history framework”
Add a contents-linked section with the framework name in full, suitable presentations and example questions.

- **General non-pain symptoms:** DETAILS — Description, Evolution, Timing and triggers, Associated symptoms, Impact, Links and risk factors, Severity and solutions tried.
- **Pain only:** retain SOCRATES and add PQRST as an alternative, with its components expanded and example pain questions. Do not present PQRST as a non-pain framework.
- **Specific presentations:** MECHANISM plus AMPLE for trauma; OBJECT for foreign bodies; VISION for eye complaints; RASHES for rashes; LUMPS for lumps and swellings; BLEEDS for bleeding; FLUID for discharge; FEVER for fever and infection; TiTrATE for dizziness and vertigo; BEFORE–DURING–AFTER for collapse, blackouts and seizures; FUNCTION for neurological and functional impairment; TOXINS for poisoning and overdose; MENTAL for mental health; Five Ps for sexual health; HEEADSSS for adolescents; BIRTH–GROWTH–DEVELOPMENT for paediatric assessment; FAMILY for genetic counselling; CONTROL for chronic disease review; PURPOSE for administrative consultations; and ICE for ideas, concerns and expectations.

Reuse the existing guide’s questions and safety notes where applicable. Expand abbreviations on first use. Distinguish established clinical frameworks from GP Atlas educational prompts, and do not present any mnemonic as a validated diagnostic rule. Check the added PQRST wording against a reliable clinical education reference before display.

## Step 3 — Remove the contradictory SOCRATES-first instruction
Revise the chapter’s own objectives, consultation pathway, opening explanation, key points, recovered note and pearls so they say to listen first, assess urgency and then choose the framework that fits the concern.

Keep the existing SOCRATES questions under a clearly labelled pain heading. Do not delete the existing general questions, discriminating questions, systems review, background history, patient-group advice, safety-netting, GP domains or references.

## Step 4 — Presentation and navigation
- Show the general core questions directly.
- Use compact, accessible expandable groups for the longer complaint-specific frameworks so the chapter remains readable.
- Keep the existing chapter banner, contents list, Previous / Next / Back to chapter / Back to Book controls and stable P1745 link.
- Ensure tables and expanded question groups wrap without horizontal overflow on phones.
- No patient-answer fields, recording controls or patient-data storage.
- Leave `/guide/history-beyond-socrates` available at its existing URL; do not create a duplicate guide listing.

## Step 5 — Checks
- Extend the reference-chapter tests so every existing and new field is mapped and every teaching line is displayed, with only the already documented placeholder omissions.
- Add checks that the general non-pain questions appear, PQRST and SOCRATES appear only under pain guidance, “Always execute SOCRATES first” is gone, and every displayed mnemonic is expanded or explained.
- Open `/p/1957` on desktop and phone; check contents links, expandable frameworks, question wording, navigation and horizontal overflow.
- Run the focused tests and read the latest build check. Report any wording that could not be preserved or verified.
- Save the work to project history; do not publish.

## Technical details
- `src/data/pres/1957.json`: add structured general-history and framework content derived from the existing owner-supplied guide; revise only the contradictory SOCRATES-first phrases.
- `src/lib/referenceChapters.ts`: map the new fields into the History Taking chapter in the intended order; leave Physical Examination unchanged.
- `src/components/ReferenceChapter.tsx`: render the general questions and accessible expandable framework groups using the existing chapter styling.
- `src/test/readingNavigation.test.tsx`: extend preservation and wording checks.
- Do not change `src/lib/complaintQuestions.ts` or roll the new content out to other presentation sheets in this request.
- No database, permission or payment changes; no runtime AI calls.
