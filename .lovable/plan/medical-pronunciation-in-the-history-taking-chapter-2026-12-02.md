# Medical Pronunciation in the History Taking chapter

## What you will get
- A full "Medical Pronunciation Handbook" page in the History Taking chapter, opened from a button at the top of that chapter in the Book.
- Every part of your upload is kept and tidied: how to read the guide, all ~300 difficult terms and eponyms (French, German, Greek/Latin, Scandinavian, Japanese and others), specialty terms (neurology, respiratory, microbes and more), pronunciation tricks for non-English-speaking doctors, the 230 international patient names (Irish, Arabic, Turkish, African, South Asian and others) and respectful phrases for checking a patient's name.
- Refinements: chat leftovers removed ("You said", ChatGPT headers, page footers, links), broken tables rebuilt, numbering kept, a search box to filter terms, and printable layout.
- Flagged "AI-drafted, unreviewed", as with other recovered chat guides.
- The existing 13 History Taking topics and all S numbers stay unchanged.

## Not included
- No audio recordings (the upload has none). The offline practice ZIP mentioned in the upload was not attached, so flashcards are not copied.

## Technical details
- New deterministic script `scripts/build-pronunciation-guide.py` reads the PDF, strips chat/page artefacts, rebuilds term tables, writes `public/chat-guides/medical-pronunciation.html` (no AI).
- Register it in `src/lib/chatGuides.ts`; add a guide link in the History Taking chapter block in `src/routes/book.tsx` (no new topic entry, so S numbering is untouched).
- Add one line to AGENTS.md; browser-check the page and search.
