# Plan: Link the RCH, emergency and Life in the Fast Lane guidelines into the book

Sources:
- **RCH Clinical Practice Guidelines** (Royal Children's Hospital Melbourne). The guideline index has 509 entries, already fetched.
- **"Emergency institute"**: I've read this as the ACEM / Emergency Care Institute (NSW ECI) clinical tools. Tell me if you meant a different one.
- **Life in the Fast Lane (LITFL)**: the ECG library, critical care compendium and eponym pages.

## What I will build (no AI credits)
1. **New Part 3 guide: "Paediatric & Emergency Guidelines (RCH · ECI · LITFL)"** on the front page, next to the PCCM guide.
2. **RCH section:** all 509 RCH guideline titles, A to Z, each opening the RCH page. Where a title matches a sheet in your book, it also links to that P# or C# sheet.
3. **Emergency section:** an A to Z list of ECI clinical tools linked the same way.
4. **LITFL section:** the ECG library topics, which suit your ECG pages, plus the main critical care topics, linked the same way.
5. **"Further reading" links on sheets:** each paediatric and emergency presentation or condition sheet gets small links to its matching RCH, ECI or LITFL page, if one exists.

## Not included
- Their text is not copied in (copyright). The book shows titles and links only, and you read the guideline on the source site.
- No AI writing; all the matching is done by a simple script.

## Technical notes
- A static list of title, address and matched sheet number is saved in the app, and a reference page is built from it.
- Sheets look up their links in that list by their number.
