# Work backwards through yesterday's task list

Order: newest open item first, ending with the oldest.

1. Imaging pathways guide — own-words guide by body system: first test, when not to image, radiation and cost notes, cited to Diagnostic Imaging Pathways and RANZCR. Linked from Investigations and the Radiology Album.
2. College topic gaps — compare the uploaded AMC, RNZCGP and college topic lists with existing questions; write new MCQs, KFPs and stations for uncovered topics (checked against Australian guidelines); add a "Common exam topics" list per exam on Exam Studio.
3. Bulk picture uploader on the Owner dashboard — drag many pictures or a folder, choose a destination (exam plates, skin, radiology, exam material), dark-green banner and title added automatically, progress and retry per file.
4. Picture spaces — one hidden owner plate per sheet (several photos), one space in Physical Examination and one in Investigations; remove the automatic space under every heading; empty spaces never shown to readers.
5. Coloured headings and condition names across sheets, condition pages, exam pages and stations.
6. Candidate / Examiner switch in CBD and PESCI matching CCE, OSCE and StAMPS; examiner material hidden until submit.
7. Eye signs 045–049 (ptosis, ectropion, entropion, stye, chalazion) added to Signs from the uploaded entries.
8. Dislocation pictures and look-alikes — retry the open-licence library; place in Radiology Album and attach to new picture questions.
9. Open-licence pictures for ECG, chest X-ray and skin questions — first wave of about 50.

Still waiting on AI writing credit: Step 11 matrix, full-text sheet run, exam answer explanations, rewriting short CCE/OSCE narratives.

## Technical details
- Guide: static HTML in public/chat-guides via a build script, listed in src/lib/chatGuides.ts.
- New exam items go into public/exam/recovered.json, then import-exam-studio.py with /tmp/pool; restore kfp-original-rewrite.json after the import.
- Uploader: owner route component, uploads to guide-pictures teaching/, records in picture_overrides; banner drawn on a canvas in the browser before upload.
- Picture spaces: HeadingPictureSpaces in src/components/PictureSpaces.tsx limited to the two named sections plus the hidden plate.
- CBD/PESCI: reuse stationMode.ts in CbdPlayer.
