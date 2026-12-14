# Finish the longer scenarios (Exam Studio stays for subscribers)

## Change
- Exam Studio keeps sign-in and subscription as it is now.
- When the background writing run finishes, add the longer scenarios to the app. Answers, options and question numbers stay the same.
- Check the result without signing in: confirm the longer text replaces the one-line cases, and that short sign or result-only stems are unchanged.
- If any one-line scenarios are left once writing credit runs out, say how many.

## Technical details
- Copy `/tmp/unitlen/out.json` to `public/exam/lengthened.json`, which `loadUnit` reads as an overlay through `applyLengthened`.
- Add a test that runs `applyLengthened` on a real unit: every key in the overlay replaces its stem, and nothing else changes.
- Count the stems under 45 words left after the overlay.
