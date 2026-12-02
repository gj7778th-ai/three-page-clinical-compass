# Paediatric circumcision: complete illustrated procedure

The first version is already in Part 4, with an instrument tray picture and a simple six-step diagram. This plan brings it up to the full specimen standard. The picture tool refuses realistic genital images, so every new picture is a clean drawn schematic.

## What gets added
1. **Anatomy & danger zones diagram:** a side view and a cross-section showing the foreskin, glans, corona, frenulum and frenular artery, the meatus, and the dorsal nerves at 10 and 2 o'clock.
2. **Nerve block diagram:** injection points for the dorsal penile nerve block and ring block, with the lidocaine dose worked out by weight (max 3 mg/kg).
3. **Plastibell sizing and placement diagram:** bell sizes 1.1–1.7 cm, how to choose a size, and a correct versus a too-small bell.
4. **Improved six-step diagram:** clearer, larger panels with captions.
5. **Second technique, for older boys:** a short section on sleeve and dorsal-slit surgical circumcision under general anaesthesia, with its own step diagram. It is framed as "know when to refer".
6. **Aftercare picture for parents:** a nappy-change care strip and red-flag signs (bleeding, no urine for 8 hours, ring still on at 14 days, swelling behind the ring).
7. **Pre-procedure checklist box:** check for hypospadias, chordee and buried penis, vitamin K, family bleeding history, weight and dose.

The page stays marked "AI-drafted, unreviewed" and stays hidden on the published site with the rest of Part 4.

## Technical details
- A new deterministic script, scripts/build-circumcision-diagrams.py, writes the SVGs into public/procedures/. The current inline SVG generator moves into this script.
- public/procedures/paediatric-circumcision.json gets new keys: `checklist`, `altTechnique` (steps for older boys) and `images`.
- src/lib/procedurePages.ts maps the new image keys. The /procedure/$slug page renders `checklist` and `altTechnique` only when they are present, so the toenail page is unchanged.
- To check: open /procedure/paediatric-circumcision in Playwright, confirm every picture loads, and look at a screenshot.
