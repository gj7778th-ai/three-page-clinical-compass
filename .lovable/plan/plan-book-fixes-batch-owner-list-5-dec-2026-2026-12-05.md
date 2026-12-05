# Plan: Book fixes batch (owner list, 5 Dec 2026)

Each item is first checked in the app, then fixed. No P, C, S or PR numbers change; merged sheets keep the old number as a redirect.

## 1. Cardiovascular examination
- Merge the step-by-step cardiovascular examination guide into the S15 cardiovascular examination sheet as one page, keeping every word and picture of both.
- Old address opens the merged sheet.

## 2. Chapter 15 Skin — rash pathway
- Add the DVA EVE rash description mnemonic beside PMSPETAL in the rash pathway, as a coloured box with each letter explained.

## 3. Chapter 28 Adolescents — gender dysphoria
- Complete the gender dysphoria presentation in the full sheet format (history, MSE and risk, differentials, investigations, Australian care pathways and referral, consent and capacity in minors, safety-netting). Mental-health rules apply: no ABCDE.

## 4. P228 placement
- Move P228 from the gynaecology chapter to Men's Health (or Urology if the topic is urinary). Number unchanged.

## 5. Chapter 54 Diagnostic panels
- Restore the missing Diagnostic panels content in chapter 54.
- Retitle P1754 to "Doctor, I need a blood test for a health check": advice on interpreting results, no medicines section.
- Merge P1746 into it; P1746 redirects to P1754.
- Rename "Combined pathology" to "Combined pathology and imaging" in chapters 54 and 55.

## 6. Chapter 56
- Find the missing, unwritten article and write it (flagged AI-drafted, unreviewed).

## 7. Chapters 63 and 64
- Find the duplicate pair in each chapter and merge each pair into one sheet, keeping all content; second number redirects.

## 8. Chapter 65 — Atlas of signs
- Complete the incomplete atlas entries.
- Merge the open physical signs articles into one article in this chapter.

## 9. Chapter 66
- Rename to "Clinical Guides and Resources".

## 10. Clinical pathways
- Centre step numbers and put arrows centred between steps.

## 11. Last 48 hours of chats
- Search chat history from 3–5 Dec 2026, list every pending request (e.g. search with example prompts, CCE/OSCE/StAMPS task progression with Prompt and Exam Material tabs, scrotal pain blue-dot sign, peripheral nervous system presentations, logo and copyright on every page, tables not wrapping vertically), add them to the roadmap and complete them.

## Checks
- Open each changed sheet on desktop and phone; check Book lists, Prev/Next and old links.

## Technical details
- Placement and renames in src/lib/chapters.ts and catalogue.json; numbers kept in presentation-numbers.json.
- Merges: keep both sheet files' content in one JSON; redirect via catalogue alias.
- Pathway arrows: shared pathway stylesheet in the guide renderer.
