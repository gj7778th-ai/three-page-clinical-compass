# Restore FPS stations as example dialogues

## What changes
- The Psychiatry & Mental Health chapter's "FPS practice stations" button becomes "FPS example dialogues" and opens the original dialogue page (the unchanged recovered guide, already at /guide/fps-stations).
- The timed, CCE-style FPS station player is retired: its address forwards to the dialogue page, so old links still work.
- The dialogues themselves are not edited. Their wording stays exactly as recovered.

## Technical details
- src/routes/book.tsx: change the Link to `/guide/$slug` with slug `fps-stations` and relabel it.
- src/routes/exam-studio_.fps.tsx: replace the player with a `beforeLoad` redirect to `/guide/fps-stations`. Remove the StationWorkstation use there.
- public/chat-guides/fps-stations.html stays byte-identical.
- Root AGENTS.md: replace the "FPS stations: build-fps-stations.py … played at /exam-studio/fps" rule with "FPS stations are example dialogues shown as the guide page, never played as stations — why: owner 2 Dec 2026".
- Check: the Book button and /exam-studio/fps both open the dialogue page.
