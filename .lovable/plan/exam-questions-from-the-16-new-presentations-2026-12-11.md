# Exam questions from the 16 new presentations

## What gets written
For each of the 16 new presentations (pyromania, paraphilias, kleptomania, conduct disorder, phobias, returned-traveller fever, anorexia, bulimia/binge eating, body dysmorphic disorder, hair pulling/skin picking, dissociation, illness anxiety, functional neurological disorder, factitious disorder, hoarding, postpartum psychosis):
- 3 MCQs (about 48 total): 5 choices, 45–90-word scenarios, mix of diagnosis, investigation, management and next-step items, named patients.
- 1 EMQ set per related group (about 5 sets): impulse-control disorders, eating disorders, obsessive-compulsive spectrum, dissociative/somatic disorders, perinatal and child behaviour; each 8–11 cases with 12–16 options and a clear lead-in.
- 1 KFP case each (16 total): 70–130-word evolving case, option counts on the existing ladder.
- Titles hidden until answered, no sources shown, short explanations for the right answer and each wrong choice, marked "AI-drafted, unreviewed".

## Steps
1. Wait for the 16 sheets to finish loading. Questions are written only for sheets that pass the checks.
2. Write the questions from each sheet's content at development time (no AI in the published app).
3. Load them into Exam Studio through the usual importer from the pool folder, with the existing MCQ check (scenario length, even choices, no changed answers) and the KFP/EMQ gates.
4. Open Exam Studio and check a few new items in MCQ, EMQ and KFP practice.

## Technical details
- Add a `--topics <catalogue numbers>` option to `scripts/generate-exam-items.mjs` that limits topics to the listed presentations (2959–2974) for mcq, emq and kfp, reading each sheet's differentials/management as source.
- Output to `drafts/ai-generated/exam/new-pres-*.json`; import with `scripts/import-exam-studio.py` from `/tmp/pool`; run `check_mcq_batch.py` and the existing exam tests.
