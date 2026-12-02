# New MCQ topics: 40% presentations, 60% conditions

The MCQ writer running now picks each batch's topic at random from a fixed general list. Switch it so new MCQs are drawn 40% from the Book's presentations and 60% from the conditions list (4,658 conditions).

## Steps
1. Stop the current MCQ writing run (keep questions it has already written).
2. Topic picker for MCQs: every 5 batches, 2 take a presentation title from the catalogue and 3 take a condition title from the conditions list; each pick favours titles with no MCQ yet, so coverage spreads.
3. Presentation-based items are written from the symptom side ("a woman with breathlessness…"); condition-based items centre on that condition's diagnosis, investigation, treatment or management, without naming it in the story.
4. Each item records which presentation or condition it came from (internal tag only, never shown to candidates) so the split can be checked.
5. Restart the run to 5,000, rebuild Exam Studio, report the actual split and total.

## Technical details
- `scripts/generate-exam-items.mjs`: `--mix pres:40,cond:60` (default for MCQ); titles from src/data/catalogue.json and src/data/conditions.json; tag `from: "P<n>"|"C<n>"`.
- Visible "source" text stays hidden per the no-sources rule.
