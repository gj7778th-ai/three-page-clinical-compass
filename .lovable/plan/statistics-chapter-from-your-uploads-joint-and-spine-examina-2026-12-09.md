# Statistics chapter from your uploads + joint and spine examination rewrite

## Part A — Medical Statistics & EBM (your new uploads)
What you uploaded: full chapter (75,500 characters), the long pasted chapter text, Question Book (72 questions with answers and explanations) and Open EBM Atlas (calculators).

1. **Merge the full chapter in full** into the existing Medical Statistics & EBM chapter. Every word, table and picture from your files is kept except your prompts. Sections already in the app are not removed; where the same passage appears twice it is kept once. Word count must only go up.
2. **Pasted chapter text** — any section not already covered is added in the right place.
3. **Open EBM Atlas** — added as a tool (2×2 table, likelihood ratios / Fagan nomogram, NNT/NNH, pre/post-test probability). Shown under Goodies on the front page, in GP Aids and linked from the chapter.
4. **72 questions** — MCQs and EMQ sets go into Exam Studio with their explanations; also listed as a "Check yourself" quiz at the end of the chapter. Option counts follow your rules; any item missing an explanation says so.
5. **12 EBM cards** — expanded into full articles inside the EBM chapter using the uploaded text.
6. Coloured numbered headings, keyword colouring, Back / Next and Back to chapter links.

## Part B — Physical examination: spine and joints
Current sheets are short (spine about 290 words, hip and knee about 210) and there is no shoulder sheet.

1. **Spine split into four sections**, one after the other:
   - **Cervical spine** — look, feel, move, neurology by root level, Spurling's test, distraction, Lhermitte's, Hoffmann's; Canadian C-Spine Rule and NEXUS for CT imaging after injury.
   - **Thoracic (dorsal) spine** — posture, kyphosis/scoliosis, Adams forward bend, rib springing, chest expansion, rotation; red flags.
   - **Lumbosacral spine** — Stanford Medicine 25 method: inspection, palpation, Schober's, movements, straight leg raise and crossed SLR, slump, femoral stretch, L2–S1 myotomes, dermatomes and reflexes, saddle sensation, SI joint tests (FABER, Gaenslen, thigh thrust).
   - **Coccyx** — inspection, palpation, sitting pain, when rectal palpation is needed, red flags.
2. **Shoulder (new sheet)** — look, feel, move, then special tests listed separately: Neer, Hawkins–Kennedy, painful arc, empty can, drop arm, external rotation lag, lift-off, belly press, bear hug, speed's, Yergason's, O'Brien's, apprehension–relocation, sulcus sign, cross-body adduction, Spurling to exclude neck.
3. **Hip** — special tests one after the other: Trendelenburg, Thomas, FABER, FADIR, log roll, leg length, Ober, resisted SLR (Stinchfield).
4. **Knee** — effusion (sweep, patellar tap), Lachman, anterior/posterior drawer, pivot shift, sag sign, McMurray, Thessaly, Apley, valgus/varus stress, patellar apprehension, Clarke's; Ottawa knee rule.
5. **Ankle** — anterior drawer, talar tilt, squeeze, external rotation (high ankle sprain), Thompson (Simmonds), Ottawa ankle rule.
6. **Foot** — separate section: arches, windlass test, tiptoe test, too-many-toes, Mulder's click, metatarsal squeeze, Tinel's at tarsal tunnel, diabetic foot check (monofilament, pulses, vibration).
Each test: how to do it, what a positive result means, and its usefulness. Picture slots kept for later.

## Order
Part A steps 1–6, then Part B 1–6, then a check on desktop and phone.

## Technical details
- Guide: public/chat-guides/medical-statistics.html built by a new deterministic script from the uploaded Markdown plus the current HTML.
- Tool: public/tools/ebm-atlas.html (upload copied unchanged); links in the home Goodies list and /gp-aids.
- Exam items: question_bank.json through scripts/import-exam-studio.py, new IDs only.
- Exam sheets: new text added to drafts/chat-extracts/exam-modules, rebuilt by scripts/build-exam-modules.py; shoulder added to src/lib/examModules.ts; no review warning on exam sheets.
