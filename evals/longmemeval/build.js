// Turns LongMemEval-S questions into Obsidian vaults, one vault per question (each question has its own history),
// with this plugin installed and enabled. Every chat session becomes a dated note in History/, the way a person
// would keep a journal of their chats. Usage:
//   node evals/longmemeval/build.js <longmemeval_s_cleaned.json> <out dir> <question id>...
// Writes <out>/<id>/ (the vault) and <out>/questions.json (what to ask, and the answers to grade against).
const fs = require("fs"), path = require("path");
const [data, outArg, ...ids] = process.argv.slice(2), out = outArg && path.resolve(outArg);
if (!data || !out || !ids.length) { console.error("usage: build.js <dataset.json> <out> <id>..."); process.exit(1); }
const repo = path.resolve(__dirname, "../..");
const all = JSON.parse(fs.readFileSync(data, "utf8"));
const byId = Object.fromEntries(all.map((q) => [q.question_id, q]));

// "2023/05/20 (Sat) 02:21" -> "2023-05-20", "02:21"
const parse = (d) => { const m = d.match(/(\d{4})\/(\d{2})\/(\d{2}).*?(\d{2}):(\d{2})/); return { day: `${m[1]}-${m[2]}-${m[3]}`, time: `${m[4]}:${m[5]}` }; };

const settings = { claudeModel: process.env.CLAUDE_MODEL || "claude-opus-5-5", claudeExtractModel: process.env.EXTRACT_MODEL || "claude-haiku-5-5",
  ...(process.env.TOP_FACTS ? { topFacts: Number(process.env.TOP_FACTS) } : {}), extractParallel: Number(process.env.PARALLEL || 4),
  ...(process.env.BINARY ? { binaryPath: process.env.BINARY } : {}) }; // BINARY: an ampup-memory not in ~/.local/bin
const questions = [];
ids.forEach((id, n) => {
  const q = byId[id]; if (!q) { console.error("no question " + id); process.exit(1); }
  const vault = path.join(out, id);
  fs.rmSync(vault, { recursive: true, force: true });
  fs.mkdirSync(path.join(vault, "History"), { recursive: true });
  q.haystack_sessions.forEach((turns, i) => {
    const { day, time } = parse(q.haystack_dates[i]);
    const body = turns.map((t) => `**${t.role === "user" ? "Me" : "Assistant"}:** ${t.content.trim()}`).join("\n\n");
    const name = `${day} ${time.replace(":", "")} chat ${String(i + 1).padStart(2, "0")}.md`;
    fs.writeFileSync(path.join(vault, "History", name),
      `---\ndate: ${day}\n---\nMy chat with an AI assistant on ${q.haystack_dates[i]}.\n\n${body}\n`);
  });
  const pdir = path.join(vault, ".obsidian/plugins/ampup-memory");
  fs.mkdirSync(pdir, { recursive: true });
  for (const f of ["main.js", "manifest.json", "styles.css"]) fs.copyFileSync(path.join(repo, f), path.join(pdir, f));
  // Own ports per vault, so several vaults can be open in Obsidian at once.
  fs.writeFileSync(path.join(pdir, "data.json"), JSON.stringify({ settings: { ...settings, serverUrl: `http://127.0.0.1:${8300 + n}`, bridgePort: 9300 + n } }, null, 1));
  fs.writeFileSync(path.join(vault, ".obsidian/community-plugins.json"), JSON.stringify(["ampup-memory"]));
  // What the tester types. LongMemEval questions are asked on a given day; the plugin's own "today" is the real date,
  // so the question carries it, as a person asking about the past would.
  const ask = `${q.question} (Answer as of today, ${q.question_date}.)`;
  questions.push({ id, type: q.question_type, abstention: id.endsWith("_abs"), vault, ask, question: q.question,
    answer: String(q.answer), date: q.question_date, sessions: q.haystack_sessions.length });
  console.log(`${id}  ${q.question_type.padEnd(26)} ${q.haystack_sessions.length} notes  ${vault}`);
});
fs.writeFileSync(path.join(out, "questions.json"), JSON.stringify(questions, null, 1));
