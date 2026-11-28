<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->
- Author clinical JSON in src/data/cardio, src/data/pres and src/data/cond; the build-time sheet-assets plugin copies unchanged bytes to public/data and builds a compact hashed manifest; load individual sheets by HTTP, never import or glob their contents — why: thousands of sheets must stay out of the publishing server bundle while generator paths and identifiers remain stable. Catalogue (src/data/catalogue.json) is grouped into chapters in src/lib/chapters.ts; textbook topics use s="@<Chapter name>". Display numbers P#/C#/S# are computed in chapters.ts.
- Standard history question sets live in src/lib/historyTemplate.ts and render on a dedicated page 1b via HistoryFull — why: static, credit-free, and page 1 has no room.
- Treatment evidence grades come from conditionMgmt[].evidence, falling back to the static keyword map in src/lib/evidence.ts — why: credit-free coverage for older sheets.
- GP Atlas template data (18 GP domains, category overrides, admin workbook, family pattern boxes) lives in src/data/refs/gpatlas.json, accessed only via src/lib/gpAtlas.ts — why: static, credit-free, one place to update when new template versions arrive.
- Administrative/ethical/paperwork presentations render AdminSheets (6 formats from src/data/refs/admin-formats.json, kind via adminKind in src/lib/nonClinical.ts) instead of the clinical sheets — why: certificates, forms, complaints and dilemmas need their own steps, credit-free.
- Expand reference chapters with sectioned supplements alongside unchanged source guides; append missing guide chapters after existing skills and retain all prior S identifiers — why: richer content and numbered navigation must not invalidate established links or numbering.
- Resolve presentation homes from explicit textbook tags, then official catalogue sections (including standalone sections), and only then title keywords for sectionless items; keep P identifiers in src/data/presentation-numbers.json and permit reference substitution only for explicit guide requests — why: correcting placements must not renumber sheets or replace clinical presentations with unrelated guides.
- Compute coverage from catalogue metadata and packaged manifest paths, never writer-run statistics; availability is not clinical review — why: progress must reflect content that can actually be opened.
- Import presentation JSON (external, or AI-written carrying review "AI-drafted, unreviewed" per owner decision 28 Nov 2026) through scripts/import-presentations.mjs with whole-batch validation, canonical catalogue IDs and exclusive file creation; default to dry-run and preserve bytes — why: deterministic maintenance must not generate clinical text, overwrite existing sheets or renumber links.
- Import externally authored condition JSON through scripts/import-conditions.mjs (same whole-batch, dry-run, exclusive-create rules, keyed by conditions.json numbers) — why: Vol 2 grows without AI-written text or overwriting existing monographs.
- drafts/chat-extracts holds unreviewed chat-recovered drafts outside src/data; never package or link them — why: content must be reviewed before it reaches the atlas.
- Recovered drafts reach src/data only via scripts/review-queue.mjs and the standard importers; owner (28 Nov 2026) auto-approves AI-filled sheets that pass checks, which keep review "AI-drafted, unreviewed" until owner review — why: content must stay visibly flagged and pass validation.
- Text drafts become sheet JSON only via scripts/convert-chat-drafts.mjs into drafts/chat-extracts/converted (deterministic, copies draft words, marks absent sections, exclusive create); sheets with markers stay blocked; owner (28 Nov 2026) allows AI to fill marked sections in development, recorded in aiDrafted[] with review "AI-drafted, unreviewed" shown on the sheet — why: converter itself stays deterministic and AI text stays visibly flagged.
- Recovered exam replies are split by scripts/split-exam-drafts.mjs; approved items load only into public/exam/recovered.json — why: existing exam units and IDs must never change.
