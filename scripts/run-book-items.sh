#!/usr/bin/env bash
# Owner 15 Dec 2026: original items from book topic seeds (drafts/book-topics); resumable per seed via exam-checkpoints.json.
for spec in "crash-sba mcq" "mccqe-bank mcq" "oxford-specialties mcq" "oxford-surgery mcq" "crash-research mcq" "crash-sba emq" "oxford-surgery osce" "oxford-specialties cce" "oxford-specialties kfp"; do
  set -- $spec; per=2; [ "$2" = mcq ] || per=1
  node scripts/generate-exam-items.mjs --format $2 --book $1 --calls 2000 --per $per --no-import | tee /tmp/book-last.log | tail -1
  grep -q '"stopped"' /tmp/book-last.log && { echo "stop $spec"; exit 3; }
  echo "done $spec"
done
