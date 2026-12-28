# Correct the GP Atlas foreword

## Targeted correction
Replace the disjointed material before **1. Comprehensive coverage of everyday clinical presentations** with a proper introductory passage. The current opening contains imported assistant commentary, promotional drafts, unrelated website titles and material repeated in later sections.

Proposed introduction:

> General practice begins with people, not confirmed diagnoses. Patients bring symptoms, concerns and problems that require careful listening, focused assessment and sound clinical judgement. The challenge is to recognise common conditions while remaining alert to serious illness, less familiar diagnoses and clinical masquerades.
>
> GP Atlas brings together clinical presentations, reference guides and examination practice to support that process. Its purpose is to help readers connect history and examination findings with appropriate investigations, differential diagnosis, management, referral and safety-netting.
>
> This is an educational reference, not a substitute for individual patient assessment or current local guidance. Australia is the default clinical context; international guidance must be interpreted within its stated jurisdiction.

Keep the foreword title, examination-preparation note, contents navigation and all ten numbered sections in their current order. Preserve substantive owner-authored material; relocate any unique useful introductory detail to its relevant existing section rather than discarding it.

## Remove imported debris
Remove unrelated website/search titles under the numbered headings, including the Knox Gardens/Wantirna clinic line. Remove assistant-facing wording such as “I would incorporate…” and “Suggested final tagline…”. Keep genuine clinical and educational prose, the reader message and useful closing material.

## Technical details
Check the source record at `drafts/chapter-sources/gp-atlas-foreword.json` and the generation path before implementing. Apply the cleanup through a repeatable, foreword-specific process so regeneration cannot reintroduce the unwanted text. Record removed fragments and any relocated substantive paragraphs in an audit. Preserve the existing URL and guide identifier. Do not modify Steps 11/13, permissions or other book parts for this correction.

## Validation
- Verify all ten original numbered headings, section content and contents links remain.
- Add a focused check preventing chat commentary and identified unrelated titles from returning.
- Check the foreword opening and navigation on desktop and phone.
- Check the latest build results; report exactly what changed.
- No publishing or deployment.
