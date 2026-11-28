# Recover the earlier chat drafts (21–27 Nov)

## Goal
Save every sheet and exam question from the older chats into the holding folder, marked unreviewed, the same way as today's batch.

## Steps
1. Go through the chat history from 21 to 27 November in small batches, newest first, and keep a full copy of each long reply.
2. Sort what's found:
   - Presentations (P#) and conditions (C#) go in with the drafts already saved, without replacing any.
   - Exam questions go in their own sections: KFPs, MCQs, EMQs and CCEs, filed by topic.
   - Care plans and consultation cards go in a separate section.
3. Keep a running count of what's recovered in each section, and a list of the chat replies already covered.
4. Nothing is added to the app or the coverage numbers. Reviewed files go in later through the importers.

## Technical details
- Extend scripts/extract-chat-drafts.py to split exam content on its KFP, MCQ, EMQ and CCE/Clinical Encounter headings into drafts/chat-extracts/exam/<type>/, and care plans into drafts/chat-extracts/plans/.
- Files are created only, never overwritten; raw copies go in drafts/chat-extracts/raw.
- Because only a few chat replies can be read at a time, this will take several rounds.
