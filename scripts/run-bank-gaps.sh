#!/usr/bin/env bash
# Owner 15 Dec 2026: gaps first — per bank and format, only topics with zero items (coverage CSV); resumable per topic via drafts/ai-generated/exam-checkpoints.json (scripts/exam-checkpoints.mjs).
CSV=drafts/ai-generated/exam-topic-coverage.csv
node scripts/backfill-exam-checkpoints.mjs
for b in ${1:-amc ccfp plab2 nac nzrex mrcgp fracgp facrrm frnzcgp mrcgp-int}; do
  for f in mcq emq kfp osce cce; do
    B=$(echo $b | tr a-z A-Z); F=$(echo $f | tr a-z A-Z)
    n=$(python3 -c "import csv;r=list(csv.reader(open('$CSV')));c=r[0].index('$F');print(sum(1 for x in r[1:] if x[0]=='$B' and x[c]=='0'))")
    [ "$n" = 0 ] && continue
    per=1; [ "$f" = mcq ] && per=2
    node scripts/generate-exam-items.mjs --format $f --bank $b --gaps $CSV --calls $n --per $per --no-import | tee /tmp/bankgap-last.log | tail -1
    grep -q '"stopped"' /tmp/bankgap-last.log && { echo "stop $b $f"; exit 3; }
    echo "done $b $f"
  done
done
