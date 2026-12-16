#!/usr/bin/env python3
"""Check one authored record file against the Part 5 specialty record standard without touching the catalogue.
  python3 scripts/check-incoming.py drafts/specialty-conditions/incoming/NN.txt"""
import sys, os, shutil, subprocess, tempfile, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = sys.argv[1]
text = open(src, encoding="utf8").read()
if not text.lstrip().startswith("# DOMAIN:"):
    print("File must start with the line '# DOMAIN: <chapter name>'"); sys.exit(1)
tmp = tempfile.mkdtemp()
try:
    for f in ("sources.json", "pr43-numbers.json", "numbers.json"):
        shutil.copy(os.path.join(ROOT, "scripts/specialty-conditions", f), tmp)
    shutil.copy(src, os.path.join(tmp, "90-incoming.txt"))
    code = open(os.path.join(ROOT, "scripts/build-specialty-conditions.py")).read().replace('SRC = os.path.join(ROOT, "scripts/specialty-conditions")', f'SRC = {tmp!r}')
    code = code.replace('ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))', f'ROOT = {ROOT!r}')
    p = os.path.join(tmp, "b.py"); open(p, "w").write(code)
    r = subprocess.run([sys.executable, p, "--check"], capture_output=True, text=True)
    print(r.stdout[-6000:], r.stderr[-2000:]); sys.exit(r.returncode)
finally:
    shutil.rmtree(tmp, ignore_errors=True)
