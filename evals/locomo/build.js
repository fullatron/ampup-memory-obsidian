// Turns LoCoMo's 10 long conversations into Obsidian vaults, one per conversation, with this plugin installed.
// Each session becomes a dated note holding the transcript the way someone would keep a saved chat between two
// friends; photos shared in the chat are written the way AmpUp Memory's and Mem0's LoCoMo harnesses write them.
//   node evals/locomo/build.js <locomo10.json> <out dir> <upstream trace.jsonl.gz> [questions per conversation]
// Asks the questions of categories 1-4 (1,540; category 5, adversarial, is left out as in the published runs), or a
// fixed sample of them per conversation, as of the date the published runs used. Writes <out>/c<i>/ and
// <out>/questions.json (ids match the published traces, so answers can be compared question by question).
const fs = require("fs"), path = require("path"), zlib = require("zlib");
const [data, outArg, trace, perConv] = process.argv.slice(2), out = outArg && path.resolve(outArg);
if (!data || !out || !trace) { console.error("usage: build.js <locomo10.json> <out> <upstream trace.jsonl.gz> [n]"); process.exit(1); }
const repo = path.resolve(__dirname, "../..");
const convs = JSON.parse(fs.readFileSync(data, "utf8"));
const up = zlib.gunzipSync(fs.readFileSync(trace)).toString().trim().split("\n").map(JSON.parse);
const months = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
// "1:56 pm on 8 May, 2023" -> { day: "2023-05-08", time: "13:56" }
const parse = (s) => {
  const m = s.match(/(\d+):(\d+)\s*(am|pm) on (\d+) (\w+),? (\d{4})/i);
  let h = Number(m[1]) % 12 + (m[3].toLowerCase() === "pm" ? 12 : 0);
  const mo = months.findIndex((x) => x.startsWith(m[5].toLowerCase().slice(0, 3))) + 1;
  return { day: `${m[6]}-${String(mo).padStart(2, "0")}-${m[4].padStart(2, "0")}`, time: `${String(h).padStart(2, "0")}:${m[2]}` };
};
const turnText = (t) => {
  const tag = t.query && t.blip_caption ? `[Sharing image - query: ${t.query}. The image shows: ${t.blip_caption}]`
    : t.query ? `[Sharing image - query for: ${t.query}]` : t.blip_caption ? `[Sharing image that shows: ${t.blip_caption}]` : "";
  const text = [t.text || "", tag].filter(Boolean).join(" ");
  return text ? `**${t.speaker}:** ${text}` : null;
};
// A small seeded shuffle, so the sample is the same every time.
const shuffle = (a, seed) => { let s = seed; const r = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

const settings = { claudeModel: process.env.CLAUDE_MODEL || "claude-opus-5-5", claudeExtractModel: process.env.EXTRACT_MODEL || "claude-haiku-5-5",
  extractParallel: Number(process.env.PARALLEL || 3), ...(process.env.BINARY ? { binaryPath: process.env.BINARY } : {}) };
const questions = [];
const excluded = new Set(process.env.EXCLUDE ? JSON.parse(fs.readFileSync(process.env.EXCLUDE, "utf8")).map((q) => q.id) : []);
convs.forEach((e, i) => {
  const c = e.conversation, a = c.speaker_a, b = c.speaker_b, vault = path.join(out, `c${i}`);
  fs.rmSync(path.join(vault, "Chats"), { recursive: true, force: true });
  fs.mkdirSync(path.join(vault, "Chats"), { recursive: true });
  for (const k of Object.keys(c).filter((k) => /^session_\d+$/.test(k) && Array.isArray(c[k]))) {
    const { day, time } = parse(c[`${k}_date_time`]), n = k.split("_")[1].padStart(2, "0");
    const body = c[k].map(turnText).filter(Boolean).join("\n\n");
    fs.writeFileSync(path.join(vault, "Chats", `${day} ${time.replace(":", "")} ${a} and ${b} ${n}.md`),
      `---\ndate: ${day}\nsource: chat between ${a} and ${b}\nby: ${a} and ${b}\n---\n` +
      `Chat between ${a} and ${b} at ${c[`${k}_date_time`]}.\n\n${body}\n`);
  }
  const pdir = path.join(vault, ".obsidian/plugins/ampup-memory");
  fs.mkdirSync(pdir, { recursive: true });
  for (const f of ["main.js", "manifest.json", "styles.css"]) fs.copyFileSync(path.join(repo, f), path.join(pdir, f));
  fs.writeFileSync(path.join(pdir, "data.json"), JSON.stringify({ settings: { ...settings, serverUrl: `http://127.0.0.1:${8500 + i}`, bridgePort: 9500 + i } }, null, 1));
  fs.writeFileSync(path.join(vault, ".obsidian/community-plugins.json"), JSON.stringify(["ampup-memory"]));
  // The published runs' questions for this conversation, in their order, with their ids and reference date.
  // EXCLUDE=<questions.json of an earlier sample>: draw a fresh sample from the questions it didn't use (a held-out check).
  let mine = up.filter((r) => r.conversation_idx === i && !excluded.has(r.question_id));
  if (perConv) mine = shuffle(mine.slice(), Number(process.env.SEED || 1000) + i).slice(0, Number(perConv));
  for (const r of mine) {
    const today = parse(r.reference_date).day;
    questions.push({ id: r.question_id, conv: i, vault, category: r.category_name, question: r.question,
      answer: String(r.ground_truth_answer), ask: `${r.question} (Answer as of today, ${today}.)` });
  }
  console.log(`c${i}: ${a} and ${b}, ${fs.readdirSync(path.join(vault, "Chats")).length} sessions, ${mine.length} questions`);
});
fs.writeFileSync(path.join(out, "questions.json"), JSON.stringify(questions, null, 1));
console.log(`${questions.length} questions`);
