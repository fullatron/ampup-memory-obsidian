// Checks the parts of main.js that touch your files, processes and ports. No server, no model calls.
//   node scripts/test.js
const Module = require("module"), fs = require("fs"), os = require("os"), path = require("path"), http = require("http"), assert = require("assert");
const { spawn } = require("child_process");
class TFile { constructor(p) { this.path = p; this.extension = "md"; this.basename = path.basename(p, ".md"); this.stat = { ctime: Date.now() }; } }
const stub = { Plugin: class {}, ItemView: class {}, FuzzySuggestModal: class {}, setIcon() {}, PluginSettingTab: class {}, Setting: class {}, Modal: class {}, Notice: class {}, TFile, normalizePath: (p) => p, requestUrl: async () => ({ status: 503, text: "" }) };
const load = Module._load; Module._load = (r, ...a) => (r === "obsidian" ? stub : load(r, ...a));
const Plugin = require("../main.js");
const make = (o = {}) => Object.assign(Object.create(Plugin.prototype), { notes: {}, gone: [], timers: {}, chats: {}, settings: { serverUrl: "http://127.0.0.1:1", autoStart: true, excludeFolders: "templates" }, setStatus() {}, async save() {}, queue() {}, flushSoon() {} }, o);
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "ampup-test-"));
const tests = {
  async "a failed sync doesn't block the next"() {
    let n = 0; const p = make({ async _sync() { if (!n++) throw new Error("x"); return 1; } });
    await assert.rejects(p.syncFiles([])); assert.equal(await p.syncFiles([]), 1);
  },
  async "saving an answer never changes an existing note"() {
    const files = { "Trip.md": "mine", "Trip 2.md": "mine too" };
    const p = make({ app: { vault: { getAbstractFileByPath: (x) => files[x], create: async (x, t) => { assert(!(x in files)); files[x] = t; return new TFile(x); } } } });
    assert.equal((await p.createNote("Trip.md", { q: 'a "b"\nc\\d', a: "x" })).path, "Trip 3.md"); assert.equal(files["Trip.md"], "mine");
    assert(files["Trip 3.md"].includes('memory_question: "a \\"b\\"\\nc\\\\d"\n'));
  },
  async "a process that isn't our server is left alone"() {
    const store = tmp(), other = spawn("sleep", ["30"]); let dead = false; other.on("exit", () => (dead = true));
    fs.writeFileSync(path.join(store, "server.pid"), String(other.pid));
    await make({ store }).stopLeftover(); await new Promise((r) => setTimeout(r, 200)); other.kill(); assert(!dead);
  },
  async "our own leftover server is stopped"() {
    const store = tmp(), f = path.join(store, "fake.js"); fs.writeFileSync(f, "setInterval(()=>{},1000)");
    const c = spawn(process.execPath, [f, "serve", "org", "8094", "--local", store]); let dead = false; c.on("exit", () => (dead = true));
    fs.writeFileSync(path.join(store, "server.pid"), String(c.pid)); await new Promise((r) => setTimeout(r, 300));
    await make({ store }).stopLeftover(); await new Promise((r) => setTimeout(r, 200)); assert(dead);
  },
  async "rebuild removes only the memory's own files"() {
    const store = tmp(); fs.mkdirSync(path.join(store, "warehouse")); fs.writeFileSync(path.join(store, "taxes.pdf"), "mine");
    const p = make({ store, prepare() {}, async restart() { return true; }, notes: { "a.md": { episodes: ["1"] } } });
    await p.rebuild(); assert.deepEqual(fs.readdirSync(store), ["taxes.pdf"]); assert.deepEqual(p.notes, {});
  },
  async "the bridge answers only the server that holds its key"() {
    let calls = 0; const p = make({ settings: { bridgePort: 0, claudeModel: "m" }, bridgeKey: "k", async runClaude() { calls++; return { text: "ok", model: "m" }; } });
    await p.startBridge(); const port = p.bridge.address().port;
    const post = (h) => new Promise((res) => { const q = http.request({ port, host: "127.0.0.1", method: "POST", path: "/v1/chat/completions", headers: h }, (r) => { r.resume(); r.on("end", () => res(r.statusCode)); }); q.end('{"messages":[{"role":"user","content":"hi"}]}'); });
    assert.equal(await post({ origin: "https://evil.example" }), 401); assert.equal(calls, 0);
    assert.equal(await post({ authorization: "Bearer k" }), 200); assert.equal(calls, 1); p.bridge.close();
  },
  async "deleting erases every part; renaming keeps the facts; names never collide"() {
    const p = make({ app: { metadataCache: { getFileCache: () => null } }, notes: { "a.md": { hash: "h", episodes: ["1", "2"] } } });
    p.renamed(new TFile("b.md"), "a.md"); assert.deepEqual(p.gone, []); assert.equal(p.notes["b.md"].src, "a.md");
    assert.equal(p.sourceFor("a.md"), "a.md~2"); assert.equal(p.sourceFor("b.md"), "a.md");
    p.drop("b.md"); assert.deepEqual(p.gone, ["doc:obsidian/a.md#part1", "doc:obsidian/a.md#part2"]);
  },
  async "saved answers and excluded folders are not read"() {
    const text = '---\nchat: true\nmemory_question: "q"\n---\nanswer';
    const p = make({ app: { metadataCache: { getFileCache: () => null }, vault: { cachedRead: async () => text } } });
    assert.equal(await p._sync([new TFile("Chats/x.md")]), 0); assert(!p.wanted(new TFile("Templates/daily.md"))); assert(p.wanted(new TFile("Notes/daily.md")));
  },
  async "choosing no folder reads nothing, never the whole vault"() {
    const p = make({ app: { metadataCache: { getFileCache: () => null } } }), f = new TFile("Work/a.md");
    assert(p.wanted(f, { onlyFolders: false, includeFolders: "" })); assert(!p.wanted(f, { onlyFolders: true, includeFolders: "" }));
    assert(p.wanted(f, { onlyFolders: true, includeFolders: "Work" })); assert(!p.wanted(new TFile("Workshop/a.md"), { onlyFolders: true, includeFolders: "Work" }));
  },
  async "a folder name may hold a comma"() {
    const p = make({ app: { metadataCache: { getFileCache: () => null } } }), pick = { onlyFolders: true, includeFolders: "Work, Personal\n" };
    assert(p.wanted(new TFile("Work, Personal/a.md"), pick)); assert(!p.wanted(new TFile("Personal/a.md"), pick));
    assert(p.wanted(new TFile("Personal/a.md"), { onlyFolders: true, includeFolders: "Work, Personal" })); // settings from before
  },
  async "a folder with other files is never used for the memory"() {
    const dir = tmp(), p = make({ findBinary: () => "x", apiKey: () => "" }); Object.assign(p.settings, { provider: "openai", storeDir: dir });
    p.prepare(); // empty: fine
    fs.mkdirSync(path.join(dir, "Inbox")); assert.throws(() => p.prepare(), /already holds other files/);
    fs.writeFileSync(path.join(dir, "server.log"), ""); p.prepare(); // our own store
  },
  async "only a server version the plugin works with is used"() {
    const home = tmp(), was = [process.env.HOME, process.env.PATH], p = make(), q = p.settings;
    const put = (dir, v) => { const f = path.join(home, dir, "ampup-memory"); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, `#!/bin/sh\necho "ampup-memory ${v}"\n`, { mode: 0o755 }); return f; };
    process.env.HOME = home; process.env.PATH = path.join(home, "a") + ":" + path.join(home, "b");
    try {
      const newer = put("a", "v0.2.50"), find = () => p.findBinary();
      if (!["/opt/homebrew/bin", "/usr/local/bin"].some((d) => fs.existsSync(path.join(d, "ampup-memory")))) assert.throws(find, /version 0\.2\.50.*needs v0\.2\.43/);
      const good = put("b", "v0.2.48"); assert.equal(find(), good); // passes over the newer one
      const own = put(".ampup-memory-obsidian", "v0.2.43"); assert.equal(find(), own);
      q.binaryPath = newer; assert.throws(find, /can't use/);
      q.binaryPath = put("c", "dev build"); assert.equal(find(), q.binaryPath);
      q.binaryPath = path.join(home, "none"); assert.throws(find, /no ampup-memory binary/);
    } finally { [process.env.HOME, process.env.PATH] = was; }
  },
  async "ready only when the server has saved the facts, not when notes are sent"() {
    const store = tmp(), log = path.join(store, "server.log"), old = "extracted org: 9 episodes, 1 facts\n"; fs.writeFileSync(log, old);
    const p = make({ store, child: {}, phase: "up to date", seen: new Set(["a.md"]), showStatus() {}, notes: { "a.md": {}, "b.md": {} }, reading: { offset: old.length, want: 2, notes: 2 } });
    p.settings.setupDone = true; p.tick(); assert.equal(p.summary().text, "Reading your notes: 1 of 2");
    fs.appendFileSync(log, "extracted org: 2 episodes, 5 facts\n"); p.tick(); assert.equal(p.reading, null); assert.equal(p.summary().text, "Ready · 2 notes remembered");
  },
};
(async () => {
  let bad = 0;
  for (const [name, t] of Object.entries(tests)) { try { await t(); console.log("ok   " + name); } catch (e) { bad++; console.log("FAIL " + name + "\n" + e.stack); } }
  process.exit(bad ? 1 : 0);
})();
