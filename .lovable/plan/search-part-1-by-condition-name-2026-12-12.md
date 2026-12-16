# Search Part 1 by condition name

## What you will see
When you type a condition in the Part 1 search box (for example "asthma", "gout" or "Bell palsy"), a results panel opens above the chapters. The results are grouped:
1. **Presentations:** every sheet where the condition appears as a cause in the differentials, not only in the title, with the best matches first.
2. **Physical examination sheets:** for example Respiratory or Facial nerve.
3. **Atlas and clinical plates:** pictures whose names or captions mention the condition.
4. **Clinical guides and guidelines:** guide articles, care plans, emergencies, GP Aids and reference chapters.
5. **Exam Studio:** how many MCQ, EMQ, KFP and station questions mention it, each linking to Exam Studio with the search already filled in.

Other names also work. For example, "Bell palsy" also finds "facial nerve palsy", and "heart attack" finds "myocardial infarction". The chapter list below still filters as it does today.

## Technical details
- A new build script, scripts/build-search-index.py, reads only packaged files:
  - presentation titles, differentials and synonyms (public/data/pres)
  - exam module titles and headings
  - atlas and plate captions
  - chatGuides, care plans and emergency titles
  - Exam Studio item topics, counted per format
- It writes one small compact file, public/data/search-index.json, that maps each word to the items it appears in. It is fetched only when the user first types, so nothing is added to the app bundle and no AI runs.
- Synonyms come from the sheets' own other-names fields, plus a short alias list in src/lib/searchSuggestions.ts.
- A new SearchResults component goes in src/components and is shown in book.tsx when the search box has text. Exam Studio gets a `q` search parameter so its links open already filtered.
- Tests: a search for a condition returns at least one presentation and one guide, and aliases match.
- After adding new content, run the index script again.
