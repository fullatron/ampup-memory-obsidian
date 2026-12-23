// Grades LoCoMo answers with the judge Mem0's LoCoMo evaluation uses (generous: same topic, same date or period),
// through your signed-in Claude Code, and compares them question by question with the published runs.
//   node evals/locomo/grade.js <out dir> [upstream dir with *.jsonl.gz traces]
//   JUDGE_MODEL (default claude-opus-5-5), JUDGE_PARALLEL (default 3)
// Keeps earlier verdicts (results.json) for answers that haven't changed.
const fs = require("fs"), path = require("path"), zlib = require("zlib"), { execFile } = require("child_process");
const [out, up] = process.argv.slice(2);
const JUDGE = process.env.JUDGE_MODEL || "claude-opus-5-5";
const questions = JSON.parse(fs.readFileSync(path.join(out, "questions.json"), "utf8"));

// Mem0's LoCoMo judge prompt (evaluation/metrics/llm_judge.py, ACCURACY_PROMPT).
const prompt = (q, gold, ans) => `Your task is to label an answer to a question as 'CORRECT' or 'WRONG'. You will be given the following data:
    (1) a question (posed by one user to another user),
    (2) a 'gold' (ground truth) answer,
    (3) a generated answer
which you will score as CORRECT/WRONG.

The point of the question is to ask about something one user should know about the other user based on their prior conversations.
The gold answer will usually be a concise and short answer that includes the referenced topic, for example:
Question: Do you remember what I got the last time I went to Hawaii?
Gold answer: A shell necklace
The generated answer might be much longer, but you should be generous with your grading - as long as it touches on the same topic as the gold answer, it should be counted as CORRECT.

For time related questions, the gold answer will be a specific date, month, year, etc. The generated answer might be much longer or use relative time references (like "last Tuesday" or "next month"), but you should be generous with your grading - as long as it refers to the same date or time period as the gold answer, it should be counted as CORRECT. Even if the format differs (e.g., "May 7th" vs "7 May"), consider it CORRECT if it's the same date.

Now it's time for the real question:
Question: ${q}
Gold answer: ${gold}
Generated answer: ${ans}

First, provide a short (one sentence) explanation of your reasoning, then finish with CORRECT or WRONG.
Do NOT include both CORRECT and WRONG in your response, or it will break the evaluation script.

Just return the label CORRECT or WRONG in a json format with the key as "label".`;

const judge = (text) => new Promise((res) => {
  const c = execFile("claude", ["-p", "--model", JUDGE, "--tools", "", "--strict-mcp-config", "--setting-sources", "",
    "--settings", '{"disableAllHooks":true}', "--no-session-persistence"], { cwd: require("os").tmpdir(), maxBuffer: 1 << 20, timeout: 300000 },
    (e, so) => res(e ? null : String(so)));
  c.stdin.end(text);
});
const label = (s) => { if (!s) return null; const m = s.match(/"label"\s*:\s*"(CORRECT|WRONG)"/i) || s.match(/\b(CORRECT|WRONG)\b(?![\s\S]*\b(CORRECT|WRONG)\b)/i); return m ? m[1].toUpperCase() === "CORRECT" : null; };

(async () => {
  const resFile = path.join(out, "results.json");
  const prev = Object.fromEntries((fs.existsSync(resFile) ? JSON.parse(fs.readFileSync(resFile, "utf8")) : []).map((r) => [r.id, r]));
  const results = [], todo = [];
  for (const q of questions) {
    const f = path.join(out, "answers", q.id + ".md");
    if (!fs.existsSync(f)) continue;
    const response = fs.readFileSync(f, "utf8").trim(), p = prev[q.id];
    const r = { id: q.id, conv: q.conv, category: q.category, response, correct: p && p.response === response ? p.correct : null };
    results.push(r); if (r.correct == null) todo.push(r);
  }
  const byId = Object.fromEntries(questions.map((q) => [q.id, q]));
  const worker = async () => { for (let r; (r = todo.shift()); ) { const q = byId[r.id]; r.correct = label(await judge(prompt(q.question, q.answer, r.response))); } };
  await Promise.all(Array.from({ length: Number(process.env.JUDGE_PARALLEL || 3) }, worker));
  fs.writeFileSync(resFile, JSON.stringify(results, null, 1));
  const graded = results.filter((r) => r.correct != null), right = graded.filter((r) => r.correct).length;
  const pct = (a, b) => (b ? `${((100 * a) / b).toFixed(1)}%` : "-");
  console.log(`${right}/${graded.length} correct (${pct(right, graded.length)}) with judge ${JUDGE}${results.length > graded.length ? `; ${results.length - graded.length} not judged` : ""}`);
  for (const c of ["single-hop", "multi-hop", "temporal", "open-domain"]) {
    const g = graded.filter((r) => r.category === c); if (g.length) console.log(`  ${c.padEnd(12)} ${g.filter((r) => r.correct).length}/${g.length} (${pct(g.filter((r) => r.correct).length, g.length)})`);
  }
  if (!up) return;
  console.log(`\nOn these ${graded.length} questions:`);
  for (const f of fs.readdirSync(up).filter((f) => f.endsWith(".jsonl.gz")).sort()) {
    const s = Object.fromEntries(zlib.gunzipSync(fs.readFileSync(path.join(up, f))).toString().trim().split("\n").map(JSON.parse)
      .map((r) => { const c = r.cutoff_results ? Object.values(r.cutoff_results)[0] : r; return [r.question_id, !!(c.score ?? (c.judgment === "CORRECT"))]; }));
    const n = graded.filter((r) => s[r.id]).length, won = graded.filter((r) => r.correct && !s[r.id]).length, lost = graded.filter((r) => !r.correct && s[r.id]).length;
    console.log(`  published ${f.replace(".jsonl.gz", "").padEnd(16)} ${pct(n, graded.length).padEnd(7)} (plugin won ${won}, lost ${lost})`);
  }
})();
