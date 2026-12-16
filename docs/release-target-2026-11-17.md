# GP Atlas + Exam Studio: one-week release gate (target 17 Nov 2026)

This is a target and acceptance plan, not a claim that unfinished chapters are validated or that the app is deployed.

## Clinical Atlas release criteria
- Preserve all existing presentation/condition IDs, original authored content, and navigation.
- Verify app builds and that presentation search, chapter routes, mobile layout and error handling work.
- Track separately: existing, AI-generated/unreviewed, clinician-reviewed, pending and failed.
- Do not label generated sheets as clinically verified; inspect red flags, dose units, contraindications, investigations and references before public release.
- Prioritise failed or partially generated items before unrelated catalogue entries; preserve partial successes.
- Run a small paid generation test and review its output before raising daily throughput.
- 200/day is a target, not guaranteed output. Increase hard_max_per_run and per-run budget only after reviewing API costs, validation quality and runtime. Keep source metadata honest.
- Scheduled workflow uses Melbourne-local 10am guard; never automatically merge clinical content or deploy.

## Exam Studio release criteria
- Preserve separate draft PR #1 and blueprint governance.
- Build a functional topic-selector and examination blueprint viewer, clearly labelled as planning-only until verified questions exist.
- For real practice questions, require source-linked answer key, distractor rationales, exam-specific format, review state and safety checks.
- Do not present proposed question weights as official college distributions.

## Release decision
- Private preview can include clearly labelled draft/unreviewed content for testing.
- Public clinical release must exclude unreviewed generated chapters and unsafe or incomplete clinical pathways.
- Record a tested deployment URL and a dated release checklist before announcing launch.
