# Clinical evidence audit — stage 1
Run from repository root: python scripts/clinical-audit/clinical_evidence_audit.py --limit 200 --skip 0

The existing twelve batch manifests define the review population. Source and draft hashes are recorded, identity conflicts fail closed, source drift and existing approval hold a sheet. Risk ordering puts urgent presentations first, then high-risk drug/disposition flags. The inventory covers every mapped review record; the review packets contain up to 200 selected sheets, their references, field-level claims and evidence requirements. Repeat with --skip 200 only against the same unchanged snapshot; after any changes regenerate the queue and reconcile by hash. Do not treat a moving offset as a permanent completion ledger.

Flags are review prompts, not established clinical errors. Exact full condition matching avoids shared-word treatment inference. References without URLs may be valid books or subscription resources. The script does not access or verify sources, check dosing against a formulary, generate clinical text, edit source or draft content, or approve publication. Clinician and claim-level reference review remain necessary. No paid model or runtime calls. Existing paid automation gate remains disabled; no auto-merge.

Outputs are audit-output/clinical-evidence-inventory.json and audit-output/clinical-evidence-review-packets.json. Tests: python -m unittest discover -s scripts/clinical-audit -p 'test_clinical_evidence_audit.py'.
