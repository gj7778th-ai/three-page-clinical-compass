#!/bin/sh
# DEVELOPMENT ONLY. Loops scripts/generate-exam-items.mjs through every format until targets are met.
for f in mcq emq kfp stamps cce osce; do bun scripts/generate-exam-items.mjs --format $f --calls 700; done
