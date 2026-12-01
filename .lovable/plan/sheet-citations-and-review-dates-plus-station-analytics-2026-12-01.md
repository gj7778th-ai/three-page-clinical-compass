# Sheet citations and review dates, plus station analytics

## 1. Citations and review dates on presentation sheets

### What is there now
All 2,064 sheets list references as plain text (about 13,500). About 7,900 have no year, a few have impossible future years, and no sheet records a review date.

### Steps
1. Turn each reference into a numbered citation shown at the foot of every sheet: source, edition, year, and a "where to check" link to the publisher's home page (RACGP, TG, AMH, NICE and others), never a made-up deep link.
2. Mark each citation:
   - "No year given" when the year is missing
   - "Check year" when the year is impossible
   - "May be superseded" when it is more than 5 years old
3. Add a review box at the top of each sheet showing Last reviewed, Reviewed by and Next review due (2 years after the review, which you can change later). Sheets never reviewed show "Not yet reviewed".
4. As owner, you get a "Mark reviewed" button next to the existing Review/Edit tools that records today's date. Subscribers see the dates but not the button.
5. Add a list for you only, sorted by review status: overdue, never reviewed, and sheets with flagged citations.

### Technical details
- `src/lib/citations.ts` parses reference strings and maps publisher keywords to home-page URLs from a fixed table. Tests cover year parsing and flags.
- Review dates are stored as a new `review_meta` field inside the existing owner override record, so no new table is needed and only the owner can write. Static sheet files stay unchanged.
- The `/owner` page gets a Review status tab.

## 2. Station analytics (generated CCE, OSCE, StAMPS)

### Steps
1. Record three moments in the built-in visitor analytics:
   - Station submitted: format, station number, generated or original
   - Self-mark recorded: format, score %, pass or fail, critical error yes or no
   - Station retried: format, station number
2. No answer text or personal data is sent.
3. You can then ask me for pass rates, average scores and retry counts per format.

### Technical details
- Add `track?` to the existing `__lovableEvents` type in `src/lib/lovable-error-reporting.ts`.
- Add calls in `StationPlayer.tsx` `finish`, `handleSaveSelfMark` and `restart`, for the events `project.station_submitted`, `project.station_scored` and `project.station_retried`.
- Register them in `.lovable/events.json` and run a schema check.
- Events appear only from the preview or published app, not local checks.

## Note
The app's goal metric is "presentation sheets opened each week", and no event tracks it yet. It can be added later if you want.
