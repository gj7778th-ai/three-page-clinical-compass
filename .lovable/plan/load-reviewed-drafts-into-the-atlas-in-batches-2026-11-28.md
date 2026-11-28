# Load reviewed drafts into the atlas in batches

## What you'll get
- An owner **Review queue** page that lists every recovered draft (presentations, conditions, exam questions) with its number, title and status: Unreviewed, Approved or Rejected.
- You read a draft there and mark it Approved or Rejected. Nothing reaches the atlas until you approve it.
- A **Load approved batch** step adds approved items to the atlas and exam sections. They then appear in the app and count in coverage.

## Steps
1. **Restore missing drafts**: the 11 condition sheets saved first (Endometriosis to Fibrocystic Breast Changes) dropped out of the holding folder during a later re-save. Restore them from the saved history.
2. **Convert to app format**: turn each draft into the exact sheet layout the app uses.
   - Conditions: the 11 JSON drafts already match. The 81 text-only drafts are sorted into the standard sections (summary, red flags, diagnosis, management, medicines, referral, references).
   - Presentations: the 435 text drafts are sorted into the standard presentation sections (SOCRATES history, discriminating questions, systems review, examination, investigations, differentials, management, medicines, GP domains, safety-netting, references).
   - Exam questions: split into individual MCQs, KFPs, EMQ sets, CCE and StAMPS stations in the exam bank format.
   - Anything that doesn't sort cleanly is flagged "needs edit" rather than guessed.
3. **Review queue page** (owner only): filter by type, chapter and status, with a side-by-side preview of the sheet as it will look and Approve / Reject buttons. Approvals are saved in a review list that's kept with the project.
4. **Batch loading**: approved items go in through the existing importers. They create new files only, never overwrite existing sheets, keep their P#/C# numbers and refresh the coverage counts. Exam items go into new exam bank units grouped by topic.
5. **Checks**: each batch is checked for missing sections, wrong numbers or titles, and duplicates (for example the three fibroid entries) before it loads. The dashboard and the opened sheets are then verified in the browser.

## Technical details
- New scripts/convert-chat-drafts.mjs: deterministic markdown→JSON mapping by heading/keyword into the pres/cond schemas. Unmapped text goes to a `notes` field and sets needsEdit. Output goes to drafts/chat-extracts/converted/.
- Review state lives in drafts/chat-extracts/review.json ({id, type, status, reviewedAt}). The review page reads the converted drafts and writes status through a dev-only server function. It is hidden from public users, in line with the owner-dashboard rule.
- scripts/load-approved.mjs reads only items with status approved, then calls import-presentations.mjs / import-conditions.mjs with --write. Exam items are written as new public/exam/<unit>.json files plus index.json entries.
- Tests: conversion keeps numbers and titles; the loader refuses unapproved or already-existing items.
- Rule kept: only owner-approved drafts can enter src/data; AGENTS.md is updated to say so.
