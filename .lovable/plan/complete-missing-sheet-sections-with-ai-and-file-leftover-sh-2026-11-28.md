# Complete missing sheet sections with AI and file leftover sheets into chapters

You've decided to let AI write the missing sections in recovered sheets, and to move leftover sheet groups into their closest chapter, with anything that doesn't fit going into a Miscellaneous chapter.

## Part 1 — Fill missing sections (476 converted sheets, plus the 51 flagged drafts)
1. Work in batches of about 20 sheets, by chapter. For each sheet, AI writes only the sections marked "To be completed". The draft's own words stay unchanged.
2. The writing follows your saved rules: SOCRATES, then discriminating questions, then systems review; history first if stable, ABCDE first if unstable; all causes in the differentials; every medicine by generic name with doses (child, pregnancy and IV); synonyms and eponyms; GP domains; time-bound safety-netting; Australian references. Administrative, ethical and mental health topics use their own frameworks instead of ABCDE.
3. Every AI-written section is tagged "AI-drafted, unreviewed", and the sheet shows a visible notice.
4. For the 51 flagged drafts, the catalogue's number and title are used, and the heading mismatch is noted on the review page.
5. The 3 KFPs with write-in questions get list options (the correct items plus distractors), and the opioid CCE gets candidate tasks, also tagged AI-drafted.
6. Each finished batch goes on the review page. Approved batches load into the atlas and the coverage counts. Since you've already given approval, each batch loads automatically once it passes the checks.
7. This happens during development only. The published app still makes no AI calls.

## Part 2 — File leftover sheets into chapters
| Leftover group | Goes into |
| --- | --- |
| Domestic and family violence; Adult abuse, neglect and coercive control | Domestic Violence & Abuse |
| Rural, remote and resource-limited practice | Rural & Remote Medicine |
| Veterans' health; Military medicine | Occupational Medicine |
| Ethical dilemmas; Consent, confidentiality, capacity; Death certification and ethical dilemmas; Family circumstances, custody and child requests; Missed or delayed diagnosis | Dilemmas in General Practice |
| Bereavement-related assessment | Psychiatry & Mental Health |
| Refugee, migrant and culturally responsive medicine | Travel Medicine |
| Organ donation and transplantation | Oncology & Palliative Care |
| Public health and quality improvement; Practice systems and governance; Practice access and difficult consultations; Doctors' health and conduct; Forensic medicine; Prison medicine | Miscellaneous (new chapter) |
| General & Undifferentiated (57) | Stays as it is |

P numbers, links and bookmarks don't change. Only the chapter a sheet is listed under changes.

## Technical details
- Write the drafts in-agent, as JSON patches applied to `drafts/chat-extracts/converted/*`. Each filled field is recorded in an `aiDrafted: [fieldPaths]` list, and the sheet gets `review: "AI-drafted, unreviewed"`. The reader shows a banner when that is set.
- Update `review-queue.mjs` so the "To be completed" marker blocks loading only while it is still present.
- Update the AGENTS.md rules on chat drafts to match the new owner decision.
- Part 2: add the sections to existing `CHAPTERS[].sections` in `src/lib/chapters.ts`, and add a "Miscellaneous" chapter for the rest. `presentation-numbers.json` is untouched.
- Checks: P identifiers are the same before and after, every catalogue item still has exactly one chapter, and AI-drafted sheets show the notice.
- Scale: about 25 batches, which will take many turns and use credits.
