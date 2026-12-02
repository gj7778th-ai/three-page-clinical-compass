# Polish the 25 new symptom sheets (P2156–P2180)

Keep the standard presentation layout. No renumbering, and no change to any other sheet.

## Steps
1. Fix the title of P2172 so it reads "My legs and ankles are swollen." without the stray "P2172 —" prefix.
2. Check all 25 sheets for thin or empty sections: history, discriminators, differentials (common, less common, rare, masquerades, not to be missed), investigations, management, every medicine class (generic names only), GP domains, safety-netting and references.
3. Fill only the sections found thin, clinically and in the house style. Medicine fields stay empty when they are not clinically appropriate. Each sheet keeps the label "AI-drafted, unreviewed".
4. Open all 25 sheets in the preview and confirm each loads without errors or blank panels.

## Technical details
- Files: src/data/pres/2905.json–2929.json. These map to P2156–P2180 through src/data/presentation-numbers.json, which stays unchanged.
- A small audit script lists empty or short fields for each sheet. Filling reuses scripts/fill-empty-panels.mjs or apply-ai-fill.mjs, and each fill is recorded in aiDrafted[].
- The sheet-assets plugin repackages the sheets into public/data. A Playwright loop visits /p/2156…/p/2180 and checks for the sheet heading and for runtime errors.
