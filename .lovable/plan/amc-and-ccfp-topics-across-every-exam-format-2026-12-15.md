# AMC and CCFP topics across every exam format

## Topic lists
- **AMC common topics:** the 460 topics from your AMC topics upload.
- **AMC unusual topics:** the "unusual and easily overlooked" list from the same upload, plus the unusual cases and counselling stations recommended in the chat.
- **CCFP:** the College of Family Physicians of Canada's 105 priority topics, listed in our own words.
- Procedure-only topics, such as cannulation, catheters and suturing, are left out while procedures are on hold.

## What gets built
For each topic, check Exam Studio and fill whatever is missing:
- **MCQ:** at least 2 per topic, written as 3–6 line cases with named patients.
- **EMQ:** each topic appears as a case in at least one set, with 12–16 options and 8–11 cases per set, built around diagnosis, investigation or management.
- **KFP:** at least 1 per topic, with 3–7 line cases and the usual option ladder.
- **OSCE:** at least 1 station per AMC topic, in the AMC format. Your 143 original AMC stations are kept unchanged.
- **CCE:** at least 1 station per topic. CCFP topics follow the Simulated Office Oral style, and stations have 3–5 tasks.
- AMC items appear in the AMC bank and CCFP items in the CCFP bank. They also show up in general practice by format.
- The names are always OSCE and CCE.

## Order
1. Free step: build a coverage list showing each topic and how many items it has in each format, and save it in Files.
2. Add the AMC MCQs already being written, about 650 of them.
3. Fill the gaps: unusual topics first, then AMC common topics, then CCFP. Within each topic the order is MCQ, EMQ, KFP, OSCE, CCE.
4. Every item passes the existing quality gates: length, no giveaways, plausible options, and hidden titles. Cross-format overlap stays at 20% or less, and no duplicate scenarios are allowed.

## Cost
- This is a large writing job, roughly 3,000–4,000 items, all paid from the same writing credit as the sheet run. It stops cleanly if credit runs out, and the coverage list shows what's left.

## Technical details
- Add `scripts/exam-topic-coverage.mjs` to turn the topic lists (`amc-topics.json`, new `src/data/refs/amc-unusual.json` and `ccfp-topics.json`) into a per-format count matrix. It does this by keyword matching over the Exam Studio chunks.
- Generate with `generate-exam-items.mjs --format <f> --bank amc|ccfp --topics …`. Topics come from the gap list. Run with `--no-import`, then load once through `import-exam-studio.py` with the pool copied to /tmp/pool.
- CCE and OSCE stations are new stations only, never replacements, so EXAM_UPGRADES stays off.
