# Save all available project chats

## Scope
Save the available project conversation as one downloadable Markdown transcript in Files. The readable history currently contains 353,234 lines, approximately 41.8 MB of text. This is an export of the history available here, not a guarantee that every conversation from every project is included.

## Steps
1. Stream the available history into a temporary transcript, preserving message order, timestamps, user messages, assistant messages and recorded tool entries.
2. Check for private credentials and redact credential values if present; preserve the surrounding conversation and report any redactions without exposing secrets.
3. Verify the transcript is nonempty and includes the beginning and latest available messages. Compare line counts with the source; if no redactions were needed, compare content hashes too.
4. Save one verified file as `/mnt/documents/project-chat-history-2026-12-17.md`, without extra archives, duplicate backups or public uploads.
5. Attach the saved transcript in chat and state its verified coverage and any limitations.

## Boundaries
- No app, clinical content, permissions, billing or Git changes.
- No publishing or external uploads.
- The Part 5 monograph request is separate and is not represented as completed by this transcript export.
- File export waits for approval of the plan; this planning turn creates no transcript.

## Technical details
Read `/mnt/chat-history/messages.md` by streaming it, because filesystem size reports do not reflect its readable contents. Use a temporary file for verification before saving the single deliverable in Files. Keep the original history unchanged.
