# Recover chat-only content into the app

Much of what we discussed was written only in chat and never saved. This recovers it, files it as drafts, then loads it into the right places, all marked "AI-drafted, unreviewed".

## What gets recovered
```text
Chat topic                                  -> Where it goes
MCQs Q1–Q46 (compound, tricky options)      -> Exam Studio MCQ bank
CBT/FPS stations (BA, OCD ERP, panic,        -> Exam Studio CCE/StAMPS
 social anxiety, PTSD) + 6 practice cases
Clinical pathways (CVS, JVP, ptosis, red eye,-> new Clinical Pathways chapter
 HINTS, monoarthritis, chest pain, limp ...)
Psychiatric assessment algorithm, CBT/FPS    -> Psychiatry & Mental Health guide
 step-by-step manual
Prescribing safety: pregnancy, paediatrics,  -> Prescribing Safety chapter
 food timing, interactions, herbs, toxic drugs,
 vaccines (live/inactivated), biologics,
 weight-loss & smoking cessation, HRT,
 contraception, psychotropics, addiction
Diabetes T1/T2 and hypertension algorithms   -> Endocrine / Cardiovascular guides
Clinical uncertainty presentation            -> new P number at the end
Foreword, disclaimers, copyright             -> Foreword page
CVS exam preview, subscription $200 -> $500  -> Home page and Subscribe page
```

## Steps
1. Pull every assistant reply from the chat history and save it word for word into the drafts folder, one file per topic (never shown in the app as is).
2. Split MCQs and stations with the existing exam splitter; check answer keys, option quality and citations; load passing items.
3. Turn the reference topics into guide chapters, keeping all S and P numbers and adding new ones at the end.
4. Fix anything clinically doubtful noted when it was written (doses, PBS status, brand names → generic only, vaccines AU brands allowed).
5. Browser-check each new page and the Exam Studio bank; update the roadmap.

## Technical details
- Recovery: chat_search read in ranges → `drafts/chat-extracts/<topic>.md`; exam items via `scripts/split-exam-drafts.mjs` → `public/exam/recovered.json` then `scripts/import-exam-studio.py`.
- Guides: new static HTML refs under `src/data/refs/`, registered in `src/routes/ref.$slug.tsx` and SKILLS in `src/lib/chapters.ts` (appended, S numbers kept).
- Uncertainty sheet: catalogue item appended; JSON through `scripts/import-presentations.mjs`.
- No runtime AI; all content static.
