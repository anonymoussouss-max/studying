#!/usr/bin/env bash
set -euo pipefail
OUT=${OUT:-/tmp/kg-phase2}
REPO=${REPO:-/vercel/sandbox/repo}
export NODE_PATH=/tmp/pw/node_modules
export PLAYWRIGHT_BROWSERS_PATH=/tmp/pw-browsers
mkdir -p "$OUT"
END=${END:-600}
FAILS=0
cd "$REPO"
while true; do
  LAST=$(node -e '
    const fs=require("fs"),p=process.argv[1];let m=100;
    if(fs.existsSync(p))for(const l of fs.readFileSync(p,"utf8").split("\n")){if(!l.trim())continue;try{const r=JSON.parse(l);if(r&&r.n&&r.n>m)m=r.n;}catch(e){}}
    console.log(m);' "$OUT/runs.jsonl")
  if [ "$LAST" -ge "$END" ]; then echo "done through run $LAST"; break; fi
  FROM=$((LAST+1)); TO=$((FROM+9)); if [ "$TO" -gt "$END" ]; then TO=$END; fi
  echo "batch $FROM-$TO"
  if node tools/review-runs.cjs --from="$FROM" --to="$TO" --seed=${SEED:-20261212} --out="$OUT"; then
    FAILS=0
  else
    FAILS=$((FAILS+1)); echo "batch $FROM-$TO exited non-zero ($FAILS)"
    if [ "$FAILS" -ge 3 ]; then echo "stopping after 3 consecutive batch failures"; exit 1; fi
    sleep 20
  fi
done
