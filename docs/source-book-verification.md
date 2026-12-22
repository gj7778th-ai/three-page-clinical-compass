# Source-book verification for GP Atlas

Owner-only, page-specific review. No automatic changes. No AI on ordinary page loads, reading, search or manual editing.

## Setup (deployment operator)

1. Apply the Drizzle database migration `0023_source_book_review.sql`, including the owner-only audit history, transactional apply and guarded rollback RPCs. Existing role and override tables are reused. Types and journal are committed.
2. Configure the **server secret** `SOURCE_REVIEW_OPENAI_API_KEY` (alternatively existing server-only `OPENAI_API_KEY`). Never enter the key in public code, a client environment variable or a book file. Set optional `SOURCE_REVIEW_MODEL` to a Responses API model supporting PDF images and strict JSON schema, default `gpt-4.1`. One explicitly confirmed comparison invokes the provider and may incur charges. No automatic retry. Provider's data handling and any contractual requirements must be checked before use.
3. Build and deploy from the connected branch; test with an owner account and a non-owner account. The app will refuse analysis if the private history table is unavailable or provider is not configured.

## Owner workflow

- Open **Owner dashboard → The Book**, then the relevant chapter, presentation, condition, guide, or procedure. Click **Verify with book** in Owner tools. Procedures in both Part 4 route families now use saved text overrides while separately managed illustration assets remain sourced from their existing catalogue.
- Upload a relevant reference PDF up to 5 MB or TXT/Markdown up to 300 KB. For a large book, export only the relevant chapter/pages before uploading. Enter title, edition/year and page scope. The entire selected file (not just page range label) is sent to the configured review provider. Do not upload books without rights to use or files containing patient-identifying information. The Atlas does not persist the uploaded book or its complete extracted text.
- Choose the passages to check (up to 24 and 36,000 characters per request). Large chapters require repeated passage selections. The tool checks the selected current text, not every related chapter/sheet or illustration. The model can identify potential discrepancies, omissions, supported claims and cases with no evidence. Page labels and interpretation are suggestions, not independently authenticated citations. Open the source, check the cited location, and compare relevant current Australian guidance. Source books may be outdated or written for a different jurisdiction.
- Inspect **Current / Proposed**. Select **I checked the source — approve** only after checking the evidence; reject other findings. High-risk or guideline-difference findings require additional explicit confirmation of current appropriate guidance. Only unique, safe text replacements are eligible; stale, overlapping, missing-evidence, markup and identity/asset changes are refused. The owner may use the normal editor for other changes.
- Select **Apply approved corrections**. The server verifies the owner role again, checks the exact override revision and performs an atomic database update with an owner-only audit record. Rejected and pending findings are not applied. Source files, IDs, JSON shape and picture links are preserved. A review is not an automatic clinical sign-off, and does not mark the page reviewed.
- Open **Review history & rollback**. Rollback reinstates the exact preceding override only if no later edit has superseded it. Review history contains source title/edition/page scope, approved changes/locators and pre/post override revisions, not the book itself. Export the comparison report before applying if you need a record of rejected or pending findings.

## Security and clinical boundaries

- All paid comparison and approval/rollback endpoints require authenticated owner (admin) role server-side; RLS and database functions enforce owner-only audit access and atomic writes.
- JSON corrections may replace text leaves but not object keys, identifiers, headings, URLs, references, or image assets. HTML corrections modify literal visible text only, never tags or attributes. The app refuses ambiguous/overlapping text or stale saved revisions rather than guessing.
- Books are untrusted data. The model gets no tools or write access; strict output shape plus deterministic patches and explicit owner approval prevent automated changes. Book-based analysis does not validate actual rendered anatomical images or substitute for a qualified clinical review.
- The comparison is on demand and bounded, but processing a PDF can be costly; review small excerpts. API pricing or retention is governed by provider/account, not GP Atlas. No web search is launched by this feature. Current guideline discrepancies must be checked by the owner.

## Technical references

- OpenAI Responses file inputs: https://developers.openai.com/api/docs/guides/file-inputs
- Structured outputs: https://developers.openai.com/api/docs/guides/structured-outputs

## Tests

`src/test/sourceBookReview.test.ts` validates exact patches and structural protections; `src/test/roleAccess.integration.test.ts` includes owner/editor/reader access, atomic history, stale writes and guarded rollback. Live provider and deployment tests require the configured secret and migrated database.
