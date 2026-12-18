# Exam Studio packaged inventory — 19 December 2026

Snapshot from committed JSON on `main` at `c77f291480de275418389845859fc41990f8a47e`, independently inspected by reading all indexed chunks and original data. Counted using the original aliases, same-ID generated/college overlap policy, valid full EMQ twin substitution, and exact scenario key used by Exam Studio. This is before online owner/editors' changes and exam-specific filters; it is not medical verification, a count of unique topics, or a count of questions compliant with each college's official format.

| Format | Raw original | Raw main | Raw college | Original-ID twins suppressed | Exact scenario repeats hidden | Selectable items | Case units |
|---|---:|---:|---:|---:|---:|---:|---:|
| MCQ | 2,154 | 8,588 | 6,896 | 989 | 76 | 16,573 | 16,573 |
| EMQ | 214 | 671 | 57 | 203 | 0 | 739 | 6,554 |
| KFP | 951 | 1,305 | 4 | 624 | 0 | 1,636 | 1,636 |
| CCE | 503 | 783 | 4 | 500 | 0 | 790 | 790 |
| OSCE | 501 | 961 | 4 | 500 | 0 | 966 | 966 |
| STAMPS | 501 | 747 | 4 | 500 | 0 | 752 | 752 |

Total selectable items across the six formats: **21,456**. Case units including EMQ vignettes: **27,271**. Each EMQ set is one selectable item, with its multiple vignettes counted separately as case units. CBD, PESCI and other independent resources are outside this inventory; so are staged/held drafts. The source banks must not be added together without applying overlap and deduplication rules.

## Defect corrected in reporting

The previous offline quality report used original + main chunks only, omitting all college-bank chunks and not selecting complete EMQ twins the way the live reader does. Its displayed count of hidden identical scenarios was a count of duplicate keys, not the number of hidden rows. Also, the original-bank index intentionally stores signed net corrections for overlap; it is not a standalone count.

The revised report reads each indexed chunk, checks count and case totals, shares the runtime selector, removes exact scenario repeats, and reports per-source counts, cases and actual levels. For legacy regression coverage the old main-only check remains separate. No question wording, answer keys, IDs, marks, files, progress aliases, or imports are altered.

Run from a full checkout: `bun scripts/exam-quality-report.ts /tmp/exam-quality-summary.json` to review; then rerun with no output argument to renew the packaged owner-dashboard summary once reviewed. Run `npm test -- src/test/examInventory.test.ts` in the configured project to test the full inventory and synthetic overlap fixtures. Automated structural checks do not establish clinical validity.
