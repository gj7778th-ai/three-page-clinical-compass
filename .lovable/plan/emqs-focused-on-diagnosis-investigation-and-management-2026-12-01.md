# EMQs focused on diagnosis, investigation and management

## What changes
- Every new EMQ set asks one clear question type, stated in its lead-in, e.g. "For each patient, choose the most likely diagnosis", "...the most appropriate next investigation" or "...the most appropriate management".
- New sets rotate: 40% diagnosis, 30% investigation, 30% management. A small share (at most 10%) can ask about treatment or medicine choice.
- The option list matches the question type. A diagnosis set lists only diagnoses, an investigation set only tests, and a management set only management steps. Options are short, 1–6 words, as in the books.
- Each case in a set is 3–5 lines, keeping the length rule you just set.
- Exam Studio shows the lead-in above the cases, so the candidate knows what is being asked.
- Existing EMQ sets: in 434 of 579 I can't tell the question type from the saved wording. A one-time writer pass during development adds a lead-in and type to each one. Cases and answers stay unchanged, and sets whose options don't fit one type are flagged.

## Technical details
- scripts/generate-exam-items.mjs: EMQ shape gains "question_type" (diagnosis|investigation|management|treatment) and "lead_in"; EMQ_ROTATION 40/30/30; gate requires both, homogeneous option type, options ≤6 words, stems 45–95 words.
- New flag --emq-leadin: fills lead_in/question_type on existing sets without changing vignettes or answers; output to drafts/ai-generated/exam, importer merges by set id (later files win).
- src/routes/exam-studio.tsx (EMQ player): render lead_in under the theme.
- scripts/exam-style-guide.md and AGENTS.md: record the EMQ rotation rule.
- Re-import with scripts/import-exam-studio.py /tmp/pool and report counts by type.
