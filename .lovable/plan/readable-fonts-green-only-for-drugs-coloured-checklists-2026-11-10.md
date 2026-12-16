# Readable fonts, green only for drugs, coloured checklists

## What changes
1. **Bigger, readable text on every page** — sheets will no longer shrink text below about 7pt (currently they can drop to 5.2pt). If a page is too full, it spills onto a continuation page instead of shrinking the text.
2. **Green only for medicine names and doses** — in the treatment table, the whole medicines paragraph is green today. It will become normal black text, with only the drug names and doses (e.g. "paracetamol 1 g", "500 mg bd") picked out in green. Drug classes stay blue.
3. **Checklists in their own colour** — the 10-point safety check and the GP Domains and Consultation checklist, plus the safety-netting ticks, get a distinct purple tick box and heading so they stand out from clinical content.

## Technical details
- `FitSheet` in `src/components/Sheets.tsx`: raise the minimum font size from 5.2pt to 7pt and allow the sheet to grow taller (print break) rather than shrink further.
- Add a small helper that highlights drug and dose tokens (matching known drug names from `standardTx`/`p.drugs` plus dose patterns like `\d+ ?(mg|g|mcg|mL|units)`) and wraps only those in `text-sec-green`; apply it to `c.medicines` and "All drug options".
- `ConsultDomains.tsx` and the `Ticks` safety-net list: use a purple checklist style (`text-sec-purple`, purple ☐).
- No AI calls, so no credits used.
