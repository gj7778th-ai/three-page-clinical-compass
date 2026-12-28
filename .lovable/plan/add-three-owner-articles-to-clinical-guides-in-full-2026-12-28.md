# Add three owner articles to Clinical Guides, in full

## What you uploaded

| Article | Size | Sections |
|---|---|---|
| Drug-induced nutritional deficiencies | about 1,100 words | 9 sections: commonly prescribed medicines, antiepileptic and neurological medicines, antibiotics and anti-infectives, other medicines and substances, mechanisms, reverse index (nutrient → medicines), clinical recognition, practical GP monitoring, prescribing pearls |
| Diseases and syndromes with updated names (December 2026) | about 2,100 words | 15 sections: recent name changes, then 14 specialty tables (previous name, new or preferred name, reason) and the closing "Important" note |
| Clinical Mimics and Masqueraders | about 5,800 words | 20 system sections of "condition vs condition" pairs with distinguishing features and the urgent-flag marker |

None of the three exists in the app yet.

## What will be built

Three new Clinical Guides, each carrying every table, row, note and warning from your article, in the same order and wording.

1. **Drug-Induced Nutritional Deficiencies** — placed in **Prescribing**, with a link from the Therapeutic Nutrition handbook and the Therapeutic Diets volumes, as your article suggests.
2. **Modern Disease Nomenclature – New and Former Names** — placed in **GP Aids – Diagnostic Clues**. Both the new and the former name stay in the text so either can be found by search.
3. **Clinical Mimics and Masqueraders – conditions that mimic each other** — placed in **GP Aids – Diagnostic Clues**, beside "Not-to-Be-Missed Clinical Clues" and the Dyads/Triads chapter, with a link from the Shuttlecock article's Masquerades section.

## What is left out (your prompts and chat lines only)

- The opening prompt line of each file ("medications causing dietary deficiencies", "What are new names of various diseases and syndromes.", "create a list of diseases and syndrome which mimivk each other…").
- The word "push" at the end of the names file.
- Chat remarks addressed to you rather than to readers: "This would make a valuable standalone chapter in GP Atlas…", "Suggested GP Atlas placement…", "I recommend adding a dedicated section in Part 5…" with its list of proposed entry fields, "It has not yet been inserted into your GP Atlas application", and the closing wish-list of future features in the mimics file.

Everything else is kept. If you want any of those remarks kept as text, say so.

## Presentation

- Same look as the other owner chapters: numbered headings, proper tables that wrap on a phone, bold condition and medicine names, crimson for urgent/time-critical pairs (no yellow).
- Abbreviations expand on first use through the existing display rule; your wording is not rewritten.
- Generic medicine names only, as in your text.
- No visible draft label, per your standing rule; the record of origin is kept in the audit file.

## Points I will flag, not change

- The names article states dated renamings (for example polycystic ovary syndrome → "polyendocrine metabolic ovarian syndrome, May 2026"; Sjögren disease, 2025). I will keep your text exactly and list in the audit file any renaming I cannot confirm from an official source, for your review.
- The article's own caution — that some entries are preferred synonyms or revised classifications rather than one-to-one replacements — stays at the top of the guide.
- The mimics article's caution that distinguishing features are clues, not exclusion criteria, stays at the top.

## Technical details

- One deterministic script, `scripts/build-owner-articles-dec28.py`, converts the pasted text (cells one per line, blank-line separated) into tables under the detected column headers and writes `public/chat-guides/drug-induced-nutritional-deficiencies.html`, `modern-disease-nomenclature.html` and `clinical-mimics-masqueraders.html`. It asserts that every source line other than the listed dropped lines appears in the output, in order.
- Source text copied unchanged to `drafts/chapter-sources/` so the build can be re-run.
- Three entries appended to the end of `CHAT_GUIDES` in `src/lib/chatGuides.ts` (`owner: true`), so no existing guide number changes; reading position set through `READ_BEFORE`.
- "See also" links added to the nutrition, not-to-be-missed and shuttlecock guides as appended lines only.
- Test added: the three guides are listed, each has its expected number of sections (9, 15, 20), the prompt lines are absent, and existing guide numbers are unchanged.
- Audit note in `docs/audits/owner-articles-20261228.md`: dropped lines, row counts per section, unverified renamings.
- Checks: build log, tests, desktop and phone view of each guide and of the Clinical Guides list. No database change, no permissions change, no AI calls, nothing published.

## Still outstanding from earlier (not part of this request)

- Step 11 empty columns and the Medication Reference: writing run stopped for credits at 296 of 4,422 batches; nothing applied.
- Step 11 Rare and Masquerades collapsed by default: agreed, not built.
- Foreword: 17 stray lines to remove: agreed, not built.
