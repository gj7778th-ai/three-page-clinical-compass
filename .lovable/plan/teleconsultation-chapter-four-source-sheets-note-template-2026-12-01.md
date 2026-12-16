# Teleconsultation chapter: four source sheets + note template

All new sheets sit in Clinical Guides, chapter 5 "Teleconsultation", after the two existing sheets. Owner wording stays unchanged and gets no "unreviewed" warning, except the new note template (see below).

## Sheets
1. **Teleconsultation Shortcuts** – from the shortcuts file. Keeps its headings, tables and lists.
2. **Telehealth Clinical Reference Handbook** – from the clinical reference handbook, keeping the same layout.
3. **Universal Teleconsultation Safety Checklist (one page)** – the PDF shown as its original one-page image at full width, with the checklist text below so it can be searched.
4. **GP Telehealth Clinical Workspace** – the ZIP's interactive workspace (search panels, differentials, diagnostic panels), kept in its original design and opened full-screen from the chapter. Its own note stays: "not independently clinically validated".
5. **Teleconsultation Note Template** (new, clinician-ready) – fill-in sections for:
   - consent to telehealth, call type (video/phone), and who else is present
   - identity check (2 identifiers), the patient's current location and a callback number, plus an emergency contact
   - history (presenting problem, SOCRATES, red flags, medicines, allergies)
   - remote examination done (observed or patient-performed) and its limits, stated explicitly
   - assessment and differentials
   - management, prescriptions and referrals
   - time-bound safety-netting with teach-back
   - follow-up and when the patient must be seen in person
   It includes a "Copy note" button for pasting into clinical software. Fields stay in the browser only, and nothing is stored or sent. Marked "AI-drafted, unreviewed" because I am writing it.

## Technical details
- Extend `scripts/build-telehealth-guide.py`: pandoc DOCX→HTML for shortcuts and reference handbook; PDF page rendered with pdftoppm and uploaded with lovable-assets, plus pypdf text; ZIP `index.html` copied byte-for-byte to `public/telehealth-workspace/index.html` (with data.json if referenced) and linked from a guide entry that opens it.
- Large outputs (shortcuts ~126k words) stay as static files under `public/chat-guides`, fetched on demand.
- Note template: new route `/telehealth-note` with a static form component. It has no database, and copying uses the clipboard. It is linked from chapter 5 and from the main teleconsultation sheet.
- Add entries to `src/lib/chatGuides.ts`; add roadmap item; browser-check each sheet opens and the note copies.
