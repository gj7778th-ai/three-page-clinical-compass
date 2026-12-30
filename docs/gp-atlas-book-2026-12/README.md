# GP Atlas — December 2026 book edition

Vita Clinical Education / Three Page Clinical Compass. The complete source-preserving 16-volume collection contains 2,388 numbered presentations in each edition, 66 history and examination modules in each edition, 255 emergency pathways, and six illustrated signs sections plus a preventive-guide addendum. 36,061 PDF pages including the master index.

**All 18 original files are represented in this archive.** The master index and register are stored directly; the 16 content PDFs are stored byte-for-byte as 57 binary parts in [volumes/](./volumes/). The parts are not standalone PDFs. The supplied reconstruction script restores each complete original without changes and checks the SHA-256 of every part and final file. This storage format avoids the per-request transfer limit; it does not reduce or discard clinical pages or images.

## Read the book

Start with the [master contents and index](./GP_Atlas_Master_Contents_and_Index.pdf), or use the [presentation register](./GP_Atlas_Master_Presentation_Register.csv).

To retrieve only this book from GitHub rather than checking out all project files, use Git and Python 3.10+:

```sh
git clone --filter=blob:none --sparse https://github.com/gj7778th-ai/three-page-clinical-compass.git gp-atlas-book
cd gp-atlas-book
git sparse-checkout set docs/gp-atlas-book-2026-12
python docs/gp-atlas-book-2026-12/reconstruct.py --output GP_Atlas_Book
````

Windows may use `py -3` instead of `python`. To reconstruct just one volume, add `--volume E1` (or any other volume code). The script refuses to overwrite a different existing file and verifies restored bytes before renaming its temporary file.

## Book files

| Volume | File | PDF pages | Bytes | Repository storage |
|---|---|---:|---:|---|
| A1 | GP_Atlas_A1_Illustrated_Clinical_Signs.pdf | 490 | 54,631,176 | 6 verified parts |
| E1 | GP_Atlas_E1_Emergency_Presentations_and_Management.pdf | 1337 | 14,944,832 | 2 verified parts |
| F0 | GP_Atlas_F0_History_and_Physical_Examination.pdf | 418 | 73,576,728 | 8 verified parts |
| F1 | GP_Atlas_F1_Clinical_Presentations_P0001-P0400.pdf | 6112 | 42,135,113 | 5 verified parts |
| F2 | GP_Atlas_F2_Clinical_Presentations_P0401-P0800.pdf | 4778 | 36,316,746 | 4 verified parts |
| F3 | GP_Atlas_F3_Clinical_Presentations_P0801-P1200.pdf | 5039 | 37,820,187 | 4 verified parts |
| F4 | GP_Atlas_F4_Clinical_Presentations_P1201-P1600.pdf | 4509 | 34,218,663 | 4 verified parts |
| F5 | GP_Atlas_F5_Clinical_Presentations_P1601-P2000.pdf | 2918 | 24,721,766 | 3 verified parts |
| F6 | GP_Atlas_F6_Clinical_Presentations_P2001-P2388.pdf | 2782 | 24,613,243 | 3 verified parts |
| Master | [GP_Atlas_Master_Contents_and_Index.pdf](./GP_Atlas_Master_Contents_and_Index.pdf) | 146 | 620,048 | Whole file |
| Master | [GP_Atlas_Master_Presentation_Register.csv](./GP_Atlas_Master_Presentation_Register.csv) | — | 391,443 | Whole file |
| Q0 | GP_Atlas_Q0_History_and_Physical_Examination.pdf | 205 | 32,330,658 | 4 verified parts |
| Q1 | GP_Atlas_Q1_Clinical_Presentations_P0001-P0400.pdf | 1227 | 19,088,498 | 2 verified parts |
| Q2 | GP_Atlas_Q2_Clinical_Presentations_P0401-P0800.pdf | 1227 | 19,219,375 | 2 verified parts |
| Q3 | GP_Atlas_Q3_Clinical_Presentations_P0801-P1200.pdf | 1227 | 19,089,352 | 2 verified parts |
| Q4 | GP_Atlas_Q4_Clinical_Presentations_P1201-P1600.pdf | 1227 | 20,461,441 | 2 verified parts |
| Q5 | GP_Atlas_Q5_Clinical_Presentations_P1601-P2000.pdf | 1228 | 21,126,125 | 3 verified parts |
| Q6 | GP_Atlas_Q6_Clinical_Presentations_P2001-P2388.pdf | 1191 | 22,024,576 | 3 verified parts |

The [manifest](./manifest.json) contains the exact byte counts, SHA-256 hashes and part paths. The [reconstruction utility](./reconstruct.py) uses only the Python standard library.

Clinical reference review resources; not an independent clinical accuracy audit. The original presentation IDs and all existing clinical content remain unchanged. These PDFs are stored outside the application's public asset directory. The existing owner/editor dashboard contains a link to this archive; public entitlements, printing controls, publication and application visibility were not changed.
