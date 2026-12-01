# Save EMQ answers and scores to your account

## What exists now
When you press "Check answers", the EMQ score is saved only in this browser (`gp-atlas-exam-progress-v1`). The answers you picked aren't saved anywhere, so clearing the browser or moving to another device loses your history.

## What changes
- When you're signed in, every checked EMQ set saves to your account: the set, each case's chosen option, the correct key, your score and the date. Every attempt is kept, so retries add up instead of replacing earlier ones.
- Reopening a set you've done before shows your last answers and score, with a "Try again" button.
- The Progress page (/exam-studio/progress) gets an EMQ history: attempts over time, average and best score per set, a trend by topic and by question type (diagnosis, investigation, management, other), and a list of your weakest topics.
- When you're signed out, things work as they do now (saved in this browser only), with a note saying "Sign in to keep your progress".
- The first time you sign in, any EMQ scores already in this browser are copied to your account once.

## Technical details
- New table `emq_attempts`: id, user_id (uuid, no FK), set_id text, topic text, question_type text, picks jsonb, keys jsonb, score numeric, total int, created_at. Index (user_id, created_at desc).
- GRANT select/insert/delete to authenticated, all to service_role; RLS so each user only reads, adds and deletes their own rows. No anon access.
- Client writes go through a small helper in src/lib/emqHistory.ts (insert after Check answers, fetch latest per set, aggregate stats); `recordAttempt` stays for local fallback and mock exams.
- Aggregation (best/average/trend/weak topics) is pure and gets unit tests next to the existing examPractice tests.
- No AI and no scheduled jobs; it stays zero-cost.

## Optional ideas
- Do the same for MCQ, KFP and station scores later.
