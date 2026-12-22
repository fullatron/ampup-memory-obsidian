#!/bin/sh
export AMPUP_MEMORY_HOOKS=off # no AmpUp Memory sessions or advice for eval calls (they hit staging)
# Runs each LoCoMo vault in <out>/questions.json through the plugin outside Obsidian, one vault (one memory server) at
# a time: waits for its extraction, asks its questions on that server, stops it, then grades and prints the score.
# Safe to stop and start again: answered questions are skipped.
#   evals/locomo/run.sh <out> [upstream dir]
#   ASK_PARALLEL  questions asked at once on a vault (default 2)
set -u
out=$(cd "$1" && pwd) || exit 1; up=${2:-}; [ -z "$up" ] || up=$(cd "$up" && pwd) || exit 1; here=$(cd "$(dirname "$0")/../.." && pwd)
say() { echo "$(date '+%d %H:%M') $*"; }
mkdir -p "$out/answers"
for conv in $(node -e 'console.log([...new Set(require(process.argv[1]).map((q) => q.conv))].join(" "))' "$out/questions.json"); do
  vault="$out/c$conv"
  node -e 'const q=require(process.argv[1]).filter((x)=>x.conv==process.argv[2]).map(({id,ask})=>({id,ask}));require("fs").writeFileSync(process.argv[3],JSON.stringify(q))' \
    "$out/questions.json" "$conv" "$out/q-c$conv.json"
  say "start c$conv ($(memory_pressure 2>/dev/null | awk -F': ' '/free percentage/ {print $2}') memory free)"
  ( cd "$out" && AS_OF=1 WAIT_EXTRACTED=${WAIT_MINUTES:-120} QUESTIONS="$out/q-c$conv.json" ANSWERS_DIR="$out/answers" \
      ASK_PARALLEL=${ASK_PARALLEL:-2} nice -n 15 node "$here/scripts/harness/run.js" "$vault" > "$out/c$conv.log" 2>&1 )
  pkill -f "serve org [0-9]* --local $vault" 2>/dev/null
  say "done c$conv: $(grep -E '^\[(extracted|gave up)' "$out/c$conv.log" | tail -1), $(grep -c '^\[answered' "$out/c$conv.log") answered, $(node -e 'const fs=require("fs");console.log(require(process.argv[1]).filter((x)=>!fs.existsSync(process.argv[2]+"/"+x.id+".md")).length)' "$out/q-c$conv.json" "$out/answers") not answered"
  nice -n 15 node "$here/evals/locomo/grade.js" "$out" $up | head -6
done
say "finished"
nice -n 15 node "$here/evals/locomo/grade.js" "$out" $up
