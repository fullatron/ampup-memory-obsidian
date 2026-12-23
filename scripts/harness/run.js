// Runs plugin/main.js outside Obsidian against a vault folder, with a minimal stand-in for the
// `obsidian` module. Usage: node harness/run.js <vault> [question...]
const fs = require("fs"), path = require("path"), Module = require("module");
const vault = path.resolve(process.argv[2]);
const pdir = path.join(vault, ".obsidian/plugins/ampup-memory");

class TFile { constructor(rel) { const st = fs.statSync(path.join(vault, rel)); this.path = rel; this.extension = path.extname(rel).slice(1); this.basename = path.basename(rel, path.extname(rel)); this.stat = { ctime: st.birthtimeMs, mtime: st.mtimeMs }; } }
const walk = (d) => fs.readdirSync(path.join(vault, d), { withFileTypes: true }).flatMap((e) => e.name.startsWith(".") ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : [new TFile(path.join(d, e.name))]);
const fm = (t) => { const m = t.match(/^---\n([\s\S]*?)\n---/); if (!m) return null; return Object.fromEntries(m[1].split("\n").map((l) => l.split(/:\s*/)).map(([k, ...v]) => [k, v.join(":")])); };
const obsidian = {
  TFile, Plugin: class { constructor(app, manifest) { this.app = app; this.manifest = manifest; } addStatusBarItem() { let last; return { setText: (t) => { if (t !== last) console.log("[status]", (last = t)); } }; } addSettingTab() {} addCommand() {} addRibbonIcon() {} registerEvent() {} registerView() {}
    async loadData() { try { return JSON.parse(fs.readFileSync(path.join(pdir, "data.json"))); } catch { return null; } }
    async saveData(d) { fs.writeFileSync(path.join(pdir, "data.json"), JSON.stringify(d, null, 1)); } },
  PluginSettingTab: class {}, ItemView: class {}, FuzzySuggestModal: class {}, setIcon() {}, Setting: class {}, Modal: class { constructor(){ this.contentEl={}; } open(){ console.log("[modal] setup opened"); } }, MarkdownRenderer: {}, normalizePath: (p) => p,
  Notice: class { constructor(m) { console.log("[notice]", m); } },
  async requestUrl(o) {
    const r = await fetch(o.url, { method: o.method || "GET", headers: Object.assign({ "content-type": o.contentType || "application/json" }, o.headers), body: o.body });
    const text = await r.text(); let json; try { json = JSON.parse(text); } catch {}
    return { status: r.status, text, json };
  },
};
const load = Module._load; Module._load = function (req, ...a) { return req === "obsidian" ? obsidian : load.call(this, req, ...a); };

const app = {
  vault: { on() {}, getMarkdownFiles: () => walk("").filter((f) => f.extension === "md"), cachedRead: async (f) => fs.readFileSync(path.join(vault, f.path), "utf8"),
    adapter: { getBasePath: () => vault } },
  metadataCache: { getFileCache: (f) => ({ frontmatter: fm(fs.readFileSync(path.join(vault, f.path), "utf8")) }) },
  workspace: { on() {}, onLayoutReady: (cb) => (app._ready = cb), getActiveFile: () => null },
};
(async () => {
  const P = require(path.join(pdir, "main.js"));
  const p = new P(app, { dir: ".obsidian/plugins/ampup-memory" });
  await p.onload(); p.settings.setupDone = true; // there is no setup screen here: read the whole vault unless data.json says otherwise
  await app._ready();
  // WAIT_EXTRACTED: wait (up to that many minutes) until the server reports every loaded note extracted.
  if (process.env.WAIT_EXTRACTED) {
    const log = path.join(p.store, "server.log"), want = Object.values(p.notes).reduce((n, x) => n + (x.episodes || [x.episode]).length, 0), end = Date.now() + 60000 * Number(process.env.WAIT_EXTRACTED);
    console.log(`[waiting for ${want} note parts to be extracted]`);
    for (;;) {
      // Each extraction round logs its own counts; the log is appended across restarts, so sum them.
      const rounds = [...fs.readFileSync(log, "utf8").matchAll(/extracted org: (\d+) episodes, (\d+) facts/g)];
      const done = rounds.reduce((s, m) => s + Number(m[1]), 0), facts = rounds.reduce((s, m) => s + Number(m[2]), 0);
      if (done >= want) { console.log(`[extracted: ${done}/${want} notes, ${facts} facts]`); break; }
      if (Date.now() > end) { console.log(`[gave up waiting for extraction: ${done}/${want} notes, ${facts} facts]`);
        // Answers from a half-built memory would be scored as the plugin's; ask nothing, so a later run asks them all.
        if (process.env.QUESTIONS) { console.log("[failed: extraction incomplete; no questions asked]"); process.exit(1); } break; }
      await new Promise((r) => setTimeout(r, 15000));
    }
  }
  // WAIT_SECS: give background fact extraction time before asking.
  if (process.env.WAIT_SECS) { console.log(`[waiting ${process.env.WAIT_SECS} s for extraction]`); await new Promise((r) => setTimeout(r, 1000 * Number(process.env.WAIT_SECS))); }
  // QUESTIONS=<json file of [{id, ask}]> ANSWERS_DIR=<dir>: ask them all on this one server, ASK_PARALLEL at a time,
  // writing <dir>/<id>.md and <id>.facts.txt and skipping ids already answered (so a stopped run picks up again).
  if (process.env.QUESTIONS) {
    const qs = JSON.parse(fs.readFileSync(process.env.QUESTIONS, "utf8")), dir = process.env.ANSWERS_DIR;
    const todo = qs.filter((x) => !fs.existsSync(path.join(dir, x.id + ".md")));
    console.log(`[asking ${todo.length} of ${qs.length} questions]`);
    const worker = async () => {
      for (let x; (x = todo.shift()); ) {
        const m = x.ask.match(/^([\s\S]*?)\s*\(Answer as of today, (.+?)\.\)$/);
        try {
          const r = await p.ask(m ? m[1] : x.ask, null, m ? { today: m[2] } : {});
          fs.writeFileSync(path.join(dir, x.id + ".facts.txt"), r.facts.join("\n"));
          fs.writeFileSync(path.join(dir, x.id + ".md"), r.answer);
          console.log(`[answered ${x.id}]`);
        } catch (e) { console.log(`[failed ${x.id}: ${e.message}]`); }
      }
    };
    await Promise.all(Array.from({ length: Number(process.env.ASK_PARALLEL || 2) }, worker));
  }
  for (const q of process.argv.slice(3)) {
    // AS_OF=1: a question ending "(Answer as of today, <date>.)" is asked as of that date, with the plain question searched.
    const m = process.env.AS_OF ? q.match(/^([\s\S]*?)\s*\(Answer as of today, (.+?)\.\)$/) : null;
    const r = await p.ask(m ? m[1] : q, process.env.VERBOSE ? (l) => console.log(l) : null,
      { deep: !!process.env.DEEP, folder: process.env.FOLDER || "", ...(m ? { today: m[2] } : {}) });
    if (process.env.OUT) { fs.writeFileSync(process.env.OUT, r.answer); fs.writeFileSync(process.env.OUT.replace(/\.md$/, "") + ".facts.txt", r.facts.join("\n")); }
    console.log(`\nQ: ${q}\nA: ${r.answer}\n   (${r.facts.length} facts, ${r.tokens} prompt tokens, ${r.secs.toFixed(1)} s)`);
  }
  if (process.env.STAY) { console.log("[staying up: server + bridge; Ctrl-C to stop]"); return; }
  if (p.child) { if (process.env.KEEP) { p.child.unref(); console.log("[server left running, pid", p.child.pid + "]"); } else await p.stopServer(); }
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
