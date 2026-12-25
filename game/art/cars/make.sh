#!/bin/bash
# make.sh name name ...    Builds each car as its own job, then packs all of them for the game.
cd "$(dirname "$0")"; mkdir -p out
for n in "$@"; do (${PYTHON:-python3} models.py $n 2>&1 | grep -v "WARN\|Deprec" | tail -12) & if [ $(jobs -r | wc -l) -ge 4 ]; then wait -n; fi; done; wait; ${PYTHON:-python3} into_game.py
