# Add diagnosis questions to the MCQ mix

The MCQ writer already allows "What is the most likely diagnosis?". This change sets a balanced mix so diagnosis questions appear regularly, not just now and then.

## Mix for new AI-written MCQs
- About 30% most likely / correct diagnosis
- About 30% next step in management
- About 25% best next investigation
- About 15% most appropriate medicine or treatment

## Diagnosis questions stay tricky
- The stem gives history, examination and results where the key clue is subtle, such as a distinguishing sign, a timeline or a test pattern.
- All five options are diagnoses from the same differential (for example five causes of painless jaundice), similar in length, each one plausible.
- Include masquerades and not-to-be-missed causes as options, using every synonym the sheets use.
- The explanation covers why each other option is less likely.

## Technical details
- In scripts/generate-exam-items.mjs, give each MCQ call a lead-in type from a fixed rotation that matches the percentages above, and store it as question_type.
- The quality gate stays the same (stem of at least 80 words, options of similar length) and also requires question_type to be one of the four types.
- Exam Studio can filter by question type if question_type is present. This is optional UI; ignore it if not wanted.
- Restart the background question writer so new items follow the mix.
