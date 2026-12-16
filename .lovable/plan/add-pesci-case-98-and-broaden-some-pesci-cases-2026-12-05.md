# Add PESCI case 98 and broaden some PESCI cases

## 1. PESCI case 98 from your upload
- Turn the uploaded adolescent confidentiality case into PESCI 098 in the Adolescent/professionalism section, keeping your wording.
- Candidate brief shows only what you wrote for the candidate: Emily, 15, attending alone about a personal matter, worried about her parents finding out. The contraception request, condom failure, safeguarding and marking stay hidden until submit.
- Your five tasks become the five examiner questions in order. The patient answers from your "disclose only when asked" table go into the prompts and exam material. Model answers, marking points and the critical fail gate come from the examiner sections of your upload.
- The PESCI list goes from 99 to the full 100 cases, and the case is checked through to submit on desktop and phone.

## 2. Broader 5–6 task PESCI cases
- Pick 20 cases, two from each of the 10 sections, and favour complex topics such as chest pain, suicidal ideation, child safeguarding, domestic violence, refusing treatment, chronic kidney disease and diabetes.
- Keep each case's existing tasks word for word. Add 1–2 new examiner questions so each case has 5–6 tasks, each asking for a wider discussion:
  - rural or after-hours limits and transfer
  - cultural safety, including Aboriginal and Torres Strait Islander patients
  - medicolegal duties, mandatory reporting and documentation
  - team-based care and care plans (MBS 965/967)
  - prevention and population health
  - managing uncertainty and open disclosure
- Each new task gets an examiner prompt, a model answer, 5–8 marking points and Australian sources. It is flagged "AI-drafted, unreviewed" like the rest of the bank.
- New tasks follow the concealment standard: they ask about context and never name the diagnosis before submit.
- Case numbers and existing tasks don't change. The case list shows the new question count, and the timer for 6-task cases goes up to 15 minutes.

## Technical details
- Case 98: a deterministic parser in scripts/build-pesci-98.mjs maps the upload sections to the PESCI JSON shape. It creates public/exam-studio/pesci/PESCI-098.json (exclusive create), then rebuilds the PESCI index. The source is copied to drafts/exam-studio-src/pesci/case-098.txt.
- Broaden: scripts/broaden-pesci.mjs --cases <ids> is dev-time only and uses openai/gpt-6.1-terra. It appends tasks marked added:true and backs up originals to drafts/ai-generated/pesci-backup. A gate requires 5–6 tasks, and every new task needs a prompt, a model answer of 120–220 words and 5–8 points.
- After both steps, rerun the concealment pass on PESCI so the case 98 brief is included.
