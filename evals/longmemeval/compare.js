// Compares this run with AmpUp Memory's published LongMemEval-S results, on the questions both have answered.
// Usage: node evals/longmemeval/compare.js <out dir> <dir with the upstream CSVs>
// Each CSV is one published arm, one row per question: task_id,correct (e.g. benchmarks/results/longmemeval-s/*.csv
// from github.com/A79-ai/ampup-memory).
const fs = require("fs"), path = require("path");
const [out, up] = process.argv.slice(2);
const ours = JSON.parse(fs.readFileSync(path.join(out, "results.json"), "utf8")).filter((r) => r.response != null);
const arms = fs.readdirSync(up).filter((f) => f.endsWith(".csv")).map((f) => {
  const rows = fs.readFileSync(path.join(up, f), "utf8").trim().split("\n").slice(1).map((l) => l.split(","));
  return { name: f.replace(".csv", ""), score: Object.fromEntries(rows.map((r) => [r[0], r[1] === "1"])) };
});
const pct = (a, b) => (b ? `${((100 * a) / b).toFixed(1)}%` : "-");
const shared = ours.filter((r) => r.id in arms[0].score);
const mine = shared.filter((r) => r.correct).length;
console.log(`${ours.length} answered here; ${shared.length} of them are in the published set (${Object.keys(arms[0].score).length} questions).\n`);
console.log(`On those ${shared.length}:`);
console.log(`  this plugin                   ${pct(mine, shared.length)}`);
for (const a of arms) {
  const right = shared.filter((r) => a.score[r.id]).length;
  const won = shared.filter((r) => r.correct && !a.score[r.id]).length, lost = shared.filter((r) => !r.correct && a.score[r.id]).length;
  console.log(`  published ${a.name.padEnd(19)} ${pct(right, shared.length).padEnd(7)} (all published: ${pct(Object.values(a.score).filter(Boolean).length, Object.keys(a.score).length)}; plugin won ${won}, lost ${lost})`);
}
