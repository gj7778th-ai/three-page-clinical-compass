# Plan: link your pictures to sheets automatically, and dot-point the Not to miss column

## 1. Your pictures on matching sheets (no credit)
- A matching step reads each of your ~400 picture titles and groups, and links a picture to a sheet only when the picture's topic words match the sheet's topic (title, other names, and the conditions in its differentials). Example: "Herpes Zoster Ophthalmicus" goes to the shingles and red-eye sheets, not to every eye sheet.
- Strict rules to avoid wrong placements: at least one specific disease word must match (general words such as "pain", "clinical", "signs", "atlas" do not count); radiology pictures go under Investigations, clinical photos and signs under Physical Examination; at most 3 pictures per sheet; procedure diagrams are never used.
- Snippets: when a large poster covers many conditions, the sheet shows it as a small framed thumbnail with its title, opening full size on tap, so it fits the box. Cutting one panel out of a poster is done only for posters you name, as I did for shingles.
- Your hand-placed pictures always win; automatic ones are added after them.
- A review list on the Owner page shows every automatic link (picture, sheet, matched word) with a Remove button, so you can take off any wrong one. Your edit, replace and delete picture tools stay unchanged.

## 2. Not to miss column in dot points
- In the "Not to be missed" and "Masquerades" tables, the text cell becomes short dot points: key features, then "Exclude with:" and each test on its own point.
- Same dot points in the Step 11 table's Group D (red) and Group E (blue) rows, and in the stacked phone view.
- Wording stays the same; it is only split at semicolons, commas between tests and "·".

## Check
- Open shingles, chest pain, a radiology-heavy sheet and an administrative sheet in the browser; confirm right pictures, sizing, and dot points.

## Technical details
- New script scripts/match-plates.mjs (deterministic) builds src/data/refs/plate-links.json { sheet: [{sha256, section, word}] } from public/data/uploaded-clinical-plates.json and catalogue/sheet ddx names, with a stop-word list and the existing procedure-plate guard; test for a few known matches and non-matches.
- picturesFor() merges PRESENTATION_PICTURES first, then plate-links (deduped by url); removals stored in content_overrides kind "plate-link".
- Sheets.tsx lines ~244–250 and Step11Matrix D/E cells render via the existing toPoints/<Points>.
