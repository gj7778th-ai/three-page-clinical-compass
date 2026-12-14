# Plan: a more attractive look for the Atlas chapters

Applies to the Atlas home, the Imaging chapters (Radiology Album, imaging pathways guides), the Pathology chapters (pathology and haematology atlases, imaging inside pathology), the Clinical plates page (all 13 picture chapters), the Signs page and the picture atlas guides (Clinical Picture Atlas, Radiology Album, pathology and haematology atlases). Words, pictures, numbering and your edit/replace/delete tools stay exactly as they are.

## Chapter opening
- A dark-green banner across the top of each chapter with the chapter name, a one-line description and the picture count; a small white "GP ATLAS" badge in the corner (matches your picture banners; no yellow).
- A row of chapter "chips" (Radiology, Dermatology, Neurology, Eye & ENT, Genetics, Pathology, Examination, Mental Health, Functional Medicine, Cardiovascular, Women & Children, Anatomy), each with its own colour and an icon, so readers jump between chapters in one tap.
- A search box that filters pictures by title within the chapter.

## Picture cards
- Each card gets a dark-green header strip with "GP ATLAS" and the picture title (the web banner you asked for), a soft shadow, rounded corners and a gentle lift on mouse-over.
- Pictures shown whole (no cropping) on a light background of equal height, so the grid lines up neatly.
- The chapter colour shows as a thin line under the header, so each chapter has its own identity.
- Tap to enlarge stays as it is.

## Atlas home
- Chapter tiles in a grid: icon, chapter colour, name, picture count and three small preview thumbnails.
- "Show more plates" becomes a full-width button with the count left (for example "Show 24 more of 59").

## Guide pages (picture atlases)
- Section headings get coloured bands; figures get the same framed card look with captions underneath; pictures sized to fit the page.

## Imaging and pathology chapters
- Same dark-green chapter banner, with a cobalt line for imaging and a crimson line for pathology.
- Each scan or slide in a framed card: title, short caption, and the type shown as a small tag (X-ray, CT, MRI, ultrasound, blood film, histology).
- Pictures sit on a dark background for scans and a light one for slides, so detail is easier to see.
- Headings within the chapter become a side contents list on desktop and a drop-down on phones.

## Phones
- One picture per row with full-width cards; chips scroll sideways; banner text shrinks to fit.

## Check
- Open the Atlas home, Clinical plates (Radiology and Functional Medicine), Signs and the Clinical Picture Atlas guide in the browser at desktop and phone width.

## Technical details
- New tokens in src/styles.css: --atlas-banner (dark green #064e3b in oklch) and per-chapter colours (--plate-01 … --plate-13), plus a .atlas-figure style for guide HTML.
- src/components/ClinicalPlates.tsx: AtlasBanner, ChapterChips, title search (local state), PlateCard header strip; src/routes/clinical-plates.tsx and atlas.tsx use the tiles; chapter metadata (label, icon, colour) in src/lib/clinicalPlateGroups.ts.
- Guide pages styled only through CSS (.chat-guide figure/img/h2), no HTML rebuild.
