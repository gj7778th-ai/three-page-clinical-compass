# GP Atlas Exam Studio — Lovable implementation packet

**Start here.** Paste `01_LOVABLE_BUILD_INSTRUCTIONS.md` into Lovable Build mode (or attach all files and ask Lovable to implement that specification). The other files provide a format registry, a proposed authoring contract, a release checklist and worked miniature patterns. They are a specification, not an installed application or approved clinical question bank.

Target repository: `gj7778th-ai/three-page-clinical-compass`; existing Exam Studio branch: `feature/gp-atlas-exam-studio`. Prior guide commit: `94cf344ec2d9b18aba84bb6a60428adbca28d81e`.

Existing files to preserve and inspect:
- `src/data/exam-studio/blueprints.v1.json`
- `src/data/exam-studio/generation-policy.v1.json`
- `src/data/exam-studio/guides/medical-examination-masterclass.md`
- `src/data/exam-studio/guides/advanced-answering-techniques.md`
- `src/lib/examStudio.ts`, `src/routes/exams.tsx`
- `scripts/build-exam-generation-request.mjs`, `scripts/validate-exam-case-drafts.mjs`

The two guide chapters are already committed to the feature branch. This packet is an additional authoring/implementation instruction, not a replacement. The currently inspected policy disables live generation and scoring; preserve that release gate. No paid APIs, LLM calls or external AI credit costs at runtime. An offline authoring workflow may produce drafts for human clinical review; the deployed app serves approved static data. If an official blueprint is incomplete, do not invent rules or turn on that exam's mock mode.

Contents:
1. `01_LOVABLE_BUILD_INSTRUCTIONS.md` — full copy-ready instruction.
2. `02_FORMAT_REGISTRY.json` — proposed machine-readable format profiles (not official scoring data).
3. `03_ITEM_CONTRACT.schema.json` — proposed versioned authoring JSON Schema.
4. `04_WORKED_PATTERNS.md` — original illustrative stems and answer/marking patterns for every format.
5. `05_ACCEPTANCE_TESTS.md` — implementation and clinical release checklist.

The official blueprint and clinical references must be verified for the specific sitting before publishing. No changes have been applied to Lovable or GitHub by creating this ZIP.
