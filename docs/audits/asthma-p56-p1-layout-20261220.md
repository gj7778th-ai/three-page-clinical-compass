# Asthma P56 — P1 layout audit, 20 December 2026

## Scope and persisted change
- Existing catalogue 62, display P56, route /p/62; no duplicate or renumbering.
- Added redesign metadata only; all pre-existing source fields retain their original semantic hash.
- No saved presentation override exists for key 62 (Lovable Cloud read query, this turn).
- No publication, image generation, permissions changes, or other-topic rollout.

## Original content inventory and preservation
- [x] `id` — retained; original content preserved.
- [x] `number` — retained; original content preserved.
- [x] `title` — retained; original content preserved.
- [x] `shortTitle` — retained; original content preserved.
- [x] `subtitle` — retained; original content preserved.
- [x] `objectives` — 5 entries; original content preserved.
- [x] `triage` — 2 fields; original content preserved.
- [x] `history` — 2 fields; original content preserved.
- [x] `riskFactors` — 4 entries; original content preserved.
- [x] `examination` — 6 entries; original content preserved.
- [x] `investigations` — 5 entries; original content preserved.
- [x] `riskTool` — 4 fields; original content preserved.
- [x] `pathway` — 6 entries; original content preserved.
- [x] `differentials` — 3 fields; original content preserved.
- [x] `conditionMgmt` — 4 entries; original content preserved.
- [x] `chronicPrevention` — 5 entries; original content preserved.
- [x] `drugs` — 7 entries; original content preserved.
- [x] `interactionAlerts` — 4 entries; original content preserved.
- [x] `specialPopulations` — 11 entries; original content preserved.
- [x] `patientEducation` — 5 entries; original content preserved.
- [x] `followUp` — 4 entries; original content preserved.
- [x] `referral` — 4 entries; original content preserved.
- [x] `takeHome` — 5 entries; original content preserved.
- [x] `safetyNet` — 3 entries; original content preserved.
- [x] `references` — 6 entries; original content preserved.
- [x] `presentation` — retained; original content preserved.
- [x] `discriminators` — 6 entries; original content preserved.
- [x] `positiveFindings` — 4 fields; original content preserved.
- [x] `ecgPatterns` — 0 entries; original content preserved.
- [x] `homeRemedies` — 3 entries; original content preserved.
- [x] `homeCare` — 4 entries; original content preserved.
- [x] `procedures` — 4 entries; original content preserved.
- [x] `gpDomains` — 7 fields; original content preserved.
- [x] `masquerades` — 5 entries; original content preserved.
- [x] `notToBeMissed` — 5 entries; original content preserved.
- [x] `drugSexHistory` — 3 entries; original content preserved.
- [x] `openingQuestions` — 6 entries; original content preserved.
- [x] `closingQuestions` — 4 entries; original content preserved.
- [x] `aiDrafted` — 2 entries; original content preserved.
- [x] `template` — 8 fields; original content preserved.
- [x] `variantDdx` — 4 entries; original content preserved.

## Reader checks
- Steps 1A/1B, 2A/2B, 3–19 and GP Domains retain the P1 order.
- All 14 canonical history areas and six original respiratory questions are included; original opening scenarios and discriminator details remain expandable.
- Four original management regimens appear in Step 12; all seven original medicine doses, cautions and PBS source labels are retained in Step 14. Five detailed template medicine records remain expandable.
- Original differential lists supplement the existing matrix, preventing omitted descriptions.
- Existing individual-source gate withholds unsupported diagnostic accuracy numbers from validated numerical display; original claims remain in JSON.
- Asthma does not inherit the chest-pain ECG caution or a false claim that its historical care-plan items were checked.

## Verification
- 16/16 focused tests passed (asthmaMasterTemplate + chestPainFormatting).
- Running app checked as owner at 1280×1800 and 390×844: red/amber/green card, expandable ABCDE, history and medicine navigation, original doses and references, no horizontal mobile page overflow.
- P1 regression: master reader still opens without asthma-specific card.
- Browser page errors: zero. Independent code review: clean, zero findings.
- Platform build log: build OK after code and test changes.

## Clinical review limitations — unresolved
- This was a layout migration, not comprehensive prescribing or diagnostic revalidation.
- Original inhaler regimens conflict in places; product-specific strengths, maximum inhalations, contraindications and prescribing need clinician/source review.
- Original fixed spirometry cut-offs, unsupported spacer delivery percentage, historical MBS numbers and source reference currency need review.
- Original numerical accuracy claims have no individual supporting source; do not treat them as verified.
- The action card uses the existing asthma template safety-net text. Emergency escalation was cross-checked against National Asthma Council primary-care guidance, Asthma Australia first-aid guidance and GINA 2025. These checks do not validate all original claims.
- Site maintenance gate remains unchanged: signed-out readers see maintenance; owner can view asthma.
- Published site has not been updated.
