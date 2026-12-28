# Repair the clinical, radiology and pathology signs chapters

## What I found (checked today, nothing changed yet)

Your uploaded layout and all 1,079 pictures still exist, but only on three side pages. The three chapters readers actually open were built from loose text and lost them.

| Page | State now |
|---|---|
| Physical and Clinical Signs | 116 printed-page stamps and 118 chat web addresses inside the text; contents list is a run-on jumble; 18 pictures in place, 121 dumped in a list at the bottom |
| Radiological Signs | 48 page stamps and web addresses; only 12 pictures in place, 325 dumped at the bottom away from their sign |
| Pathology and Microscopy Signs | 38 page stamps and web addresses; 11 pictures in place, 65 dumped at the bottom |
| Illustrated Signs Atlas – with pictures | your layout intact: 132 sections, 653 pictures beside their tables |
| Grand Atlas volumes with pictures (1) and (2) | pictures in place (426), but 86 tables are broken into pieces (a wrapped word such as "feature", "slow", "low" sits outside its table) |
| Master Catalogue | text only, 305 fragmentary tables, no pictures |

Cause: on 27–28 December the three chapters were assembled from text extracts instead of from your illustrated pages, so each sign was separated from its picture and the print debris came with it.

## What I will do

1. Rebuild the three chapters from your illustrated pages, not from loose text.
   - Every section (heading, its sign table, its picture grid, its captions and warning notes) moves as one untouched block. No picture is separated from its section, and no caption is rewritten.
   - Each of the 230 sections is assigned once to Physical and Clinical, Radiological, or Pathology and Microscopy, by its own heading. Mixed sections stay whole in the chapter that fits best, with a link from the other chapter.
   - Original section numbers and order are kept inside each chapter.

2. Remove the debris from the three chapters: printed-page date stamps, chat web addresses, repeated page titles, the jumbled contents list. Replace it with a clean contents list of section headings.

3. Mend the 86 broken tables on the two volume pages and in the rebuilt chapters: a wrapped word is rejoined to the cell it belongs to only when the fit is unambiguous; any table I cannot mend with certainty is listed for you, not guessed.

4. Signs that have text but no picture stay in their section under "Text only — picture needed", with your Upload picture button, instead of in a separate dump.

5. Remove the "Sign pictures without confirmed context" lists from the bottom of the three chapters, because every picture will be back in its own section. Caption, Hide, Delete and Replace stay on every picture.

6. The Master Catalogue address stays as a short index pointing to the three chapters. The three illustrated side pages stay as they are (apart from mended tables) as your untouched originals. No guide number changes.

## How I will avoid a repeat

- One repeatable script does the rebuild; before it writes, it counts sections, table rows, pictures and captions in your illustrated pages, and refuses to write unless the three chapters together hold exactly the same counts.
- I check each chapter on desktop and phone before telling you it is done: pictures showing beside their signs, tables whole, no stray addresses, contents links working.
- A written record lists every section, where it went, and any table I could not mend.
- Nothing published.
- This repair uses no AI writing credits: it only rearranges your own pages and pictures, so a credit shortage cannot stop it.

## Technical details

- New `scripts/rebuild-signs-chapters.py`: reads `public/chat-guides/clinical-signs-illustrated-atlas-pictures.html`, `clinical-signs-volumes-pictures-1.html`, `clinical-signs-volumes-pictures-2.html`; splits on `<h2>`; classifies by a reviewed heading map stored in `scripts/signs-section-map.json`; writes `clinical-signs-{physical,radiology,pathology}.html`. Supersedes the output of `reorganise-signs.py`, `attach-sign-pictures.py` and `list-withheld-sign-pictures.py` for those three files (scripts retained, no longer run).
- Table mending: merge `</table></div><p>fragment</p><div class="source-table"><table>` runs back into one table, appending the fragment to the short trailing cell of the preceding row; ambiguous cases recorded in `docs/audits/signs-rebuild-20261229.json`.
- Word-catalogue tables from `signs-reorganisation-source.json` that have no counterpart section are appended per chapter under "Additional catalogue tables", cleaned of print debris.
- Test `src/test/signsRebuild.test.ts`: parity of section, row, picture and caption counts; zero `chatgpt.com` or date-stamp strings; every `<img>` inside a section with a heading.
- The original PDFs are no longer in the workspace, so the illustrated pages and the 1,079 stored pictures are the source; no picture is re-extracted.
- No database, permission or route change. Parts 4 and 5 untouched.
