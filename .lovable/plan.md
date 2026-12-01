# Add the GP Atlas blurb before the foreword

## What changes
- The Foreword page gets a new opening section, "About GP Atlas", that comes before the foreword text. It uses the final blurb from the uploaded document word for word, laid out as:
  - Title "GP ATLAS", strapline "One Stop General & Family Practice. One Stop Postgraduate Medicine. Look No Further." and the line "Navigate Medicine. Master Knowledge. Elevate Your Practice."
  - Three opening paragraphs ("Why search a thousand sources…", "Welcome to GP Atlas…", "Whether you practise in…") and "Explore general and family practice…", ending with "Learn differently. Think critically. Practise confidently. Excel internationally."
  - "Who is GP Atlas for?" as a bulleted list of seven groups.
  - "What awaits you?" as eight short numbered cards (Comprehensive General & Family Practice through Lifelong Learning & Professional Development). The exam list (AMC, RACGP, ACRRM, RCGP, GMC/PLAB, MRCP, MRCEM, MRCPCH, international and other exams) goes inside card 5.
  - Closing section: "Medicine is vast. Your learning doesn't have to be fragmented." with its paragraphs, then "Don't just study medicine. Understand it. Question it. Challenge yourself. Master it."
  - Footer band: "Your Knowledge. Your Confidence. Your Clinical Excellence. Without Borders."
- The ChatGPT notes, the book-search steps and the PowerShell commands in the document are left out.
- A clear divider and the existing "Foreword" heading follow the blurb, so the foreword text itself is unchanged.
- In the Book contents, the existing Foreword card is relabelled "About GP Atlas & Foreword" so readers see that the blurb comes first.

## Technical details
- src/routes/foreword.tsx: add a static `<section>` above the current foreword content, styled with the existing sheet-title and section colours. Update the head description.
- src/routes/book.tsx line ~98: change the link text only.
- Browser check on /foreword: the blurb heading appears above the "Foreword" heading.
