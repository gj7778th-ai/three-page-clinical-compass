#!/bin/sh
# DEVELOPMENT ONLY. Runs one writer per format in parallel; each stops at its target (see TARGET in generate-exam-items.mjs).
for f in mcq emq kfp stamps cce osce; do bun scripts/generate-exam-items.mjs --format $f --calls 2000 > /tmp/exam-$f.log 2>&1 & done
wait
