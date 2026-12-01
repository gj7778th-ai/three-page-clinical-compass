# Add "Therapeutic Diets, Fitness & Rehabilitation Exercises" chapter

The uploaded 33-page PDF (ChatGPT chat export) becomes a static guide, built the same way as the Drug Safety chapter.

## What the user will see
- A new guide page: "Therapeutic Diets, Physical Fitness and Rehabilitation Exercises" covering healthy eating plate, food-group serves and portions, therapeutic diets, weight loss, fitness, and exercises for neck, shoulder, elbow/epicondylitis, wrist, carpal tunnel, ulnar entrapment, trigger finger, TMJ, back, knee, ankle sprain, pulled muscle, post-surgery and cardiac rehabilitation.
- Tables kept as tables; headings coloured like other guides; labelled "AI-drafted, unreviewed".
- A highlighted link card on the Therapeutics chapter (next to Drug Safety), plus links from Preventive Care and the musculoskeletal chapter.
- Listed in the guides index; copy/print protection same as other guides.

## Technical details
- New `scripts/build-lifestyle-guide.py` (deterministic, modelled on `scripts/build-drug-safety.py`): copy PDF to `drafts/chat-extracts/raw/Therapeutic_Health_Chapter.pdf`, extract text/tables, strip ChatGPT headers/footers ("You said", URLs, timestamps), strip any trade names, write `public/chat-guides/lifestyle-diet-exercise.html`.
- Add entry to `src/lib/chatGuides.ts` (group "Lifestyle & Rehabilitation").
- Add link cards in `src/routes/ref.$slug.tsx` for Therapeutics, Preventive Care and Musculoskeletal slugs.
- Record rule in AGENTS.md.
- Verify in browser that the guide opens and tables render.
