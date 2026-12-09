# Add the guide "How to read EEG, ECG, EMG and NCS"

## What the reader gets
A new, well-formatted reading chapter, "How to read EEG, ECG, EMG and NCS", in Book under Choosing & Interpreting Pathology (beside Imaging). It also gets a link from the ECG section. It keeps all 10 of your sections word for word:
1. EEG (electrode placement, normal waves, abnormal patterns)
2. ECG
3. EMG
4. Nerve conduction studies
5. EMG/NCS in specific diseases
6. Localising lesions with EMG/NCS
7. Electrogastrography
8. GP quick-reference table
9. Not-to-miss findings
10. Learning resources

## Layout
- A contents box at the top and numbered section headings in the navy, green and rust colours (no yellow).
- The tab-separated lines become real tables, such as electrode codes, wave bands and NCS patterns.
- Brain wave bands appear as coloured cards that show their frequency.
- Not-to-miss findings appear in a red callout box.
- The blank picture spots in your text become picture slots that you and your editors can fill with Upload, Draw or Build by Lovable. Readers never see an empty slot.
- Any trade names are changed to generic names. Your note about taking "EGG" to mean ECG stays out of the reader text.

## Checks
- A test confirms that every sentence in your text appears in the page, all 10 sections are there, and there are no brand names.
- A browser check opens the page from Book and confirms the tables and headings show.

## Technical details
- `scripts/build-neurophys-guide.py` makes `public/chat-guides/neurophysiology-reading.html` without changing your words, and backs up the old version first.
- The guide is added to `src/lib/chatGuides.ts`, and the topic is added to the pathology skill chapter in `src/lib/chapters.ts`. Existing S numbers stay the same.
- The test goes in `scripts/test_neurophys_guide.py`.
- The three background question-rewording jobs keep running and aren't affected.

# Also: questions from the Family Medicine case book (Dr Faridah Amin)
- The file is a scanned case book of family medicine cases with MCQs. Its text is rough OCR, so each page is read again cleanly first, the same way as the Nasir Shah book.
- Each MCQ is reworded to Australian guidelines: generic medicine names, new patient names, a 3–6 line scenario (45–90 words), exactly 5 choices, one answer and a short explanation. The source and author names are hidden.
- Duplicates of questions already in the bank, or from the other uploaded books, are dropped. Your existing questions and their numbers stay the same.
- The questions are added with the three books still being reworded, then checked against your exam standard.

Technical: extract the pages to `/tmp/faridah`, OCR them to `drafts/chat-extracts/raw/faridah`, then run the same rewording pipeline (`openai/gpt-6.1-terra`, dev-time only). The output is merged by `import-exam-studio.py` and checked by `scripts/test_exam_rules.py`.
