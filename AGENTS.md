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
- Presentation sheets are JSON in src/data/cardio/NNN.json and src/data/pres/NNNN.json (catalogue n); condition write-ups are src/data/cond/NNNN.json (conditions.json n); all loaded on demand via import.meta.glob — why: thousands of sheets would bloat the bundle. Catalogue (src/data/catalogue.json) is grouped into chapters in src/lib/chapters.ts; textbook topics use s="@<Chapter name>". Display numbers P#/C#/S# are computed in chapters.ts.
- Standard history question sets live in src/lib/historyTemplate.ts and render on a dedicated page 1b via HistoryFull — why: static, credit-free, and page 1 has no room.
- Treatment evidence grades come from conditionMgmt[].evidence, falling back to the static keyword map in src/lib/evidence.ts — why: credit-free coverage for older sheets.
- GP Atlas template data (18 GP domains, category overrides, admin workbook, family pattern boxes) lives in src/data/refs/gpatlas.json, accessed only via src/lib/gpAtlas.ts — why: static, credit-free, one place to update when new template versions arrive.
- Administrative/ethical/paperwork presentations render AdminSheets (6 formats from src/data/refs/admin-formats.json, kind via adminKind in src/lib/nonClinical.ts) instead of the clinical sheets — why: certificates, forms, complaints and dilemmas need their own steps, credit-free.
