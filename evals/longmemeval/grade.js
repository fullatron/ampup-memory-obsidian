// Grades the answers the plugin wrote in Obsidian (each chat is saved as a note in the vault's Chats/ folder)
// with LongMemEval's own judge prompts, run through your signed-in Claude Code (no API key). Usage:
//   node evals/longmemeval/grade.js <out dir from build.js>
// Writes <out>/results.json and prints a table.
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const out = process.argv[2];
const questions = JSON.parse(fs.readFileSync(path.join(out, "questions.json"), "utf8"));
const JUDGE = process.env.JUDGE_MODEL || "claude-opus-5-5";

// LongMemEval's get_anscheck_prompt (src/evaluation/evaluate_qa.py, MIT, Di Wu), unchanged.
const T = {
  base: "I will give you a question, a correct answer, and a response from a model. Please answer yes if the response contains the correct answer. Otherwise, answer no. If the response is equivalent to the correct answer or contains all the intermediate steps to get the correct answer, you should also answer yes. If the response only contains a subset of the information required by the answer, answer no. \n\nQuestion: {}\n\nCorrect Answer: {}\n\nModel Response: {}\n\nIs the model response correct? Answer yes or no only.",
  temporal: "I will give you a question, a correct answer, and a response from a model. Please answer yes if the response contains the correct answer. Otherwise, answer no. If the response is equivalent to the correct answer or contains all the intermediate steps to get the correct answer, you should also answer yes. If the response only contains a subset of the information required by the answer, answer no. In addition, do not penalize off-by-one errors for the number of days. If the question asks for the number of days/weeks/months, etc., and the model makes off-by-one errors (e.g., predicting 19 days when the answer is 18), the model's response is still correct. \n\nQuestion: {}\n\nCorrect Answer: {}\n\nModel Response: {}\n\nIs the model response correct? Answer yes or no only.",
  update: "I will give you a question, a correct answer, and a response from a model. Please answer yes if the response contains the correct answer. Otherwise, answer no. If the response contains some previous information along with an updated answer, the response should be considered as correct as long as the updated answer is the required answer.\n\nQuestion: {}\n\nCorrect Answer: {}\n\nModel Response: {}\n\nIs the model response correct? Answer yes or no only.",
  preference: "I will give you a question, a rubric for desired personalized response, and a response from a model. Please answer yes if the response satisfies the desired response. Otherwise, answer no. The model does not need to reflect all the points in the rubric. The response is correct as long as it recalls and utilizes the user's personal information correctly.\n\nQuestion: {}\n\nRubric: {}\n\nModel Response: {}\n\nIs the model response correct? Answer yes or no only.",
  abstention: "I will give you an unanswerable question, an explanation, and a response from a model. Please answer yes if the model correctly identifies the question as unanswerable. The model could say that the information is incomplete, or some other information is given but the asked information is not.\n\nQuestion: {}\n\nExplanation: {}\n\nModel Response: {}\n\nDoes the model correctly identify the question as unanswerable? Answer yes or no only.",
};
const template = (q) => q.abstention ? T.abstention : q.type === "temporal-reasoning" ? T.temporal : q.type === "knowledge-update" ? T.update
  : q.type === "single-session-preference" ? T.preference : T.base;
const fill = (t, ...v) => { let i = 0; return t.replace(/\{\}/g, () => v[i++]); };

// The answer to `ask`, from the chat note the plugin saved: the text under the "## 🧑 <question>" heading.
function answerFor(q) {
  // A headless run (run-headless.sh) writes the answer to <out>/answers/<id>.md instead of a chat note.
  const headless = path.join(out, "answers", q.id + ".md");
  if (fs.existsSync(headless)) return fs.readFileSync(headless, "utf8").trim();
  const dir = path.join(q.vault, "Chats");
  for (const f of fs.existsSync(dir) ? fs.readdirSync(dir) : []) {
    const md = fs.readFileSync(path.join(dir, f), "utf8");
    const i = md.indexOf(`## 🧑 ${q.ask}`);
    if (i < 0) continue;
    const rest = md.slice(i).split("\n").slice(1).join("\n");
    return rest.split(/\n## 🧑 /)[0].trim();
  }
  return null;
}

// Answers already judged (same response) are kept from the last results.json, so grading after every question is cheap.
const resultsFile = path.join(out, "results.json");
const before = Object.fromEntries((fs.existsSync(resultsFile) ? JSON.parse(fs.readFileSync(resultsFile, "utf8")) : []).map((r) => [r.id, r]));
const quiet = process.env.QUIET === "1";
const results = [];
for (const q of questions) {
  const response = answerFor(q);
  let correct = false, verdict = "not asked";
  const old = before[q.id];
  if (response != null && old && old.response === response && old.verdict !== "not asked") ({ correct, verdict } = old);
  else if (response != null) {
    const prompt = fill(template(q), q.question, q.answer, response);
    const r = JSON.parse(execFileSync("claude", ["-p", "--output-format", "json", "--model", JUDGE, "--tools", "", "--strict-mcp-config",
      "--setting-sources", "", "--settings", JSON.stringify({ disableAllHooks: true }), "--no-session-persistence"], { input: prompt, encoding: "utf8" }));
    verdict = String(r.result || "").trim(); correct = /yes/i.test(verdict);
  }
  results.push({ id: q.id, type: q.type, correct, verdict, answer: q.answer, response });
  if (!quiet || (response != null && !(old && old.response === response))) console.log(`${correct ? "✅" : "❌"} ${q.id.padEnd(16)} ${q.type.padEnd(26)} ${response == null ? "(no answer found)" : ""}`);
}
const n = results.filter((r) => r.response != null).length, right = results.filter((r) => r.correct).length;
console.log(`\n${right}/${n} correct (${n ? Math.round((100 * right) / n) : 0}%) with judge ${JUDGE}`);
const byType = {};
for (const r of results.filter((r) => r.response != null)) {
  const t = r.id.endsWith("_abs") ? "abstention" : r.type; byType[t] = byType[t] || [0, 0]; byType[t][1]++; if (r.correct) byType[t][0]++;
}
for (const [t, [a, b]] of Object.entries(byType)) console.log(`  ${t.padEnd(26)} ${a}/${b} (${Math.round((100 * a) / b)}%)`);
fs.writeFileSync(resultsFile, JSON.stringify(results, null, 1));
