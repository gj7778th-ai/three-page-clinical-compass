#!/bin/sh
# Waits for the presentation writer to finish, then writes the care plan sheets.
while pgrep -f run-presentation-batches.mjs >/dev/null; do sleep 60; done
bun scripts/generate-care-plans.mjs
