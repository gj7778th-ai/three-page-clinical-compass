# Yard laceration station — CCE, OSCE and StAMPS

## What exists now
No CCE, OSCE or StAMPS station on a garden or yard laceration; the existing wound stations are diabetic foot ulcers. So three new stations will be added rather than modifying old ones.

## The case
Opening line: "Doctor, I have a wound." A 40s adult cut the forearm/hand on a rusty garden tool or broken pot while working in the yard, with soil in the wound; brief kept to 80–120 words, details given only when asked.

## Critical errors (automatic fail in all three formats)
1. Does not explore or look for a foreign body (history of glass/metal/wood/soil, inspection under good light, consider X-ray or ultrasound for radio-opaque or deep FB).
2. Does not irrigate / clean the wound adequately before closure.
3. Does not ask tetanus immunisation status and act on it (tetanus-containing vaccine ± tetanus immunoglobulin for a tetanus-prone wound per the Australian Immunisation Handbook).

## Station content
- Tasks in order with answer boxes: history, examination (neurovascular, tendon, FB), investigations, management (irrigation, anaesthesia, closure vs delayed closure, antibiotic decision, tetanus), safety-netting and follow-up.
- Staged prompts if the candidate skips FB search, irrigation or tetanus.
- Full marking checklist, the three critical errors, and a detailed model answer with references (Immunisation Handbook, Therapeutic Guidelines, RACGP).
- Variations: CCE = consultation with a tetanus-uncertain gardener; OSCE = examination and wound-care station with a lab/X-ray result; StAMPS = rural property, delayed presentation, limited resources, with telephone-referral and transfer questions.
- Labelled "AI-drafted, unreviewed" like other new stations.

## Technical details
- Write three items as JSON in drafts/ai-generated/exam (one per format) matching the current station schema, with a `critical_errors` list holding the three fail criteria.
- Run scripts/import-exam-studio.py /tmp/pool so they join the bank without disturbing existing IDs.
- Open each in Exam Studio in the browser to confirm prompts, checklist and fail criteria show.
