# Condition sheet importer (Vol 2)

## Goal
Let finished condition monographs (C#) be added to the atlas safely in batches, the same way presentations are, without renumbering, overwriting, or adding AI-written clinical text.

## Steps (build order)
1. Confirm how condition sheets are currently stored and packaged (file naming, manifest entries, existing schema in src/data/cond) before writing code.
2. Add `scripts/import-conditions.mjs`, modelled on `scripts/import-presentations.mjs`:
   - Reads a folder of condition JSON files.
   - Validates the whole batch first; one bad file stops the batch.
   - Checks each file's number and title against the official condition catalogue.
   - Requires the full monograph sections (short, long, mc, questions, references) and rejects placeholders.
   - Dry-run by default; `--write` creates files only if they do not already exist; bytes are kept unchanged.
   - Afterwards the existing packaging step copies sheets and refreshes the manifest.
3. Add tests beside the existing importer tests: rejects unknown number, rejects title mismatch, rejects missing sections, refuses overwrite, dry-run writes nothing, accepted file appears in coverage.
4. Document the workflow in README and add one rule to AGENTS.md.
5. Check the coverage page shows newly imported conditions as available.

## Content source
Clinical text must come from externally authored, source-reviewed JSON supplied by the owner. The chat drafts (e.g. C2215–C2227) were never saved and are not imported automatically; they can be imported only if the owner supplies them as files after review.

## Technical details
- Output path: src/data/cond/<4-digit number>.json.
- Shared validation helpers may be extracted from the presentation importer without changing its behaviour.
- No runtime AI, no new paid services.
