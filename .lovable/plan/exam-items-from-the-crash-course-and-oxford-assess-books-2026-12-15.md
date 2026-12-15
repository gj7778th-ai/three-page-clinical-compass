# Exam items from the Crash Course and Oxford Assess books

## Books used
- Crash Course: 1000 SBAs and EMQs for Medical Finals
- Crash Course: Medical Research, Audit and Teaching (statistics and research questions)
- Oxford Assess and Progress: Clinical Specialties
- Oxford Assess and Progress: Clinical Surgery

## How they're used
We take what each book question tests, such as the topic, the clinical problem and the key teaching point, and write a new question of our own around it. Questions and options are never copied word for word, because published question books are copyrighted. That matches the rule already saved for your source books. Every new item gets:
- a named patient and a fresh 3–6 line scenario in an Australian general practice setting, or the college's own setting for college banks
- our own options and explanation, with the same checks as now: 45–95 words, 5 short choices of similar length, no giveaways, no duplicate scenarios, the names OSCE and CCE
- no book name or source shown in the app

Stations (OSCE, CCE, KFP) are written as new cases from the book topics. Original stations are never replaced.

## Steps
1. Read the four books into a private topic list, one entry per book question: topic, specialty, format (SBA, EMQ or case) and the teaching point in a few words. Nothing from this list goes into the app.
2. Leave out any topic the bank already covers well, so credit goes to new ground first.
3. Write the items in background runs with the per-topic checkpoints, so nothing is paid for twice.
4. After each run, load the items that pass the checks into Exam Studio and save.
5. Statistics and research questions go into the Evidence-Based Medicine topics.

## One thing to note
I can't open your uploaded files from here right now. If they're still unavailable when I start, I'll ask you to attach the four books again.

## Technical
- `scripts/extract-book-topics.py` (pypdf, deterministic) writes `drafts/book-topics/<book>.json` with `{topic, specialty, format, point}`, unpackaged and never linked.
- The writer gets a `--book <file>` source in `generate-exam-items.mjs`, reusing the checkpoint helper with the bank key `book:<name>`. The prompt rule is: original wording, never reproduce the source stem or options.
- Import runs through `import-exam-studio.py --drop-blocked`.
