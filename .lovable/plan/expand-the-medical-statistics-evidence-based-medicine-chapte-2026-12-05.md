# Expand the Medical Statistics & Evidence-Based Medicine chapter

## Goal
Turn the current chapter (25 short sections, mostly bullet lists and small cards) into a detailed, boxed, at least 10-page chapter. Every existing word, diagram, formula card and link stays; new material is added around it.

## What the reader will see
Each of the 25 numbered sections gets a consistent set of coloured boxes:

```text
┌ Key idea (teal)            ─ one-paragraph plain explanation
├ How to calculate (blue)    ─ formula + step-by-step worked GP example with numbers
├ Worked 2×2 / table         ─ where relevant (risk, diagnostic tests, NNT)
├ Clinical pearl (green)     ─ how it changes a real consult decision
├ Common trap (rust)         ─ classic misreading / exam pitfall
├ Exam tip (purple)          ─ how RACGP AKT/KFP and AMC ask it
└ Check yourself             ─ 2–3 quick questions, answers hidden until tapped
```

New sections added after section 25 (numbering of 1–25 unchanged):
26. Asking and searching: PICO → sources (Cochrane, TG, RACGP guidelines, NICE), search strategy, filters
27. Appraising an RCT step by step (randomisation, concealment, blinding, ITT vs per-protocol, loss to follow-up) with a filled checklist box
28. Appraising a diagnostic accuracy study (QUADAS-2 in plain words) and a cohort/case–control study
29. Appraising systematic reviews and meta-analyses (PRISMA, heterogeneity I², fixed vs random effects, publication bias)
30. Levels of evidence and grades of recommendation: NHMRC levels, GRADE certainty, how TG/RACGP guidelines label them
31. Absolute risk tools in Australian practice: CVD risk calculator, AUSDRISK, FRAX/Garvan — interpreting and explaining them
32. Communicating risk to patients: natural frequencies, icon arrays (drawn diagram), framing, shared decision-making aids
33. Applying evidence to the individual: external validity, multimorbidity, frailty, deprescribing, patient values
34. Quality improvement and audit in general practice: PDSA cycle (diagram), run charts, practice data
35. Research ethics, conflicts of interest, spin, predatory journals, reading pharma material critically
36. EBM worked cases: five end-to-end GP scenarios (statin decision, PSA request, D-dimer use, new drug rep claim, screening question) each walking question → evidence → numbers → advice
37. One-page formula & interpretation summary box (printable) plus a glossary of every term A–Z

New diagrams (drawn inline, no external pictures): evidence pyramid, 2×2 table template, Fagan nomogram sketch, icon array (100 people), PDSA cycle, forest plot annotated, Kaplan–Meier annotated.

Headings, sub-headings and key words in colour and bold, matching the owner's formatting rule; tables scroll sideways on phones rather than wrapping vertically.

## Length
Target 10–14 printed A4 pages of new content on top of the existing text (roughly 9,000–12,000 added words).

## Content standards
Own words, Australian sources first (RACGP, AFP/AJGP, TG, NHMRC), plus NICE, BMJ, Cochrane, CEBM Oxford; generic names only; no brand names; references listed at the end of each new section.

## Technical details
- Edit only `scripts/build-medical-statistics.py`: add box helpers (`box(kind, title, html)`), CSS classes `.ms-box.key/.calc/.pearl/.trap/.exam/.check` (no yellow; teal, blue, green, rust, purple), `<details>` for self-check answers, new SVG diagram functions, and new section data appended after existing ones.
- Regenerate `public/chat-guides/medical-statistics.html`; verify old text is still contained in full (diff check of previous text against new output).
- Add a small test that the built chapter keeps all 25 original headings and has ≥37 numbered sections.
- Check desktop and phone views in the browser; commit.
