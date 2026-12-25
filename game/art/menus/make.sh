#!/bin/bash
# make.sh script.py name name ...    Makes each picture as its own job, two at a time. Put QUICK=1 in front for small rough ones.
cd "$(dirname "$0")"; f=$1; shift
printf '%s\n' "$@" | OMP_NUM_THREADS=2 xargs -P 2 -I{} sh -c "${PYTHON:-python3} $f {} 2>&1 | grep -v 'WARNING\|^\$\|Deprec\|use_nodes\|W.use\|warn(' | tail -12"
