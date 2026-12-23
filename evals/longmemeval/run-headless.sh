#!/bin/sh
export AMPUP_MEMORY_HOOKS=off # no AmpUp Memory sessions or advice for eval calls (they hit staging)
# Runs each vault in <out>/questions.json through the plugin outside Obsidian, at low priority: waits for its
# extraction, asks its question, stops its server, grades it, and prints the running score.
# Several workers can run at once, each on its own vault (each vault has its own ports). Worker k only starts a new
# vault while at least MIN_FREE + (k-1) * STEP percent of memory is free, so extra workers pause by themselves when
# the machine is busy and the first one keeps going. Safe to stop and start again: answered vaults are skipped.
#   evals/longmemeval/run-headless.sh <out>
#   WORKERS         vaults at once, at most (default 3)
#   MIN_FREE, STEP  free-memory percentage worker 1 needs, and how much more each extra worker needs (default 20, 10)
#   WAIT_MINUTES    longest wait for one vault's extraction (default 90)
#   PASSES          times to go over the list, retrying vaults whose extraction didn't finish (default 2)
#   JOIN=1          add workers to a run that is already going (doesn't clear its claims)
#   FRESH=1         start each memory from nothing (default: keep what earlier runs extracted)
set -u
out=$(cd "$1" && pwd) || exit 1; here=$(cd "$(dirname "$0")/../.." && pwd)
WORKERS=${WORKERS:-3}; PASSES=${PASSES:-2}
free_pct() { memory_pressure 2>/dev/null | awk -F': ' '/free percentage/ {gsub("%","",$2); print $2}'; }
# Claude Code answers a one-word prompt, or we are rate-limited / offline: then wait, instead of extracting nothing.
claude_ok() { echo "Reply with the word ok." | claude -p --model claude-haiku-5-5 --tools "" --strict-mcp-config --setting-sources "" \
  --settings '{"disableAllHooks":true}' --no-session-persistence >/dev/null 2>&1; }
say() { echo "$(date '+%d %H:%M') $*"; }
mkdir -p "$out/answers"; rows=$(node -e 'for (const q of require(process.argv[1])) console.log(q.id + "|" + q.vault)' "$out/questions.json")
# Claims from a run that was stopped are stale. JOIN=1 adds workers beside a run that is still going: keep its claims.
if [ "${JOIN:-0}" != 1 ]; then for row in $rows; do rmdir "${row#*|}"/.claim* 2>/dev/null; done; rmdir "$out/.gradelock" 2>/dev/null; fi

worker() {
  k=$1; need=$(( ${MIN_FREE:-20} + (k - 1) * ${STEP:-10} )); pass=1
  while [ $pass -le "$PASSES" ]; do
    for row in $rows; do
      id=${row%%|*}; vault=${row#*|}
      ans="$out/answers/$id.md" # outside the vault, so a later run never reads an old answer back in as a note
      [ -s "$ans" ] && continue
      [ $pass = 1 ] && [ -e "$ans.partial" ] && continue # extraction didn't finish: that's pass 2's job
      [ $pass -gt 1 ] && [ ! -e "$ans.partial" ] && continue # later passes only retry those (not vaults still running)
      while [ "$(free_pct)" -lt $need ]; do sleep 60; done
      mkdir "$vault/.claim$pass" 2>/dev/null || continue # another worker has it
      until claude_ok; do say "[w$k] Claude Code isn't answering (usage limit or offline); trying again in 15 min"; sleep 900; done
      ask=$(node -e 'const q = require(process.argv[1]).find((q) => q.id === process.argv[2]); console.log(q.ask)' "$out/questions.json" "$id")
      [ "${FRESH:-0}" = 1 ] && rm -rf "$vault/.ampup-memory"
      say "[w$k] start $id (pass $pass, $(free_pct)% memory free)"
      ( cd "$out" && WAIT_EXTRACTED=${WAIT_MINUTES:-90} OUT="$ans" nice -n 15 node "$here/scripts/harness/run.js" "$vault" "$ask" > "$out/$id.log" 2>&1 )
      pkill -f "serve org [0-9]* --local $vault/" 2>/dev/null # never leave its server behind (the slash: "abc" must not match "abc_abs")
      status=$(grep -E '^\[(extracted|gave up)' "$out/$id.log" | tail -1)
      # An answer from a half-extracted memory isn't a fair test: keep it aside and retry on the next pass.
      case "$status" in "[gave up"*) [ $pass -lt "$PASSES" ] && mv "$ans" "$ans.partial" 2>/dev/null;; esac
      say "[w$k] done $id: $status"
      until mkdir "$out/.gradelock" 2>/dev/null; do sleep 2; done # one grader at a time (results.json)
      QUIET=1 nice -n 15 node "$here/evals/longmemeval/grade.js" "$out" | grep -v '^$'
      rmdir "$out/.gradelock"
    done
    pass=$((pass + 1))
  done
}

k=1; while [ $k -le "$WORKERS" ]; do worker $k & sleep 20; k=$((k + 1)); done
wait
node -e 'const fs=require("fs"),o=process.argv[1],q=require(o+"/questions.json"),m=q.filter((x)=>!fs.existsSync(`${o}/answers/${x.id}.md`));console.log(m.length?`NOT ANSWERED: ${m.length} of ${q.length}: ${m.map((x)=>x.id).join(" ")}`:"all "+q.length+" answered");process.exit(m.length?1:0)' "$out"; rc=$?
say "finished"; exit $rc
