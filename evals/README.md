# Evals

Scripts that run the plugin, outside Obsidian, on two public long-term memory benchmarks. Results are in the
[main README](../README.md#how-well-it-remembers). Datasets and run outputs are not in this repository; put them in
`evals/<benchmark>/runs/`, which git ignores.

Run the commands from the repository's root, with the `ampup-memory` server installed in `~/.local/bin` (or its path in
`BINARY` when building). Every vault is read by the plugin itself (`scripts/harness/run.js`). Answers are
graded with each benchmark's own judge prompt, through your signed-in Claude Code (no API key needed).

**Before you start:** if you use the AmpUp Memory plugin for Claude Code, these runs make hundreds of `claude -p`
calls. The scripts set `AMPUP_MEMORY_HOOKS=off` so those calls don't open memory sessions; keep it set in any script
you add.

## LongMemEval

Download `longmemeval_s_cleaned.json` from [LongMemEval](https://github.com/xiaowu0162/LongMemEval).

```sh
# one vault per question: each chat session becomes a dated note in History/
CLAUDE_MODEL=claude-opus-5-5 EXTRACT_MODEL=claude-haiku-5-5 \
  node evals/longmemeval/build.js evals/longmemeval/runs/longmemeval_s_cleaned.json evals/longmemeval/runs/mine <question id>...

# read, ask and grade each vault; safe to stop and start again
AS_OF=1 WORKERS=2 JUDGE_MODEL=claude-opus-5-5 sh evals/longmemeval/run-headless.sh evals/longmemeval/runs/mine

# optional: compare question by question with other systems' per-question CSVs (task_id,correct)
node evals/longmemeval/compare.js evals/longmemeval/runs/mine <dir with CSVs>
```

Each question has its own history of about 50 conversations, so each vault is read from scratch: about 20 minutes
per question on a laptop. Each worker runs its own memory server; keep `WORKERS` low on a 16 GB machine.

## LoCoMo

Download `locomo10.json` from [LoCoMo](https://github.com/snap-research/locomo).

```sh
node evals/locomo/build.js evals/locomo/runs/locomo10.json evals/locomo/runs/mine <upstream trace.jsonl.gz> 40   # 40 questions per conversation
sh evals/locomo/run.sh evals/locomo/runs/mine
```

Categories 1-4 are asked (category 5, adversarial, is left out, as in the published runs) and graded with the judge
prompt from Mem0's LoCoMo evaluation.

## Held-out questions

Fixes found with these benchmarks are written as general rules with examples from everyday notes, never from test
questions, and are then checked on questions that weren't looked at during development. `build.js` takes the
question ids to use (LongMemEval) or `EXCLUDE` (a JSON list of ids) and `SEED` (LoCoMo), so a fresh sample can be drawn.
