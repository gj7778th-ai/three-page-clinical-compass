# Illustrated Clinical Procedures — integration package
Target Lovable project: 28c43b96-337c-4cb3-a7bb-b0d9739e6a55. This repository branch is a staging location, not confirmation of linkage to that project.
Status: specification only; original historical text and images not fully recovered. Do not publish as a completed textbook.
## Volumes
1. Original clinical procedures
2. Advanced clinical procedures
3. Illustrated skin surgery
4. Flaps, grafts and reconstruction
5. Dermoscopy and skin cancer
6. Aesthetic medicine
7. Wound care and dressings
## Implementation instructions
Audit existing routes, data, authentication, assets and console errors before edits. Preserve all existing content and functionality. Repair blank pages by distinguishing loading, empty, unauthorized, missing route and rendering error states; provide actionable error messages and retry. Test direct navigation and refresh for every chapter.
Create an owner-only archive importer for HTML, JSON, PDF and ZIP with original bytes retained in private storage. Validate MIME, size, paths and archive expansion; reject traversal and executable content. Sanitize rendered HTML. Stage imports before approval; never overwrite originals. Keep stable chapter IDs, source provenance, version history, original order, image captions and original-resolution assets. Record SHA-256 for every original file and compare imported counts and hashes; preserve tables, references and corrections. No invented replacements or summaries. Missing chapters and images explicitly marked pending recovery. Separate clinical review and image rights review before publication.
Reader: responsive chapter navigation, full-text search, image zoom, bookmarks, competency checklists, accessible typography. Use existing authentication and server-enforced subscription access; public contents and preface only; owner CRUD; print disabled. No runtime LLM or paid external APIs. Do not deploy automatically.
## Acceptance tests
- Existing routes and chapters unchanged; direct links and refresh render.
- Missing content never produces a blank page or falsely complete status.
- Import round-trip preserves original bytes and image hashes.
- Every chapter and asset mapped to source manifest; missing items listed.
- Unauthorized users cannot retrieve private assets or full chapters.
- No runtime AI calls.
- Report actual imported chapter/image counts, missing items, test results and clinical review status.
## Recovery blocker
Historical ChatGPT chapters and generated illustrations are not fully accessible. Nine uploaded filenames prefixed ._ have unavailable parsed content; obtain actual PDFs without prefix. Lovable rejected the build due to exhausted credits. This file is not the original book, a working app implementation or a verified import. Do not merge or deploy without review.
