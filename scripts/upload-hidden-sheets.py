#!/usr/bin/env python3
"""Pack unfinished-part sheets (src/data/cond, drafts/hidden-sheets) into /tmp/hidden/*.json for upload to the private
hidden-sheets storage bucket (conditions.json, procedure-atlas.json, procedures.json). Re-run and re-upload after edits."""
import json, glob, os
os.makedirs("/tmp/hidden", exist_ok=True)
for pat, key in (("src/data/cond/*.json", "conditions"), ("drafts/hidden-sheets/*.json", "procedure-atlas"), ("drafts/hidden-sheets/procedures/*.json", "procedures")):
    name = lambda f: os.path.basename(f)[:-5]
    # condition sheets are requested by plain number ("1"), while files are zero-padded ("0001.json")
    d = {(str(int(name(f))) if name(f).isdigit() else name(f)): json.load(open(f)) for f in sorted(glob.glob(pat))}
    json.dump(d, open(f"/tmp/hidden/{key}.json", "w"), separators=(",", ":")); print(key, len(d))
