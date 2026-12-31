"""Every accepted authored batch must reach the bank; source duplicates share a key."""
import collections
import glob
import hashlib
import importlib.util
import json

spec = importlib.util.spec_from_file_location('import_exam', 'scripts/import-exam-studio.py')
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)
packaged = {item.get('repair_key') for path in glob.glob('exam-bank/exam-studio/*-*.json') for item in json.load(open(path)).get('items', [])}
accepted, rejected = collections.Counter(), collections.Counter()
missing = []
for path in sorted(glob.glob('drafts/ai-generated/exam/*.json')):
    document = json.load(open(path))
    if not isinstance(document, dict): continue
    for fmt in module.FMT:
        for item in document.get(fmt, []) if isinstance(document.get(fmt), list) else []:
            if not isinstance(item, dict) or item.get('replaces_scenario'): continue
            if not module.valid(fmt, item) or (fmt == 'mcq' and not item.get('owner_ebm') and not module.plausible_mcq(item)):
                rejected[fmt] += 1
                continue
            key = module.key(fmt, item)
            if not key: continue
            accepted[fmt] += 1
            repair_key = item.get('repair_key') or fmt + ':' + hashlib.sha256(key.encode()).hexdigest()
            if repair_key not in packaged: missing.append((path, fmt, item.get('title', item.get('theme'))))
assert not missing, missing[:20]
print('All accepted generated batch items are packaged:', dict(accepted))
print('Draft rows rejected by existing validity gates (not silently published):', dict(rejected))