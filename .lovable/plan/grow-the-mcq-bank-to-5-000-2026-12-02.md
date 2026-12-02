# Grow the MCQ bank to 5,000

Exam Studio currently has 3,459 MCQs (latest rebuild). About 1,550 new questions are needed.

## Steps
1. Write new MCQs at development time with the existing writer (`generate-exam-items.mjs --format mcq --cap 5000`), 8 per call, until the bank reaches 5,000.
2. Every new question follows the rules already in place plus today's:
   - story 3–5 lines (about 45 words); vitals, BMI, results and medicines as dot points
   - type mix 30% diagnosis / 30% management / 25% investigation / 15% treatment
   - 5 short, similar-length choices that are plausible, relevant and distracting — never absurd, unrelated or answer-revealing
   - no source named, invented patient names, own wording and numbers
   - no single result that gives the diagnosis away; titles hidden until answered
3. Topics spread across all chapters, prioritising those with the fewest MCQs; difficulty assigned 40/40/20.
4. Rebuild Exam Studio, confirm the count reaches 5,000, and spot-check questions in the app. Items stay marked "AI-drafted, unreviewed".

## Technical details
- Writer prompt: add facts[] output and a choices rule (no absurd/unrelated/revealing options); gate rejects items whose stem has inline vitals/doses or options that name the answer's key words elsewhere.
- Importer already drops MCQs failing plausibleMcq; `facts` merged as in refit.
- Runs in background alongside the current refit job; zero runtime AI.
