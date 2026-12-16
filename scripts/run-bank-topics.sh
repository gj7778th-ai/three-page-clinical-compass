#!/usr/bin/env bash
# Owner 15 Dec 2026: every bank topic (scripts/exam-bank-topics.json) in each format, one call per topic, in topic order.
# Usage: scripts/run-bank-topics.sh "amc ccfp plab2 nac nzrex mrcgp fracgp facrrm frnzcgp mrcgp-int"
for b in $1; do
  n=$(python3 -c "import json;print(len(json.load(open('scripts/exam-bank-topics.json'))['$b']))")
  for f in mcq emq kfp osce cce; do
    [ "$b" = amc ] && [ "$f" = osce ] && continue  # 143 original AMC OSCE stations plus 57 already in
    per=2; [ "$f" = osce ] || [ "$f" = cce ] || [ "$f" = kfp ] && per=1; [ "$f" = emq ] && per=1
    node scripts/generate-exam-items.mjs --format $f --bank $b --calls $n --per $per --no-import || { echo "stop $b $f"; exit 3; }
    echo "done $b $f"
  done
done
