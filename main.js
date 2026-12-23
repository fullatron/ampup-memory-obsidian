// AmpUp Memory for Obsidian.
// Notes are sent to a local AmpUp Memory server, which turns them into dated facts with an
// OpenAI-compatible model. "Ask memory" searches those facts and answers with the same model.
const { Plugin, ItemView, PluginSettingTab, Setting, Modal, Notice, requestUrl, MarkdownRenderer, FuzzySuggestModal, setIcon, TFile, normalizePath } = require("obsidian");

const CHAT_VIEW = "ampup-memory-chat";
const DEFAULTS = {
  chatFolder: "Chats",
  serverUrl: "http://127.0.0.1:8094",
  // "anthropic": Claude through the native Messages API (answers here, extraction in the server).
  // "openai": any OpenAI-compatible /chat/completions API (OpenAI, OpenRouter, Gemini, …).
  // "claude-code" (the default): your signed-in Claude Code, through the claude CLI. No API key needed.
  provider: "claude-code", // or "anthropic", or "openai"
  claudePath: "", // claude-code: path to the claude CLI (found on PATH when empty)
  claudeModel: "opus", // claude-code: model alias or id passed to --model
  claudeExtractModel: "haiku", // claude-code: model that reads the notes; empty = claudeModel (many times the usage)
  bridgePort: 8097, // claude-code: local OpenAI-style endpoint the memory server extracts through
  envFile: "", // optional .env file the API key is read from (ANTHROPIC_API_KEY / OPENAI_API_KEY / LLM_API_KEY)
  effort: "medium", // Claude only: effort for normal questions
  deepEffort: "high", // Claude only: effort for deep questions
  // The model, for both fact extraction (by the server) and answers (by this plugin).
  llmBaseUrl: "https://api.openai.com/v1",
  llmApiKey: "",
  llmModel: "gpt-4o-mini",
  llmMaxTokens: 2048,
  llmExtraBody: "{}", // JSON merged into each answer request, for provider quirks
  extractBaseUrl: "", // optional: a different URL for the server's extraction calls
  extractModel: "", // optional: a different (cheaper) model for extraction
  fallbackModel: "", // optional: answer with this model when the main one is busy or out of quota
  // The server, started by the plugin when it isn't already running.
  autoStart: true,
  binaryPath: "",
  storeDir: "",
  extractParallel: 2,
  // What to send.
  chatListClosed: false, // the list of chats beside the conversation is folded away
  setupDone: false, // nothing is read until you have chosen what to remember and pressed Start
  onlyFolders: false, // false: the whole vault; true: only includeFolders, even when none is chosen
  includeFolders: "", // one per line, as folder names can hold commas (older settings: comma-separated)
  excludeFolders: ".obsidian, templates",
  topFacts: 200, // facts per answer: enough that a question spanning many notes finds all of them
  // Deep questions (plans, itineraries, comparisons, summaries over many notes).
  deepQueries: 6, // how many searches the model may split a deep question into
  extraQueries: 3, // extra searches the (extraction) model writes for each question, in the words my notes would use; 0 = off
  deepFacts: 120, // facts per search in deep mode
  deepExcerpts: 12, // note excerpts in deep mode
  deepMaxTokens: 8000,
  deepTimeoutSecs: 180,
};

// The memory's schema: what kinds of facts a personal vault holds. Written to the memory folder on first start,
// because Obsidian installs only main.js, manifest.json and styles.css.
// The extraction goal: what AmpUp Memory reads out of each note. A vault holds journals, meeting and 1:1 notes, project
// pages, reading notes, travel logs, AI chats I saved and content clipped from the web; later I ask about any detail of
// them ("what did Priya advise?", "how much have I spent on the trip?", "what did I decide about the theme?"). So every
// detail is kept as its own dated fact, with whose it is: one subject type, exhaustive statements, every amount and date.
const SCHEMA = {
  name: "obsidian", version: 8, mode: "open", default_type: "topic",
  description: "Remember the vault's owner across all their notes: what they wrote, said, preferred, did, planned and changed, " +
    "and what the content they saved says about places, things and topics, as of any date they ask about.",
  types: {
    topic: {
      description: "The specific thing a fact is about, in 1-4 words, with the same name for the same thing in every note: " +
        "me (the vault's owner), my car, the Q3 roadmap, Dr. Patel, the running plan, the Lisbon trip, Atomic Habits.",
      predicates: {
        user_fact: { type: "text", card: "many", description: "A fact about me, however briefly or in passing I said it: background, " +
          "where I studied, lived or work, family, pets, possessions, favourites, how long I have done something, health, numbers; with its " +
          "specifics: amounts spent, prices, counts, page counts, distances and durations with their units" },
        preference: { type: "text", card: "many", description: "What I like, dislike, want, avoid, or my habits and goals" },
        event: { type: "text", card: "many", description: "Something I did, bought, attended, finished or experienced, dated to when it " +
          "happened (as I say it, e.g. 'finished in January 2023'), not to when I wrote it down" },
        plan: { type: "text", card: "many", description: "Something I plan, intend or decided to do, with its date, budget or constraints" },
        update: { type: "text", card: "many", description: "Something that changed from before (moved, switched, a new count): the new " +
          "state and, if stated, the old one" },
        detail: { type: "text", card: "many", description: "One specific claim from content I saved or a note about a place, thing or " +
          "topic: what to see, do, try or order; cost, hours, location, best season, how to get there, booking; a method, product, name or " +
          "number; with who said it (creator, author) when the note names them" },
        assistant_said: { type: "text", card: "many", description: "In a chat I saved with an AI assistant (ChatGPT, Claude): one specific thing it gave, " +
          "one item of a list (with its position, e.g. 'idea 3 of 10'), one ingredient, step, product, title, name, amount or number, " +
          "with its details. One fact per item, never a summary of the list" },
      },
    },
  },
  guidance: [
    "A note may be my own writing (a journal entry, meeting or 1:1 notes, a project page, reading notes), a chat I saved " +
      "(lines from 'Me' or 'User' are mine; the other side is an AI assistant), or content I clipped from someone else (its frontmatter or header names a source, creator or author). In saved content, the facts are " +
      "details about the places, things and topics it covers, not things I did; that I saved it is the only fact about me.",
    "When a note is split into parts, each episode holds one new part, with earlier lines of the same note above it as context. " +
      "Record facts only from the New part; use the earlier lines just to resolve what 'it', 'that' or 'the second one' refers to.",
    "Only claims the note states outright. No guesses.",
    "Be exhaustive: a later question may ask about any one detail of this note, so record every detail, not a summary. A long note " +
      "holds 30-80 facts.",
    "Record every personal detail I mention in passing, even inside a note about something else (e.g. 'since I moved to Berlin', " +
      "'as a night owl', 'I've been learning Spanish for a year').",
    "Asides are facts of their own: what I bought, started, finished or decided, said on the way to something else ('I picked up a " +
      "standing desk today, how should I set it up?', 'by the way, I also signed up for a pottery class') gets its own dated fact.",
    "What I ask for help with shows what I'm doing: when a note or saved chat asks about something (French podcasts, a 10k training " +
      "plan, renovating the kitchen), record that I'm learning, planning or working on it, with the date.",
    "When a list is given, write one fact per item, in order, naming its position and its specifics (names, brands, amounts, " +
      "durations, sub-details). Never write only 'listed 15 ideas including...'.",
    "Date each event to when it happened, as I say it ('I finished it in January', 'last weekend', 'two weeks ago' resolved against " +
      "the note's date). Say the date of the event in the fact itself; the note's date is only when it was written.",
    "Record every amount and count I state, with its date and what it was for: money spent and where, items bought, page counts, " +
      "distances, times, scores. I total and compare these across notes (what the trip cost, how many books this year), so none can be skipped.",
    "Say whose each fact is: what I did or own, what I plan, what a creator or author says, and what an assistant only suggested. " +
      "Never state a suggestion as something I did.",
    "Turn relative dates ('yesterday', 'last month') into absolute ones using the note's date; keep durations ('for three months') " +
      "as said, too.",
    "Keep the exact specifics: names, titles, numbers, quantities, places and dates.",
    "Record what each embedded image or photo shows and who made or shared it, and the words someone uses to describe a thing or a feeling " +
      "('it felt like flying', 'the room looks so cosy'), quoted.",
    "An update closes the fact it replaces, kept and marked no longer true: the answer is the newest value as of the date asked about.",
    "Something that happened (a trip, a class, a party, a purchase) stays true after it ends: date it to when it happened and never " +
      "give it an end date. Only an update that replaces a value closes the old fact.",
    "Keep the note's date on every fact, so I can ask in which order things happened, how long ago, and what changed.",
    "Record advice, tips and recommendations as their own facts, one per item, with who gave them and to whom (a mentor in a 1:1, " +
      "a doctor, a book, a friend): 'Priya advised me to block mornings for deep work'.",
    "For a meeting, call, talk, visit or event, record what was said, seen, learned or decided there, not only that it happened: " +
      "'at the design review, the team chose the blue theme because users found it calmer'.",
    "When a note names a place, also say the city, region and country it is in when the note or common knowledge makes that clear " +
      "('a café in Shimokitazawa' is in Tokyo, Japan), so later questions about a country or region find it.",
  ],
  extract: { sources: {}, style: "statements", facts_per_episode: 120 },
};

// Frontmatter keys that say a note was saved from somewhere else rather than written by the owner.
const SOURCE_KEYS = ["source", "url", "link", "source_url", "original"];
const AUTHOR_KEYS = ["creator", "author", "by", "channel", "site"];
const DATE_KEYS = ["date", "created", "posted", "published", "saved"];
const pick = (fm, keys) => { for (const k of keys) if (fm && fm[k] != null && String(fm[k]).trim()) return String(fm[k]).replace(/^["']|["']$/g, "").trim(); return ""; };

// Where the AmpUp Memory server comes from. The plugin never bundles it: you install it once, from its own repo.
const REPO_URL = "https://github.com/A79-ai/ampup-memory";
// v0.2.49 removed the search over facts alone that answers are built on, so the plugin asks for the version it was tested
// with, in a folder of its own: an AmpUp Memory installed for something else is neither used by mistake nor replaced.
const SERVER_VERSION = "v0.2.43", LAST_SERVER_PATCH = 48; // works with v0.2.43 to v0.2.48
const SERVER_DIR = ".ampup-memory-obsidian"; // in the home folder
const INSTALL_CMD = `curl -fsSL https://raw.githubusercontent.com/A79-ai/ampup-memory/${SERVER_VERSION}/install.sh | AMPUP_MEMORY_VERSION=${SERVER_VERSION} AMPUP_MEMORY_INSTALL_DIR="$HOME/${SERVER_DIR}" sh`;
const serverVersions = {}; // by path and time of change, so each binary is asked once
function serverVersion(file) {
  const key = file + require("fs").statSync(file).mtimeMs;
  if (!(key in serverVersions)) {
    let out = ""; try { out = String(require("child_process").execFileSync(file, ["--version"], { timeout: 10000, stdio: ["ignore", "pipe", "ignore"] })); } catch {}
    serverVersions[key] = (out.match(/\d+\.\d+\.\d+/) || [""])[0];
  }
  return serverVersions[key];
}
// A build that names no version is taken at its word: whoever made it knows what it is.
function serverFits(version) {
  if (!version) return true;
  const [major, minor, patch] = version.split(".").map(Number);
  return major === 0 && minor === 2 && patch >= Number(SERVER_VERSION.split(".")[2]) && patch <= LAST_SERVER_PATCH;
}
class MissingServer extends Error {}
const split = (v) => (v || "").split(String(v).includes("\n") ? "\n" : ",").map((x) => x.trim().replace(/^\/+|\/+$/g, "")).filter(Boolean);
const count = (n, one) => `${n} ${one}${n === 1 ? "" : "s"}`;

const micros = (ms) => Math.round(ms) * 1000;
const val = (h) => (typeof h.value === "string" ? h.value : JSON.stringify(h.value));
// A fact that only reports what an AI assistant suggested in a saved chat (as opposed to what I did or said). Not what a
// creator or author recommended: in saved posts, that is the point. Same patterns as AmpUp Memory's harness.
const SUGGESTION = /\bassistant (suggested|recommended|listed|said|explained|advised|provided|offered|noted|mentioned|described|gave|outlined|proposed|shared|recommends|suggests|lists|says|explains)/i;
const ASKS_SUGGESTION = /\byou (suggested|recommended|told|mentioned|gave|said|provided|listed|shared|created|wrote|made|came up)|remind me|our (previous|last|earlier) (conversation|chat)/i;
// A long note is read in parts, so extraction can be exhaustive: each part is up to PART chars, cut where a new turn of a
// chat ("Me:", "User:") or a heading starts, else at a paragraph; each carries the CONTEXT chars before it. A note up to
// WHOLE chars is read whole (one part), as AmpUp Memory reads a chat session.
const WHOLE = 12000, PART = 8000, CONTEXT = 1500;
function splitNote(text) {
  if (text.length <= WHOLE) return [{ context: "", part: text }];
  const starts = /^(\*\*)?(me|user|you|i)(\*\*)?\s*:|^\*\*(me|user)\s*:\*\*|^#{1,3} /i, blocks = [];
  for (const para of text.split(/\n\s*\n/)) {
    if (!blocks.length || starts.test(para.trim())) blocks.push({ turn: true, text: para }); else blocks.push({ turn: false, text: para });
  }
  const parts = []; let cur = "";
  for (const b of blocks) {
    const cut = cur && ((b.turn && cur.length > PART / 2) || cur.length + b.text.length > PART);
    if (cut) { parts.push(cur); cur = ""; }
    cur += (cur ? "\n\n" : "") + b.text;
  }
  if (cur) parts.push(cur);
  let done = 0;
  return parts.map((part) => { const context = text.slice(Math.max(0, done - CONTEXT), done).replace(/^[^\n]*\n/, ""); done += part.length + 2; return { context, part }; });
}
const day = (us) => (us ? new Date(us / 1000).toISOString().slice(0, 10) : "?");
function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16); }

module.exports = class AmpUpMemory extends Plugin {
  async onload() {
    const saved = (await this.loadData()) || {};
    this.settings = Object.assign({}, DEFAULTS, saved.settings);
    // Settings from before the setup screen: already set up, and a folder list meant only those folders.
    if (saved.settings && saved.settings.setupDone == null) Object.assign(this.settings, { setupDone: true, onlyFolders: !!split(this.settings.includeFolders).length });
    // Notes sent but not yet turned into facts: {offset: where in server.log to count from, want: note parts, notes}.
    this.reading = saved.reading === undefined && Object.keys(saved.notes || {}).length
      ? { offset: 0, want: Object.values(saved.notes).reduce((n, x) => n + (x.episodes || [1]).length, 0), notes: Object.keys(saved.notes).length } : saved.reading || null;
    this.seen = new Set(); // notes the model has read since the server started
    this.ticker = setInterval(() => this.tick(), 3000);
    this.notes = saved.notes || {}; // path -> {hash, episode}
    this.schemaSet = saved.schemaSet || false;
    this.gone = saved.gone || []; // sources of deleted or changed notes, still to be erased from the memory
    this.chats = saved.chats || {}; // id -> {title, file, folder, deep, updated, turns:[{q,a,model,facts,secs}]}
    this.timers = {};
    this.status = this.addStatusBarItem();
    this.setStatus("starting");
    this.addSettingTab(new SettingsTab(this.app, this));

    this.addCommand({ id: "ask", name: "Ask memory", callback: () => new AskModal(this).open() });
    this.addCommand({ id: "plan", name: "Plan from memory (deep: plans, summaries, comparisons)", callback: () => new AskModal(this, { deep: true }).open() });
    this.addCommand({ id: "plan-folder", name: "Plan from memory using the current note's folder", callback: () => {
      const f = this.app.workspace.getActiveFile(); new AskModal(this, { deep: true, folder: f?.parent?.path && f.parent.path !== "/" ? f.parent.path : "" }).open(); } });
    this.addCommand({ id: "sync", name: "Sync vault to memory now", callback: () => this.syncAll(true) });
    this.registerView(CHAT_VIEW, (leaf) => new ChatView(leaf, this));
    this.addCommand({ id: "chat", name: "Open memory chat", callback: () => this.openChat() });
    this.addCommand({ id: "chat-side", name: "Open memory chat in the sidebar", callback: () => this.openChat("side") });
    this.addRibbonIcon("brain", "AmpUp Memory chat", () => this.openChat());
    this.addCommand({ id: "setup", name: "Set up the memory server", callback: () => new SetupModal(this).open() });
    this.addCommand({ id: "restart", name: "Restart the memory server", callback: () => this.restart() });

    this.registerEvent(this.app.vault.on("modify", (f) => this.queue(f)));
    this.registerEvent(this.app.vault.on("create", (f) => this.queue(f)));
    this.registerEvent(this.app.vault.on("delete", (f) => { this.drop(f.path); this.flushSoon(); }));
    this.registerEvent(this.app.vault.on("rename", (f, old) => this.renamed(f, old)));

    // Quitting Obsidian doesn't unload plugins, so without this the server would be left running on its own.
    this.registerEvent(this.app.workspace.on("quit", () => { if (this.child) this.child.kill("SIGTERM"); }));

    this.app.workspace.onLayoutReady(() => {
      if (this.settings.setupDone) return this.restart();
      this.setStatus("not set up yet");
      if (!this.settings.welcomed) { this.settings.welcomed = true; this.save(); this.openChat(); } // once; then the brain icon opens it
    });
  }

  // Start (or restart) the server and send the vault. A missing server opens the setup steps instead of an error.
  async restart() {
    if (!this.settings.setupDone) { this.openChat(); return false; }
    this.problem = "";
    try {
      if (this.child) await this.stopServer();
      if (this.bridge) { this.bridge.close(); this.bridge = null; }
      await this.ensureServer(); await this.syncAll(false); return true;
    } catch (e) {
      this.problem = e.message;
      this.setStatus(e instanceof MissingServer ? "server not installed" : "offline");
      if (e instanceof MissingServer) new SetupModal(this).open();
      else { new Notice("AmpUp Memory: " + e.message, 10000); console.error(e); }
      return false;
    }
  }

  // Deletes the memory and reads the vault again. Only what the server keeps in the memory folder is removed, by name:
  // the folder is the user's choice and may hold other things.
  async rebuild() {
    try {
      if (!this.settings.autoStart) throw new Error("automatic start is off, so this plugin doesn't manage the memory");
      if (this.lock) await this.lock;
      this.prepare(); await this.stopLeftover(); await this.stopServer();
      const fs = require("fs"), path = require("path");
      for (const f of ["warehouse", "embeddings", "index", "inbox", "catalog.json", "schema.json", "server.pid", ".lock"]) fs.rmSync(path.join(this.store, f), { recursive: true, force: true });
      this.notes = {}; this.gone = []; this.reading = null; this.seen.clear(); this.schemaSet = false; await this.save();
    } catch (e) { new Notice("AmpUp Memory: couldn't rebuild: " + e.message, 10000); return; }
    if (await this.restart()) new Notice("AmpUp Memory: rebuilding from your notes");
  }

  // The ampup-memory binary: the path in settings, else where its installer puts it, else on PATH.
  findBinary() {
    const s = this.settings, fs = require("fs"), path = require("path"), os = require("os");
    const ok = (f) => { try { fs.accessSync(f, fs.constants.X_OK); return fs.statSync(f).isFile(); } catch { return false; } };
    if (s.binaryPath) {
      const f = s.binaryPath.replace(/^~/, os.homedir());
      if (!ok(f)) throw new MissingServer(`no ampup-memory binary at ${f}`);
      if (!serverFits(serverVersion(f))) throw new MissingServer(`${f} is version ${serverVersion(f)}, which this plugin can't use; it needs ${SERVER_VERSION}`);
      return f;
    }
    let other = "";
    const dirs = [path.join(os.homedir(), SERVER_DIR), path.join(os.homedir(), ".local/bin"), "/opt/homebrew/bin", "/usr/local/bin", ...(process.env.PATH || "").split(path.delimiter)];
    for (const d of dirs) { const f = path.join(d, "ampup-memory"); if (!d || !ok(f)) continue; if (serverFits(serverVersion(f))) return f; other = other || serverVersion(f); }
    if (other) throw new MissingServer(`the AmpUp Memory server found is version ${other}, which this plugin can't use; it needs ${SERVER_VERSION}`);
    throw new MissingServer("the AmpUp Memory server isn't installed");
  }

  onunload() {
    Object.values(this.timers).forEach(clearTimeout); clearTimeout(this.flushTimer); clearInterval(this.ticker);
    if (this.bridge) { this.bridge.close(); this.bridge = null; }
    if (this.child) { const c = this.child; this.child = null; c.kill("SIGTERM"); }
  }

  async save() { await this.saveData({ settings: this.settings, notes: this.notes, schemaSet: this.schemaSet, gone: this.gone, reading: this.reading, chats: this.chats }); }
  setStatus(s) { this.phase = s; this.showStatus(); }
  showStatus() { this.status.setText("AmpUp: " + this.summary().text); }

  // What is going on, in words for the chat, the settings and the status bar. "Ready" means the facts are there, not
  // just that the notes were sent.
  summary() {
    const n = Object.keys(this.notes).length, ph = this.phase || "starting";
    if (!this.settings.setupDone) return { kind: "setup", text: "Not set up yet" };
    if (this.problem) return { kind: "error", text: this.problem };
    if (/^(server stopped|sync failed)/.test(ph)) return { kind: "error", text: ph[0].toUpperCase() + ph.slice(1) };
    if (this.reading && !/^(starting|creating|sending|restarting)/.test(ph)) {
      const { done, of } = this.progress();
      return this.readError ? { kind: "error", text: `Reading is stuck at ${done} of ${of}: ${this.readError}` } : { kind: "busy", text: `Reading your notes: ${done} of ${of}`, done, of };
    }
    if (/^(up to date|connected|extracting)/.test(ph)) return n ? { kind: "ready", text: `Ready · ${count(n, "note")} remembered` } : { kind: "ready", text: "Ready, but no notes chosen yet" };
    return { kind: "busy", text: ph[0].toUpperCase() + ph.slice(1) + "…" };
  }

  // The server logs each finished round of notes; between rounds, count the notes that went through the bridge.
  saved() {
    try {
      const fs = require("fs"), fd = fs.openSync(require("path").join(this.store, "server.log"), "r");
      try {
        const size = fs.fstatSync(fd).size, from = Math.min(this.reading.offset, size), b = Buffer.alloc(size - from);
        fs.readSync(fd, b, 0, b.length, from);
        return [...b.toString("utf8").matchAll(/extracted org: (\d+) episodes/g)].reduce((t, m) => t + Number(m[1]), 0);
      } finally { fs.closeSync(fd); }
    } catch { return 0; }
  }
  progress() {
    const r = this.reading, share = Math.floor((this.saved() / r.want) * r.notes);
    return { done: Math.min(Math.max(share, this.seen.size), r.notes), of: r.notes };
  }
  tick() {
    if (this.reading && this.child) {
      const saved = this.saved();
      if (saved !== this.lastSaved) { this.lastSaved = saved; this.moved = Date.now(); }
      // A note edited before it was read is replaced, so its first version never finishes: stop waiting once all is quiet.
      const quiet = saved > 0 && !this.calls && !this.readError && Date.now() - (this.moved || Date.now()) > 5 * 60000;
      if (saved >= this.reading.want || quiet) {
        if (this.reading.notes > 5) new Notice(`AmpUp Memory: finished reading ${this.reading.notes} notes. Ask away.`);
        this.reading = null; this.seen.clear(); this.lastSaved = null; this.save();
      }
    }
    this.showStatus();
  }

  // ---------- the server ----------
  // The plugin owns a local AmpUp Memory server. New and changed notes are loaded while it is briefly stopped
  // (the loader keeps each note's own date); the running server then extracts facts from them in the background.
  async ready() {
    try { return (await requestUrl({ url: this.settings.serverUrl + "/ready", throw: false })).status === 200; }
    catch { return false; }
  }

  // The API key: the settings field, else the env file, else the environment Obsidian was started with.
  apiKey() {
    const s = this.settings, names = s.provider === "anthropic" ? ["ANTHROPIC_API_KEY", "LLM_API_KEY"] : ["OPENAI_API_KEY", "LLM_API_KEY"];
    if (s.llmApiKey) return s.llmApiKey;
    if (s.envFile) {
      try {
        const vars = {};
        for (const line of require("fs").readFileSync(s.envFile.replace(/^~/, require("os").homedir()), "utf8").split("\n")) {
          const m = line.match(/^\s*(?:export\s+)?([A-Z0-9_]+)\s*=\s*(.*?)\s*$/); if (m) vars[m[1]] = m[2].replace(/^["']|["']$/g, "");
        }
        for (const n of names) if (vars[n]) return vars[n];
      } catch (e) { new Notice("AmpUp Memory: can't read the env file: " + e.message); }
    }
    for (const n of names) if (process.env[n]) return process.env[n];
    return "";
  }

  prepare() {
    const s = this.settings, path = require("path");
    this.binary = this.findBinary();
    if (s.provider === "claude-code") this.claudeBin(); // fail early, with a clear message, when Claude Code isn't there
    if (!s.storeDir && typeof this.app.vault.adapter.getBasePath !== "function") throw new Error("set a memory folder in the plugin's settings");
    this.store = (s.storeDir || "").replace(/^~/, require("os").homedir()) || path.join(this.app.vault.adapter.getBasePath(), ".ampup-memory");
    // Syncing and rebuilding delete folders such as "inbox" and "index" in here, so never use a folder that holds other things.
    let there = []; try { there = require("fs").readdirSync(this.store).filter((f) => f !== ".DS_Store"); } catch {}
    if (there.length && !there.includes("server.log") && !there.includes("catalog.json"))
      throw new Error(`the memory folder ${this.store} already holds other files; choose an empty or new folder in the plugin's settings`);
    const env = Object.assign({}, process.env);
    // Never touch a team memory configured in the user's environment.
    for (const k of Object.keys(env)) if (/^(AMPUP_MEMORY_|MEMSTORE_)/.test(k)) delete env[k];
    Object.assign(env, {
      AMPUP_MEMORY_AUTOSTART: "0", AMPUP_MEMORY_CLIENT_UPDATE: "off", AMPUP_MEMORY_TELEMETRY: "off",
      AMPUP_MEMORY_MODEL_CACHE: "off", // otherwise the server keeps the model's replies, drawn from the notes, in ~/.cache
      AMPUP_MEMORY_EMBED: "local", AMPUP_MEMORY_COMPILE: "off", AMPUP_MEMORY_JUDGE: "off",
      AMPUP_MEMORY_EXTRACT_GOAL_BLIND: "1", // read notes for facts: from v0.2.47 the server doesn't unless told to
      AMPUP_MEMORY_EXTRACT_SESSIONS: "off", // questions and answers teach advice, but are never read back as facts
      AMPUP_MEMORY_LLM_MODEL: s.extractModel || s.llmModel,
      AMPUP_MEMORY_EXTRACT_PARALLEL: String(s.extractParallel), AMPUP_MEMORY_MODEL_TIMEOUT_SECS: "900",
      // Advice: learned from rated questions. One person's vault, so learn early and often.
      AMPUP_MEMORY_ADVICE_SECS: "120", AMPUP_MEMORY_ADVICE_MIN_NEW: "3", AMPUP_MEMORY_ADVICE_NOTE_MIN_NEW: "2",
    });
    const key = this.apiKey();
    this.bridgeKey = require("crypto").randomBytes(24).toString("hex"); // only the server we start may use the bridge
    if (s.provider === "claude-code") {
      // The server extracts through the plugin's local bridge, which runs each call with the signed-in claude CLI.
      Object.assign(env, { AMPUP_MEMORY_LLM: "openai", AMPUP_MEMORY_LLM_URL: `http://127.0.0.1:${s.bridgePort}/v1`,
        AMPUP_MEMORY_LLM_KEY: this.bridgeKey, AMPUP_MEMORY_LLM_MODEL: s.claudeExtractModel || s.claudeModel });
    } else if (s.provider === "anthropic") {
      // The server calls Claude's Messages API itself (x-api-key, anthropic-version); no proxy needed.
      Object.assign(env, { AMPUP_MEMORY_LLM: "anthropic", ANTHROPIC_API_KEY: key, AMPUP_MEMORY_LLM_KEY: key });
      if (s.extractBaseUrl) env.AMPUP_MEMORY_LLM_URL = s.extractBaseUrl;
    } else {
      Object.assign(env, { AMPUP_MEMORY_LLM: "openai", AMPUP_MEMORY_LLM_URL: s.extractBaseUrl || s.llmBaseUrl, AMPUP_MEMORY_LLM_KEY: key });
    }
    this.env = env;
  }

  cli(args) {
    const { execFile } = require("child_process");
    return new Promise((res, rej) => execFile(this.binary, [...args, "--local", this.store], { env: this.env },
      (e, out, err) => (e ? rej(new Error((err || e.message).trim().split("\n").pop())) : res(out))));
  }

  async startServer() {
    const fs = require("fs"), path = require("path"), { spawn } = require("child_process");
    fs.mkdirSync(this.store, { recursive: true });
    const port = new URL(this.settings.serverUrl).port || "8094";
    // A server that was just stopped can hold the port for a few seconds while it drains: when the new one exits
    // at once, try again. A server that is still starting is waited for, never replaced: on a busy machine startup
    // can take minutes, and a second one would leave the first running untracked.
    for (let attempt = 0; attempt < 6; attempt++) {
      const log = fs.openSync(path.join(this.store, "server.log"), "a");
      const child = spawn(this.binary, ["serve", "org", port, "--local", this.store], { env: this.env, stdio: ["ignore", log, log] });
      fs.closeSync(log); // the child holds its own copy
      this.child = child;
      fs.writeFileSync(path.join(this.store, "server.pid"), String(child.pid));
      child.on("exit", (c) => { if (this.child === child) { this.child = null; this.setStatus(`server stopped (${c})`); } });
      const until = Date.now() + 10 * 60000;
      while (this.child === child && Date.now() < until) { if (await this.ready()) return; await sleep(1000); }
      if (this.child === child) { // still alive but never ready: stop it rather than leave it behind
        this.child = null; child.kill("SIGKILL");
        throw new Error("the memory server did not become ready in 10 minutes; see server.log in " + this.store);
      }
      await sleep(3000);
    }
    throw new Error("the memory server did not start; see server.log in " + this.store);
  }

  // Process ids are reused (after a reboot, say), so check that this one is a memory server on our own folder.
  isOurServer(pid) {
    if (!Number.isInteger(pid) || pid <= 1) return Promise.resolve(false);
    return new Promise((res) => require("child_process").execFile("ps", ["-ww", "-p", String(pid), "-o", "command="],
      (e, out) => res(!e && / serve org \d+ --local /.test(out) && out.trim().endsWith("--local " + this.store))));
  }

  // A server this plugin started earlier (Obsidian reloaded it, or a quick off/on) is stopped and replaced.
  async stopLeftover() {
    const fs = require("fs"), path = require("path"), f = path.join(this.store, "server.pid");
    let pid; try { pid = Number(fs.readFileSync(f, "utf8")); } catch { return; }
    if (!(await this.isOurServer(pid))) { fs.rmSync(f, { force: true }); return; }
    this.setStatus("restarting server");
    try { process.kill(pid, "SIGTERM"); } catch {}
    for (let i = 0; i < 30; i++) { try { process.kill(pid, 0); } catch { break; } await sleep(500); }
    for (let i = 0; i < 20 && (await this.ready()); i++) await sleep(500);
  }

  async stopServer() {
    const c = this.child; if (!c) return;
    this.child = null;
    await new Promise((r) => { c.once("exit", r); c.kill("SIGTERM"); setTimeout(() => { c.kill("SIGKILL"); r(); }, 15000); });
  }

  async ensureServer() {
    this.external = !this.settings.autoStart;
    if (this.external) {
      // Use a server someone else runs; loading notes needs it stopped, so only asking works in this mode.
      if (!(await this.ready())) throw new Error(`no memory server answers at ${this.settings.serverUrl} (automatic start is off)`);
      this.setStatus("connected (external server)"); return;
    }
    this.prepare();
    if (this.settings.provider === "claude-code") await this.startBridge();
    await this.stopLeftover();
    if (await this.ready()) throw new Error(`another server already answers at ${this.settings.serverUrl}; stop it or change the port`);
    // Also when the memory folder changed or was deleted: its schema lives beside it.
    // Again when the goal changed (a new plugin version): only notes loaded after that are read with the new one.
    const goal = `${SCHEMA.name}@${SCHEMA.version}`;
    if (this.schemaSet !== goal || !require("fs").existsSync(require("path").join(this.store, "schema.json"))) {
      // A new store is created by its first serve; the schema is committed while no server holds it.
      this.setStatus("creating memory");
      await this.startServer(); await this.stopServer();
      const path = require("path"), f = path.join(this.store, "schema.json");
      require("fs").writeFileSync(f, JSON.stringify(SCHEMA, null, 1));
      await this.cli(["schema", "set", "org", f]);
      if (this.schemaSet && this.schemaSet !== goal && Object.keys(this.notes).length)
        new Notice("AmpUp Memory: this version reads notes differently. New and edited notes use it from now on; to read older notes again, use Settings → AmpUp Memory → Rebuild memory (this costs model calls).", 20000);
      this.schemaSet = goal; await this.save();
    }
    await this.startServer(); this.setStatus("connected");
  }

  async post(path, body) {
    const r = await requestUrl({ url: this.settings.serverUrl + path, method: "POST", contentType: "application/json", body: JSON.stringify(body), throw: false });
    if (r.status >= 300) throw new Error(`${path}: ${r.status} ${r.text.slice(0, 200)}`);
    return r.json;
  }

  // ---------- notes -> episodes ----------
  wanted(f, choice = this.settings) {
    if (!(f instanceof TFile) || f.extension !== "md") return false;
    // Answers saved from the memory are its own output, not sources: reading them back would echo old answers as facts.
    const fm = this.app.metadataCache.getFileCache(f)?.frontmatter;
    if (fm && fm.memory_question != null) return false;
    if (!this.inFolders(f.path, choice)) return false;
    const low = f.path.toLowerCase(); // "templates" also covers "Templates"
    return !split(this.settings.excludeFolders).some((d) => low === d.toLowerCase() || low.startsWith(d.toLowerCase() + "/"));
  }

  inFolders(path, { onlyFolders, includeFolders }) {
    return !onlyFolders || split(includeFolders).some((d) => path === d || path.startsWith(d + "/"));
  }

  dateOf(f) {
    const m = f.basename.match(/(\d{4}-\d{2}-\d{2})/);
    if (m) return Date.parse(m[1] + "T12:00:00Z");
    const fm = this.app.metadataCache.getFileCache(f)?.frontmatter;
    const d = fm && Date.parse(pick(fm, DATE_KEYS));
    return d || f.stat.ctime;
  }

  // How the note is introduced to the extractor: the owner's own writing, or something saved from a source.
  framing(f, at) {
    const fm = this.app.metadataCache.getFileCache(f)?.frontmatter;
    const src = pick(fm, SOURCE_KEYS), by = pick(fm, AUTHOR_KEYS), d = new Date(at).toISOString().slice(0, 10);
    if (!src && !by) return `Note "${f.path}" in my Obsidian vault, written by me, dated ${d}.`;
    return `Note "${f.path}" in my Obsidian vault: content I saved${by ? ` from ${by}` : ""}${src ? ` (${src})` : ""}, dated ${d}. ` +
      `It was written or said by them, not by me: its facts are about the places, things and topics it covers. ` +
      `That I saved it is the only fact about me.`;
  }

  queue(f) {
    if (!this.wanted(f)) return;
    clearTimeout(this.timers[f.path]);
    this.timers[f.path] = setTimeout(() => { delete this.timers[f.path]; this.syncFiles([f]).catch((e) => { this.setStatus("sync failed; trying again with the next change"); console.error(e); }); }, 15000);
  }

  async syncAll(loud) {
    if (!this.settings.setupDone) { this.openChat(); return; }
    const files = this.app.vault.getMarkdownFiles().filter((f) => this.wanted(f));
    for (const p of Object.keys(this.notes)) if (!files.some((f) => f.path === p)) this.drop(p);
    const n = await this.syncFiles(files);
    if (loud) new Notice(`AmpUp Memory: ${n} notes sent, ${files.length - n} unchanged`);
  }

  // One sync at a time: each pauses the server for a second or two.
  // A failed one doesn't hold up the next.
  syncFiles(files) { const run = (this.lock || Promise.resolve()).then(() => this._sync(files)); this.lock = run.catch(() => {}); return run; }

  async _sync(files) {
    const crypto = require("crypto"), fs = require("fs"), path = require("path");
    const batch = [];
    for (const f of files) {
      if (!this.wanted(f)) continue; // checked again: a note just created may not have had its frontmatter read yet
      const text = await this.app.vault.cachedRead(f);
      if (/^---\r?\n(?:(?!---)[^\n]*\n)*?memory_question:/.test(text)) continue; // an answer saved from the memory
      if (!text.trim()) { this.drop(f.path); continue; }
      if (this.notes[f.path]?.hash === hash(text)) continue;
      const at = this.dateOf(f), h = hash(text), head = `# ${f.basename}\n${this.framing(f, at)}\n\n`, parts = splitNote(text), src = this.sourceFor(f.path);
      batch.push({ path: f.path, h, src, eps: parts.map(({ context, part }, i) => ({
        episode_id: crypto.createHash("sha256").update(src + "\n" + h + (i ? "\n" + i : "")).digest("hex"),
        source: "doc:obsidian/" + src + (parts.length > 1 ? `#part${i + 1}` : ""), occurred_at: micros(at) + i, scope: "org",
        acl: ["group:local"],
        body: parts.length === 1 ? head + part : head + (context ? `Earlier in this note (context only, already recorded):\n${context}\n\n` : "") +
          `New part (${i + 1} of ${parts.length}):\n${part}`,
      })) });
    }
    if (!batch.length && !this.gone.length) { this.setStatus("up to date"); return 0; }
    if (this.external) { this.setStatus(`${batch.length} notes waiting (external server)`); return 0; }
    // What an edited note used to say is erased before its new text is loaded, so old facts can't answer for it.
    for (const b of batch) if (this.notes[b.path]) { this.gone.push(...this.sourcesOf(b.path)); delete this.notes[b.path]; }
    await this.save(); // if anything below fails, the next sync picks up from here
    await this.eraseGone();
    if (!batch.length) { this.setStatus("up to date"); return 0; }
    this.setStatus(`sending ${count(batch.length, "note")}`);
    const dir = path.join(this.store, "inbox");
    fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "episodes.jsonl"), batch.flatMap((b) => b.eps.map((e) => JSON.stringify(e))).join("\n") + "\n");
    await this.stopServer();
    let offset = 0; try { offset = fs.statSync(path.join(this.store, "server.log")).size; } catch {}
    try { await this.cli(["load", dir]); }
    finally { await this.startServer(); }
    batch.forEach((b) => (this.notes[b.path] = { hash: b.h, src: b.src, episode: b.eps[0].episode_id, episodes: b.eps.map((e) => e.episode_id) }));
    this.reading = this.reading || { offset, want: 0, notes: 0 };
    this.reading.want += batch.reduce((n, b) => n + b.eps.length, 0); this.reading.notes += batch.length; this.moved = Date.now();
    await this.save();
    this.setStatus("extracting in background");
    return batch.length;
  }

  // The name a note is stored under in the memory: its path when it was first read. A renamed note keeps its name (and
  // its facts); a new note at that old path gets another, so erasing one never erases the other.
  sourceFor(path) {
    const own = this.notes[path]; if (own) return own.src || path;
    const taken = new Set(Object.entries(this.notes).map(([p, n]) => n.src || p));
    let src = path; for (let i = 2; taken.has(src); i++) src = `${path}~${i}`;
    return src;
  }
  sourcesOf(path) {
    const n = this.notes[path], src = "doc:obsidian/" + (n.src || path), parts = (n.episodes || [n.episode]).length;
    return parts > 1 ? Array.from({ length: parts }, (_, i) => `${src}#part${i + 1}`) : [src];
  }

  // A deleted or excluded note: its facts are erased from the memory with the next sync.
  drop(path) { if (this.notes[path]) { this.gone.push(...this.sourcesOf(path)); delete this.notes[path]; this.save(); } }
  flushSoon() { if (!this.gone.length) return; clearTimeout(this.flushTimer); this.flushTimer = setTimeout(() => this.syncFiles([]).catch((e) => console.error(e)), 5000); }

  // Renaming or moving a note keeps its facts; it is only read again when its text changes.
  renamed(f, old) {
    if (!(f instanceof TFile)) return;
    clearTimeout(this.timers[old]); delete this.timers[old];
    if (this.notes[old] && this.wanted(f)) { this.notes[f.path] = { ...this.notes[old], src: this.notes[old].src || old }; delete this.notes[old]; this.save(); }
    else { this.drop(old); this.flushSoon(); }
    this.queue(f);
  }

  async eraseGone() {
    while (this.gone.length) {
      const sources = this.gone.slice(0, 500);
      await this.post("/admin", { op: "forget_source", org: "default", sources });
      this.gone = this.gone.slice(sources.length); await this.save();
    }
  }

  // ---------- asking ----------
  // End a question's session with the user's rating (+1 helpful, -1 not), or none if they didn't rate it.
  async endSession(id, question, answer, reward) {
    if (!id) return;
    try {
      await this.post("/sessions/end", { session_id: id, task: question, transcript: `User: ${question}\nAssistant: ${answer.slice(0, 1500)}`,
        outcome: reward == null ? "not rated" : reward > 0 ? "the answer helped" : "the answer was wrong or unhelpful", ...(reward == null ? {} : { reward }) });
    } catch (e) { console.warn("AmpUp end session", e); }
  }

  // One call to the model, with retries for a busy provider and an optional fallback model.
  async complete(prompt, opts) {
    const p = this.settings.provider;
    return p === "claude-code" ? this.completeClaudeCode(prompt, opts) : p === "anthropic" ? this.completeClaude(prompt, opts) : this.completeOpenAI(prompt, opts);
  }

  // ---------- signed-in Claude (claude CLI, headless) ----------
  claudeBin() {
    const s = this.settings, fs = require("fs"), path = require("path"), os = require("os");
    if (s.claudePath) return s.claudePath.replace(/^~/, os.homedir());
    // An app opened from the Dock doesn't get the shell's PATH, so also look where Claude Code's installers put it:
    // the native installer, Homebrew, and npm under nvm, Volta or a custom npm prefix (newest Node first).
    const home = os.homedir(), ls = (d) => { try { return fs.readdirSync(d); } catch { return []; } };
    const nvm = ls(path.join(home, ".nvm/versions/node")).sort((a, b) => b.localeCompare(a, undefined, { numeric: true }))
      .map((v) => path.join(home, ".nvm/versions/node", v, "bin"));
    const dirs = (process.env.PATH || "").split(path.delimiter).filter((d) => d && !d.includes("cli-shims")).concat([
      path.join(home, ".local/bin"), path.join(home, ".claude/local"), "/opt/homebrew/bin", "/usr/local/bin",
      ...nvm, path.join(home, ".volta/bin"), path.join(home, ".npm-global/bin"), path.join(home, ".bun/bin")]);
    for (const d of dirs) { const f = path.join(d, "claude"); try { fs.accessSync(f, fs.constants.X_OK); return f; } catch {} }
    throw new Error("can't find Claude Code (the claude command). Install it from https://claude.com/claude-code and sign in, " +
      "set its path under Settings → AmpUp Memory, or choose an API key provider there");
  }

  // One headless call: no tools, no MCP servers, no user settings or CLAUDE.md, no hooks (so nothing is logged
  // to other memories), no saved session. Uses whatever login the claude CLI has.
  runClaude(system, prompt, { model, effort, timeoutMs }) {
    const { spawn } = require("child_process"), path = require("path"), os = require("os"), bin = this.claudeBin();
    const args = ["-p", "--output-format", "json", "--model", model || this.settings.claudeModel, "--tools", "",
      "--strict-mcp-config", "--setting-sources", "", "--settings", JSON.stringify({ disableAllHooks: true }), "--no-session-persistence",
      "--system-prompt", system || "You are a careful text-processing function. Reply only with what is asked, in the format asked."];
    if (effort) args.push("--effort", effort);
    const env = Object.assign({}, process.env);
    for (const k of Object.keys(env)) if (/^(ANTHROPIC_API_KEY|ANTHROPIC_AUTH_TOKEN|CLAUDECODE|CLAUDE_CODE_ENTRYPOINT)$/.test(k)) delete env[k];
    env.PATH = [path.dirname(bin), "/opt/homebrew/bin", "/usr/local/bin", env.PATH || ""].join(":"); // the CLI may be a node script
    env.DISABLE_PROMPT_CACHING = "1"; // every call sends a new prompt, so storing it for reuse only doubles its input price
    env.AMPUP_MEMORY_HOOKS = "off"; // disableAllHooks doesn't reach the AmpUp plugin's hooks when managed settings enable it
    return new Promise((res, rej) => {
      const c = spawn(bin, args, { env, cwd: os.tmpdir(), stdio: ["pipe", "pipe", "pipe"] });
      let out = "", err = ""; c.stdout.on("data", (d) => (out += d)); c.stderr.on("data", (d) => (err += d));
      const timer = setTimeout(() => { c.kill("SIGTERM"); rej(new Error(`claude timed out after ${timeoutMs / 1000} s`)); }, timeoutMs);
      c.on("error", (e) => { clearTimeout(timer); rej(e); });
      c.on("close", (code) => {
        clearTimeout(timer);
        let j; try { j = JSON.parse(out); } catch { return rej(new Error(`claude exited ${code}: ${(err || out).trim().slice(-300)}`)); }
        if (j.is_error) return rej(new Error("claude: " + String(j.result || j.subtype).slice(0, 300)));
        const mu = j.modelUsage || {}, m = Object.keys(mu)[0];
        res({ text: String(j.result || "").trim(), model: m || model, input: j.usage?.input_tokens, output: j.usage?.output_tokens });
      });
      c.stdin.on("error", () => {}); // it quit before reading the prompt: "close" reports why
      c.stdin.end(prompt);
    });
  }

  async completeClaudeCode(prompt, { timeoutMs, log, effort, model }) {
    const t = Date.now();
    log(`Asking your signed-in Claude (${model || this.settings.claudeModel}${effort ? ", effort " + effort : ""})…`);
    // Claude Code shares the machine with the server's extraction calls, so allow it longer than an API call.
    const r = await this.runClaude(null, prompt, { model, effort, timeoutMs: Math.max(timeoutMs, 300000) });
    log(`${r.model} replied`);
    return { text: r.text, model: r.model, secs: (Date.now() - t) / 1000, tokens: r.input, out: r.output };
  }

  // A local OpenAI-style /v1/chat/completions endpoint for the memory server's extraction calls.
  async startBridge() {
    if (this.bridge) return;
    const http = require("http"), port = Number(this.settings.bridgePort);
    const server = http.createServer((req, res) => {
      const send = (code, obj) => { const b = JSON.stringify(obj); res.writeHead(code, { "content-type": "application/json", "content-length": Buffer.byteLength(b) }); res.end(b); };
      // Any web page can reach a local port, so only the server this plugin started, which holds the key, is answered.
      if (req.headers.authorization !== "Bearer " + this.bridgeKey) return send(401, { error: { message: "unauthorized" } });
      if (req.method === "GET" && /\/models$/.test(req.url)) return send(200, { data: [{ id: this.settings.claudeExtractModel || this.settings.claudeModel }] });
      if (req.method !== "POST" || !/chat\/completions$/.test(req.url)) return send(404, { error: { message: "not found" } });
      let body = ""; req.on("data", (d) => (body += d));
      req.on("end", async () => {
        try {
          const b = JSON.parse(body), msgs = b.messages || [];
          const flat = (c) => (typeof c === "string" ? c : (c || []).map((x) => x.text || "").join(""));
          const system = msgs.filter((m) => m.role === "system").map((m) => flat(m.content)).join("\n\n");
          const convo = msgs.filter((m) => m.role !== "system");
          let prompt = convo.length === 1 ? flat(convo[0].content) : convo.map((m) => `${m.role === "assistant" ? "Assistant" : "User"}: ${flat(m.content)}`).join("\n\n");
          if (b.response_format && b.response_format.type !== "text")
            prompt += "\n\nReply with JSON only" + (b.response_format.json_schema ? " matching this schema: " + JSON.stringify(b.response_format.json_schema.schema || b.response_format.json_schema) : "") + ". No prose, no code fences.";
          const note = prompt.match(/Note "([^"\n]+)" in my Obsidian vault/)?.[1];
          this.calls = (this.calls || 0) + 1;
          let r; try { r = await this.runClaude(system || null, prompt, { model: this.settings.claudeExtractModel || this.settings.claudeModel, timeoutMs: 600000 }); this.readError = ""; }
          catch (e) { this.readError = String(e.message || e).slice(0, 160); throw e; }
          finally { this.calls--; this.moved = Date.now(); }
          if (note && this.reading && this.notes[note]) this.seen.add(note);
          let text = r.text; const fence = text.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/); if (fence) text = fence[1];
          send(200, { id: "cc-" + Date.now(), object: "chat.completion", created: Math.floor(Date.now() / 1000), model: r.model,
            choices: [{ index: 0, message: { role: "assistant", content: text }, finish_reason: "stop" }],
            usage: { prompt_tokens: r.input || 0, completion_tokens: r.output || 0, total_tokens: (r.input || 0) + (r.output || 0) } });
        } catch (e) { console.error("AmpUp bridge", e); send(502, { error: { message: String(e.message || e) } }); }
      });
    });
    await new Promise((ok, bad) => { server.once("error", bad); server.listen(port, "127.0.0.1", ok); });
    this.bridge = server;
  }

  // Claude through the native Messages API. Plain HTTP because the plugin is one unbundled file (no npm SDK);
  // adaptive thinking is on by default on claude-opus-5-5, so depth is set with effort.
  async completeClaude(prompt, { maxTokens, timeoutMs, log, effort }) {
    const s = this.settings, t = Date.now(), base = (s.llmBaseUrl || "https://api.anthropic.com/v1").replace(/\/$/, "");
    const key = this.apiKey(); if (!key) throw new Error("no Anthropic API key: set the env file or the key in the plugin's settings");
    const call = (model) => Promise.race([requestUrl({
      url: base + "/messages", method: "POST", contentType: "application/json", throw: false,
      headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "anthropic-beta": "server-side-fallback-2026-07-01" },
      body: JSON.stringify({ model, max_tokens: maxTokens, messages: [{ role: "user", content: prompt }],
        output_config: { effort: effort || s.effort }, fallbacks: "default" }),
    }), sleep(timeoutMs).then(() => ({ status: 504, text: `timed out after ${timeoutMs / 1000} s` }))]);
    const busy = (r) => r.status === 429 || r.status === 529 || r.status === 503 || r.status === 504;
    let model = s.llmModel || "claude-opus-5-5", r;
    for (let attempt = 0; ; attempt++) {
      log(`Asking ${model}${attempt ? ` (try ${attempt + 1})` : ""}…`);
      r = await call(model);
      log(`${model} replied: ${r.status}${r.status >= 300 ? " " + String(r.text).slice(0, 80) : ""}`);
      if (!busy(r) || Date.now() - t > 180000) break;
      if (s.fallbackModel && model !== s.fallbackModel && attempt >= 2) model = s.fallbackModel;
      await sleep(Math.min(2000 + attempt * 1000, 8000));
    }
    if (r.status >= 300) throw new Error(`model: ${r.status} ${String(r.text).slice(0, 300)}`);
    const j = r.json;
    if (j.stop_reason === "refusal") throw new Error("Claude declined this request" + (j.stop_details?.category ? ` (${j.stop_details.category})` : ""));
    const text = (j.content || []).filter((b) => b.type === "text").map((b) => b.text).join("").trim();
    if (j.stop_reason === "max_tokens") log("Answer hit the token limit; raise Max answer tokens for a complete one");
    return { text, model: j.model || model, secs: (Date.now() - t) / 1000, tokens: j.usage?.input_tokens, out: j.usage?.output_tokens };
  }

  async completeOpenAI(prompt, { maxTokens, timeoutMs, log }) {
    const s = this.settings;
    let extra = {}; try { extra = JSON.parse(s.llmExtraBody || "{}"); } catch { new Notice("AmpUp Memory: extra body isn't valid JSON"); }
    const t = Date.now();
    const call = (model) => Promise.race([requestUrl({
      url: s.llmBaseUrl.replace(/\/$/, "") + "/chat/completions", method: "POST", contentType: "application/json", throw: false,
      headers: { Authorization: "Bearer " + this.apiKey() },
      body: JSON.stringify(Object.assign({ model, messages: [{ role: "user", content: prompt }], max_tokens: maxTokens, temperature: 0 }, extra)),
    }), sleep(timeoutMs).then(() => ({ status: 504, text: `timed out after ${timeoutMs / 1000} s` }))]);
    const busy = (r) => r.status === 429 || r.status === 503 || r.status === 504;
    let model = s.llmModel, r;
    // A busy or rate-limited provider (429, 503): try a few times, then the fallback model, then keep waiting for up to 3 minutes.
    for (let attempt = 0; ; attempt++) {
      log(`Asking ${model}${attempt ? ` (try ${attempt + 1})` : ""}…`);
      r = await call(model);
      log(`${model} replied: ${r.status}${r.status >= 300 ? " " + String(r.text).slice(0, 80) : ""}`);
      if (!busy(r) || Date.now() - t > 180000) break;
      if (s.fallbackModel && model !== s.fallbackModel && (attempt >= 2 || r.status === 504 || /quota/i.test(r.text))) model = s.fallbackModel;
      log(`Provider busy; waiting before trying again with ${model}`);
      await sleep(Math.min(2000 + attempt * 1000, 8000));
    }
    if (r.status >= 300) throw new Error(`model: ${r.status} ${String(r.text).slice(0, 300)}`);
    let text = r.json.choices[0].message.content || "";
    text = text.replace(/<(think|thought)>[\s\S]*?<\/\1>/g, "").trim();
    if (text.includes("</think>")) text = text.split("</think>").pop().trim();
    return { text, model, secs: (Date.now() - t) / 1000, tokens: r.json.usage?.prompt_tokens, out: r.json.usage?.completion_tokens };
  }

  // A question rarely uses the words a note used ("airlines I flew with" vs "my red-eye on JetBlue"), and search
  // returns only what is close to the query, so the cheap model writes a few searches in the words a note would use.
  async expandQueries(question, log) {
    const n = Number(this.settings.extraQueries) || 0;
    if (n <= 0) return [];
    try {
      const { text } = await this.complete(
        `My notes and chats are kept in a memory that is searched by meaning. Write up to ${n} short searches that together find ` +
        `every note needed to answer the question below, phrased the way I would have mentioned each thing in passing ` +
        `(for "how many pets do I have": "my dog", "adopted a cat", "my fish tank"). Cover each kind of item, event or ` +
        `place the answer may involve. Return only a JSON array of strings.\n\nQuestion: ${question}`,
        { maxTokens: 400, timeoutMs: 60000, log, effort: "low", model: this.settings.claudeExtractModel || undefined });
      const arr = JSON.parse(text.slice(text.indexOf("["), text.lastIndexOf("]") + 1));
      return arr.filter((q) => typeof q === "string" && q.trim()).slice(0, n);
    } catch (e) { log("Couldn't write extra searches (" + e.message + ")"); return []; }
  }

  // Deep mode: the model splits a broad question into a few searches (by area, by theme), so a plan draws on many notes.
  async subQueries(question, log) {
    const n = this.settings.deepQueries;
    try {
      const { text } = await this.complete(
        `Split this request into at most ${n} short search queries for a memory of my notes, so that together they find everything needed ` +
        `(by place, by theme, by constraint). Return only a JSON array of strings.\n\nRequest: ${question}`,
        { maxTokens: 2000, timeoutMs: 60000, log, effort: "low" });
      const arr = JSON.parse(text.slice(text.indexOf("["), text.lastIndexOf("]") + 1));
      return [question, ...arr.filter((q) => typeof q === "string" && q.trim()).slice(0, n)];
    } catch (e) { log("Couldn't split the question (" + e.message + "); searching it as one"); return [question]; }
  }

  openSettings() { this.app.setting.open(); this.app.setting.openTabById(this.manifest.id); }

  async openChat(where = "tab") {
    let leaf = this.app.workspace.getLeavesOfType(CHAT_VIEW)[0];
    if (!leaf) { leaf = where === "side" ? this.app.workspace.getRightLeaf(false) : this.app.workspace.getLeaf("tab"); await leaf.setViewState({ type: CHAT_VIEW, active: true }); }
    this.app.workspace.revealLeaf(leaf);
  }

  // Writes the chat as a note (excluded from memory by memory_question) and keeps it in plugin data for the history list.
  async saveChat(id) {
    const c = this.chats[id]; if (!c) return;
    c.updated = Date.now();
    const dir = normalizePath(this.settings.chatFolder || "Chats");
    if (!this.app.vault.getAbstractFileByPath(dir)) await this.app.vault.createFolder(dir).catch(() => {});
    if (!c.file) {
      const name = c.title.replace(/[\\/:*?"<>|#^\[\]]/g, "").slice(0, 60).trim() || "Chat";
      let p = normalizePath(`${dir}/${new Date(Number(id)).toISOString().slice(0, 10)} ${name}.md`), i = 2;
      while (this.app.vault.getAbstractFileByPath(p)) p = p.replace(/( \d+)?\.md$/, ` ${i++}.md`);
      c.file = p;
    }
    const md = `---\nmemory_question: ${JSON.stringify(c.title)}\nchat: true\nfolder: ${JSON.stringify(c.folder || "")}\nupdated: ${new Date(c.updated).toISOString()}\n---\n` +
      c.turns.map((t) => `## 🧑 ${t.q}\n\n${t.a}\n`).join("\n");
    const ex = this.app.vault.getAbstractFileByPath(c.file);
    if (ex instanceof TFile) await this.app.vault.modify(ex, md); else await this.app.vault.create(c.file, md);
    await this.save();
  }

  // Creates a vault note from an answer; memory_question keeps it out of the memory. An existing note is never changed:
  // when the name is taken, a number is added.
  async createNote(path, t) {
    const want = normalizePath(path.endsWith(".md") ? path : path + ".md"), dir = want.includes("/") ? want.slice(0, want.lastIndexOf("/")) : "";
    if (dir && !this.app.vault.getAbstractFileByPath(dir)) await this.app.vault.createFolder(dir).catch(() => {});
    let p = want; for (let i = 2; this.app.vault.getAbstractFileByPath(p); i++) p = want.replace(/\.md$/, ` ${i}.md`);
    return await this.app.vault.create(p, `---\nmemory_question: ${JSON.stringify(t.q)}\ngenerated: ${new Date().toISOString()}\nmodel: ${t.model || ""}\n---\n${t.a}\n`);
  }

  // opts: { deep: bool, folder: "Projects/Website" }: folder keeps only facts from notes under it.
  async ask(question, onLog, opts = {}) {
    const s = this.settings, t0 = Date.now(), deep = !!opts.deep;
    const folder = (opts.folder || "").trim().replace(/^\/+|\/+$/g, "");
    const log = (m) => { if (onLog) onLog(`[${((Date.now() - t0) / 1000).toFixed(1)}s] ${m}`); };
    if (this.lock) await this.lock; // a sync briefly stops the server
    // Each question is a session: the memory serves advice learned from earlier rated questions, and learns from this one's rating.
    let session = null, advice = "";
    log("Opening an advice session with the memory server…");
    try {
      session = await this.post("/sessions", { context: question, harness: "obsidian" });
      advice = [session.advice, session.own_situation && session.own_advice].filter(Boolean).join("\n");
      log(advice ? `Advice found: ${advice.split("\n").length} item(s) from earlier rated questions` : "No advice yet for this kind of question");
    } catch (e) { console.warn("AmpUp session", e); log("Advice session failed: " + e.message); }

    const history = (opts.history || []).slice(-6);
    const convo = history.map((t) => `Me: ${t.q}\nYou: ${t.a.length > 4000 ? t.a.slice(0, 4000) + " …" : t.a}`).join("\n\n");
    const searchQ = history.length ? `${question} (follow-up to: ${history.map((t) => t.q).join(" / ")})` : question;
    const queries = deep ? await this.subQueries(folder ? `${searchQ} (about my notes in ${folder})` : searchQ, log)
      : history.length ? [question, `${history[history.length - 1].q} ${question}`] : [question, ...await this.expandQueries(question, log)];
    const k = deep ? s.deepFacts : s.topFacts;
    log(`Searching memory: ${queries.length} quer${queries.length > 1 ? "ies" : "y"}, top ${k} facts each${folder ? `, only notes in ${folder}/` : ""}…`);
    // opts.today (a date): answer as of that day instead of now, to replay a question as it would have been answered then.
    const today = opts.today ? new Date(String(opts.today).replace(/^(\d{4})\/(\d{2})\/(\d{2}).*$/, "$1-$2-$3")) : new Date();
    const now = isNaN(today) ? Date.now() : today.getTime() + 86399000;
    const res = await this.post("/search", { data: queries.map((q, i) => [i, q, k, micros(now), 1200]) });
    if ((res.data || []).some((row) => row[1] && !Array.isArray(row[1]))) // a server started outside the plugin
      throw new Error(`the memory server at ${s.serverUrl} is a newer version than this plugin can use; it needs ${SERVER_VERSION}`);
    const byEpisode = Object.fromEntries(Object.entries(this.notes).flatMap(([p, n]) => (n.episodes || [n.episode]).map((e) => [e, p])));
    const noteOf = (h) => byEpisode[(h.source_episodes || [])[0]];
    const inFolder = (h) => !folder || (noteOf(h) || "").startsWith(folder + "/");
    // Each search hit carries the facts that corroborate or neighbour it under `facts`; each is a memory of its own,
    // in the order search ranked them. Facts that only report what someone (often an AI assistant) suggested are ranked
    // lower unless the question asks about a suggestion, so ideas I was given don't crowd out what I actually did and said.
    const asksSuggestion = ASKS_SUGGESTION.test(question);
    // Every hit search ranked comes first, in its order; the facts nested under them follow, up to as many again. (Cutting
    // the flattened list at k would serve only the first ~50 hits, as each carries 3-4 nested facts.)
    const demote = (list) => asksSuggestion ? list
      : list.map((h, r) => [h, r * (SUGGESTION.test(val(h)) ? 3 : 1)]).sort((a, b) => a[1] - b[1]).map((x) => x[0]);
    const seenFact = new Set(), hits = [], cap = 2 * k;
    const add = (h) => {
      const key = h.fact_id || h.id || `${h.entity || h.subject}|${h.predicate}|${JSON.stringify(h.value)}`;
      if (hits.length < cap && !seenFact.has(key) && inFolder(h)) { seenFact.add(key); hits.push(h); }
    };
    // With several searches, take their hits in turn (1st of each, then 2nd of each…), so each search gets its share.
    const rows = (res.data || []).map((row) => demote(row[1] || []));
    const tops = [];
    for (let r = 0; tops.length < k && rows.some((row) => r < row.length); r++) for (const row of rows) if (r < row.length) tops.push(row[r]);
    tops.slice(0, k).forEach(add);
    demote(tops.slice(0, k).flatMap((t) => t.facts || [])).forEach(add);
    log(`Found ${hits.length} distinct facts` + (hits[0] ? `; best match: "${String(hits[0].value).slice(0, 70)}"` : ""));
    if (!hits.length && !folder) throw new Error("no facts yet: your notes are still being read. Try again in a few minutes.");
    // The fact as stored: what it is about, the relation, its value, the line it was read from, and its note.
    const about = (h) => { const e = String(h.entity || h.subject || "").replace(/^me:me$/, "me").replace(/^[a-z_]+:/, ""); return e ? e + " — " : ""; };
    // The line the fact was read from is shown only when it adds something: most quotes just repeat the fact.
    const repeats = (h) => { const w = String(h.quote).toLowerCase().match(/[\p{L}\p{N}']{4,}/gu) || [], have = (val(h) + " " + h.predicate).toLowerCase();
      return w.length > 0 && w.filter((x) => have.includes(x)).length / w.length >= 0.7; };
    const facts = hits.map((h) => `- [${day(h.valid_from)}${h.valid_to ? " to " + day(h.valid_to) : ""}] ${about(h)}${h.predicate}: ${val(h)}` +
      `${h.quote && !repeats(h) ? ` (said: "${String(h.quote).slice(0, 300)}")` : ""}${noteOf(h) ? ` (from [[${noteOf(h).replace(/\.md$/, "")}]])` : ""}`);
    const seen = new Set(), excerpts = [], maxEx = deep ? s.deepExcerpts : 3;
    for (const h of hits) {
      const ep = (h.source_episodes || [])[0];
      if (h.source_snippet && !seen.has(ep) && excerpts.length < maxEx) { seen.add(ep); excerpts.push(`### From ${noteOf(h) || "a note"} (${day(h.valid_from)}):\n${h.source_snippet}`); }
    }
    // Asked about an earlier conversation ("remind me what you suggested"), the note itself is the best source: details
    // such as a list, a recipe or the notes of a song are often not all kept as facts. Add the note the top hits come from.
    // The notes the best hits come from (a hit near the top counts more), up to 3 of them and about 30,000 characters.
    let fullNote = "";
    if (asksSuggestion && !deep) {
      const score = {};
      hits.slice(0, 60).forEach((h, r) => { const p = noteOf(h); if (p) score[p] = (score[p] || 0) + 1 / (1 + r); });
      const parts = [];
      let room = 30000;
      for (const [p] of Object.entries(score).sort((a, b) => b[1] - a[1]).slice(0, 3)) {
        const f = this.app.vault.getMarkdownFiles().find((x) => x.path === p);
        if (!f || room <= 0) continue;
        const t = await this.app.vault.cachedRead(f);
        parts.push(`### The note ${p} in full:\n${t.length > room ? t.slice(0, room) + " …" : t}`);
        room -= t.length;
      }
      fullNote = parts.join("\n\n");
      if (parts.length) log(`Added ${parts.length} whole note(s) for a question about an earlier conversation`);
    }
    const how = deep
      ? "Build a complete, well-organised answer from them: group by place, day or theme as the request needs, include practical details " +
        "(costs, hours, booking, how to get there, best time) where the memory has them, and cite the note links like [[note]] for each item. " +
        "Use only what the memory holds; say what is missing rather than inventing it, and keep what I wrote myself (dates, budget, preferences) as constraints."
      : "Answer my question from them. Prefer the newest fact when facts disagree. Cite the note links like [[note]] for what you use. " +
        "For a count, a total, an order or the time between events, first find every fact that bears on it (they are often spread over " +
        "several notes, and the same item can appear twice), then work it out from their dates and amounts. A date known only to the " +
        "month, or worked out from words like 'last month' or 'last week', is approximate: include it when it could fall in the period I " +
        "ask about, and say which ones are uncertain. When I ask for tips, suggestions or ideas, build them on what I already do, have, like, am learning or said I want, and name those; " +
        "never suggest getting or starting something my notes say I already have or do: help me use it better instead; " +
        "leave out notes that don't bear on it; what I said about my own work or field counts most, and you may name specific " +
        "papers, places or products you know that fit it. If the notes hold something close to what I ask but worded a " +
        "little differently, open with it as the answer (\"the Tuesday sync, if you mean the team meeting\") and only then say how it differs. Give the answer first, then the working. " +
        "When no note states the answer outright but the facts point to one (she loves Lisbon, and booked \"a trip to my favourite city\"), " +
        "give that as the answer, say it is likely and which facts point to it; name a thing the notes describe but don't name when you know it. " +
        "An image's caption, alt text or description says what it shows. Work a start date out of a duration (\"I've been running for three months\", " +
        "written in June, means it started around March). When I ask which or what all, list every item any fact supports, including passing " +
        "mentions; keep track of whose each fact is: in a note with several people, what one says or does isn't true of the others. " +
        "A value my notes state outright (a count, a price, a date) is the answer; give a planned or likely change to it only as a caveat " +
        "after it, never in its place. When I ask how often, list each dated occurrence and give the usual gap between them. When I ask what " +
        "two people, projects or notes have in common, set what each one's facts say side by side and name what appears in both. " + "Say the memory doesn't hold the answer only when nothing in it points to one.";
    const layout = " Lay the answer out for easy reading: the answer first, short paragraphs, a list when there are several items, and a table only to " +
      "compare numbers or short values. When an item is itself a note, let its [[note]] link be the item's name; put every other link at the end of the sentence it supports.";
    const prompt = `Below are facts and excerpts remembered from my Obsidian notes${folder ? ` in ${folder}/` : ""}. ` +
      "Notes I saved from other people (reels, articles, clips) describe places and topics; they are not things I did. " + how + layout + "\n\n" +
      (advice ? "Advice learned from my earlier questions (follow it unless the facts contradict it):\n" + advice + "\n\n" : "") +
      "Memory:\n\nFacts:\n" + (facts.join("\n") || "(none)") +
      "\n\nExcerpts:\n\n" + excerpts.join("\n\n") + (fullNote ? "\n\n" + fullNote : "") +
      (convo ? "\n\nOur conversation so far (my new question may refer to it; when I ask for a change, give the full updated answer):\n\n" + convo : "") + `\n\nToday: ${(isNaN(today) ? new Date() : today).toISOString().slice(0, 10)}\nQuestion: ${question}\nAnswer:`;
    log(`Built the prompt: ${facts.length} facts, ${excerpts.length} note excerpts, ~${Math.round(prompt.length / 4)} tokens`);
    const r = await this.complete(prompt, { maxTokens: deep ? s.deepMaxTokens : s.llmMaxTokens, timeoutMs: (deep ? s.deepTimeoutSecs : 60) * 1000, log, effort: deep ? s.deepEffort : s.effort });
    log(`Answer ready: ${r.out ?? "?"} tokens written`);
    return { answer: r.text, hits, facts, model: r.model, advice, queries, sessionId: session?.session_id, secs: (Date.now() - t0) / 1000, tokens: r.tokens };
  }
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Every folder of the vault with how many notes it holds, subfolders included.
function folderCounts(app, keep) {
  const n = {};
  for (const f of app.vault.getMarkdownFiles()) {
    if (keep && !keep(f)) continue;
    const parts = f.path.split("/").slice(0, -1);
    parts.forEach((_, i) => { const d = parts.slice(0, i + 1).join("/"); n[d] = (n[d] || 0) + 1; });
  }
  return n;
}

class FolderModal extends FuzzySuggestModal {
  constructor(app, items, placeholder, done) { super(app); this.items = items; this.done = done; this.setPlaceholder(placeholder); }
  getItems() { return this.items; }
  getItemText(i) { return i.label; }
  onChooseItem(i) { this.done(i.path); }
}

// The "where to look" button of a question: all remembered notes, or one folder of them.
function folderButton(parent, plugin, value) {
  const b = parent.createEl("button", { cls: "amc-chip", attr: { "aria-label": "Choose which notes to search" } });
  const set = (v) => { b.value = v; b.setText(`Search in: ${v ? v.split("/").pop() : "all notes"} ▾`); b.title = v || "All remembered notes"; };
  b.type = "button"; set(value || "");
  b.onclick = () => {
    const n = folderCounts(plugin.app, (f) => plugin.notes[f.path]);
    new FolderModal(plugin.app, [{ path: "", label: `All remembered notes (${Object.keys(plugin.notes).length})` },
      ...Object.keys(n).sort().map((d) => ({ path: d, label: `${d} (${n[d]})` }))], "Search only in this folder…", set).open();
  };
  return { get value() { return b.value; }, set value(v) { set(v); } };
}

// Choose what to remember: the whole vault, or ticked folders. Changes a draft only; `changed` runs after each change.
function folderChooser(el, plugin, draft, changed) {
  const box = el.createDiv("ampup-folders");
  const draw = () => {
    box.empty();
    const readable = (f) => plugin.wanted(f, { onlyFolders: false }), all = folderCounts(plugin.app, readable), chosen = split(draft.includeFolders);
    const set = (list) => { draft.includeFolders = list.map((d) => d + "\n").join(""); draw(); changed(); };
    const radio = (label, desc, only) => {
      const l = box.createEl("label", { cls: "ampup-row" }), i = l.createEl("input", { type: "radio" });
      i.checked = !!draft.onlyFolders === only; i.onchange = () => { draft.onlyFolders = only; draw(); changed(); };
      const t = l.createDiv(); t.createDiv({ text: label }); t.createDiv({ cls: "amc-muted", text: desc });
    };
    radio("Everything in this vault", `${count(plugin.app.vault.getMarkdownFiles().filter(readable).length, "note")}. Saved chats and anything under "Leave out" in Advanced settings are skipped`, false);
    radio("Only folders I choose", "New notes in these folders are remembered too", true);
    if (!draft.onlyFolders) return;
    const list = box.createDiv("ampup-ticks");
    const rows = [...new Set([...Object.keys(all).filter((d) => !d.includes("/")), ...chosen])].sort();
    for (const d of rows) {
      const l = list.createEl("label", { cls: "ampup-row" }), i = l.createEl("input", { type: "checkbox" });
      const parent = chosen.find((c) => d.startsWith(c + "/"));
      i.checked = chosen.includes(d) || !!parent; i.disabled = !!parent && !chosen.includes(d);
      i.onchange = () => set(i.checked ? [...chosen, d] : chosen.filter((c) => c !== d));
      l.createSpan({ text: d }); l.createSpan({ cls: "amc-muted", text: all[d] ? count(all[d], "note") : "folder not found" });
    }
    if (!rows.length) list.createDiv({ cls: "amc-muted", text: "This vault has no folders yet." });
    const deeper = Object.keys(all).filter((d) => d.includes("/") && !chosen.includes(d)).sort();
    if (deeper.length) list.createEl("button", { text: "Choose a folder inside a folder…" }).onclick = () =>
      new FolderModal(plugin.app, deeper.map((d) => ({ path: d, label: `${d} (${all[d]})` })), "Remember this folder…", (d) => set([...chosen, d])).open();
  };
  draw();
}

function iconButton(parent, icon, label, act) {
  const b = parent.createEl("button", { cls: "amc-icon", attr: { "aria-label": label } });
  b.type = "button"; setIcon(b, icon); b.onclick = act; return b;
}

// Links to notes: one that opens a line, list item or table cell is that item's name and stays as it is; the others are
// sources, and become small tags so they don't drown the sentence they back.
function tidyLinks(md) {
  for (const a of md.querySelectorAll("a.internal-link")) {
    const name = (a.getAttribute("data-href") || "").split("#")[0].split("/").pop().replace(/\.md$/, "");
    if (a.textContent.includes("/")) a.textContent = name;
    const block = a.closest("li, td, th, p, h1, h2, h3, h4") || md, r = document.createRange();
    r.setStart(block, 0); r.setEndBefore(a);
    if (!r.toString().trim()) continue;
    a.classList.add("amc-cite"); a.title = name; a.textContent = name;
  }
}

class AskModal extends Modal {
  constructor(plugin, opts = {}) { super(plugin.app); this.plugin = plugin; this.opts = opts; }
  onOpen() {
    const { contentEl } = this;
    this.titleEl.setText("Ask AmpUp Memory");
    contentEl.addClass("ampup-ask");
    const input = contentEl.createEl("textarea", { cls: "ampup-ask-input", attr: { rows: 3, placeholder: this.opts.deep ? "Summarise where this project stands and what is still open" : "What did I decide about this last month?" } });
    const opts = contentEl.createDiv("ampup-ask-opts");
    const folderIn = folderButton(opts, this.plugin, this.opts.folder);
    const deepLbl = opts.createEl("label"); const deepIn = deepLbl.createEl("input", { type: "checkbox" }); deepLbl.appendText(" Search deeper (slower; for plans and summaries)");
    deepIn.checked = !!this.opts.deep;
    const btn = contentEl.createEl("button", { text: "Ask", cls: "mod-cta" });
    const out = contentEl.createDiv("ampup-ask-out");
    const go = async () => {
      const q = input.value.trim(); if (!q) return;
      btn.disabled = true; out.empty();
      const run = out.createEl("details", { cls: "ampup-log" }); run.open = true;
      const sum = run.createEl("summary", { text: "Working…" });
      const term = run.createEl("pre", { cls: "ampup-log-pre" });
      const onLog = (line) => { term.appendText(line + "\n"); term.scrollTop = term.scrollHeight; sum.setText("Working… " + line.replace(/^\[[^\]]*\] /, "")); };
      const body = out.createDiv();
      try {
        if (this.pending) { this.plugin.endSession(...this.pending, null); this.pending = null; }
        const { answer, facts, secs, tokens, model, advice, sessionId } = await this.plugin.ask(q, onLog, { deep: deepIn.checked, folder: folderIn.value });
        run.open = false; sum.setText(`Process log · done in ${secs.toFixed(1)} s`);
        { const out = body;
        await MarkdownRenderer.render(this.app, answer, out, "", this.plugin);
        const d = out.createEl("details"); d.createEl("summary", { text: `${model} · ${facts.length} facts used · ${tokens ?? "?"} prompt tokens · ${secs.toFixed(1)} s` });
        await MarkdownRenderer.render(this.app, facts.join("\n") || "No facts yet. Extraction may still be running.", d, "", this.plugin);
        if (advice) { const ad = out.createEl("details"); ad.createEl("summary", { text: "Advice the memory applied" }); ad.createEl("p", { text: advice }); }
        const saveBtn = out.createEl("button", { text: "Save as note", cls: "ampup-gap" });
        saveBtn.onclick = async () => {
          const dir = folderIn.value.trim().replace(/^\/+|\/+$/g, "");
          const name = q.replace(/[\\/:*?"<>|#^\[\]]/g, "").slice(0, 60).trim() || "Memory answer";
          const f = await this.plugin.createNote(`${dir ? dir + "/" : ""}${name} (${new Date().toISOString().slice(0, 10)}).md`, { q, a: answer, model });
          saveBtn.setText("Saved"); saveBtn.disabled = true; this.app.workspace.getLeaf(true).openFile(f); this.close();
        };
        if (sessionId) {
          this.pending = [sessionId, q, answer];
          const row = out.createDiv("ampup-gap");
          row.createSpan({ text: "Was this helpful? " });
          const rate = (r) => async () => { this.pending = null; row.empty(); row.createSpan({ text: r > 0 ? "Thanks, noted 👍" : "Thanks, noted. It will learn from this 👎" }); await this.plugin.endSession(sessionId, q, answer, r); };
          row.createEl("button", { text: "👍" }).onclick = rate(1);
          row.createEl("button", { text: "👎" }).onclick = rate(-1);
        }
        }
        out.querySelectorAll("a.internal-link").forEach((a) => a.addEventListener("click", (e) => {
          e.preventDefault(); this.app.workspace.openLinkText(a.getAttr("data-href"), "", false); this.close();
        }));
      } catch (e) { onLog("Error: " + e.message); sum.setText("Process log · failed"); body.createEl("p", { text: "Error: " + e.message }); }
      btn.disabled = false;
    };
    btn.onclick = go;
    input.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); go(); } });
    setTimeout(() => input.focus(), 0);
  }
  onClose() { if (this.pending) { this.plugin.endSession(...this.pending, null); this.pending = null; } this.contentEl.empty(); }
}

class ChatView extends ItemView {
  constructor(leaf, plugin) { super(leaf); this.plugin = plugin; this.chatId = null; this.busy = false; }
  getViewType() { return CHAT_VIEW; }
  getDisplayText() { return "Memory chat"; }
  getIcon() { return "brain"; }
  async onOpen() { this.render(); this.registerInterval(window.setInterval(() => this.showStatus(), 1500)); }

  // The line at the top right. Clicking it opens the settings.
  showStatus() {
    if (!this.pill) return;
    const s = this.plugin.summary();
    if (s.kind !== "setup" && this.settingUp) { this.settingUp = false; return this.render(); }
    this.pill.className = `amc-pill is-${s.kind}`; this.pill.setText(s.text); this.pill.title = s.text;
    if (this.gear) { this.pill.toggle(s.kind !== "ready"); this.gear.setAttribute("aria-label", `Settings · ${s.text}`); } // all is well: say nothing
    if (!this.note) return;
    this.note.toggle(s.kind === "busy" || s.kind === "error"); this.note.className = `amc-note is-${s.kind}`;
    this.noteText.setText(s.kind === "error" ? s.text : s.of ? `${s.text}. You can ask now, but answers may miss things until this is done.` : s.text);
    this.bar.toggle(!!s.of); if (s.of) { this.bar.max = s.of; this.bar.value = s.done; }
    this.fix.toggle(s.kind === "error");
  }

  // First run: what is needed, what to remember, start. Nothing is read or sent before Start.
  setup(root) {
    const pl = this.plugin, s = pl.settings, draft = { onlyFolders: s.onlyFolders, includeFolders: s.includeFolders };
    const w = root.createDiv("ampup-first"); w.createEl("h2", { text: "Set up AmpUp Memory" });
    w.createEl("p", { cls: "amc-muted", text: "It reads the notes you choose, remembers what they say, and answers your questions with links to them." });
    const step = (n, title) => { const d = w.createDiv("ampup-step"); d.createEl("h3", { text: `${n}. ${title}` }); return d; };
    const need = step(1, "Check what it needs"), checks = need.createDiv();
    const look = () => {
      checks.empty(); let ok = true;
      const line = (good, text, label, act) => {
        const r = checks.createDiv("ampup-row"); r.createSpan({ cls: good ? "ampup-ok" : "ampup-bad", text: good ? "✓" : "✗" }); r.createDiv({ cls: "ampup-grow", text });
        if (!good) { ok = false; r.createEl("button", { text: label }).onclick = act; }
      };
      let e = ""; try { pl.findBinary(); } catch (x) { e = x.message; }
      line(!e, e ? (/version/.test(e) ? e[0].toUpperCase() + e.slice(1) + "." : "The memory server isn't installed. It runs on this computer.") : "Memory server installed", "How to install", () => new SetupModal(pl).open());
      if (s.provider === "claude-code") {
        e = ""; try { pl.claudeBin(); } catch (x) { e = x.message; }
        line(!e, e ? "Claude Code isn't installed. Install it and sign in, or use an API key." : "Claude Code installed. It uses your Claude account, so no key is needed.", "Use an API key", () => pl.openSettings());
      } else line(!!pl.apiKey(), pl.apiKey() ? "API key found" : "No API key yet", "Add a key", () => pl.openSettings());
      return ok;
    };
    const again = need.createEl("button", { text: "Check again" });
    const what = step(2, "Choose what to remember");
    const go = step(3, "Start"), say = go.createEl("p", { cls: "amc-muted" }), start = go.createEl("button", { cls: "mod-cta" });
    const refresh = () => {
      const ok = look(), n = pl.app.vault.getMarkdownFiles().filter((f) => pl.wanted(f, draft)).length;
      again.toggle(!ok); start.disabled = !ok || !n; start.setText(n ? `Start reading ${count(n, "note")}` : "Start");
      say.setText(!n ? "Choose at least one folder that has notes." : "The text of these notes goes to the model you chose; the memory itself stays on this computer. Edits are picked up by themselves.");
    };
    again.onclick = refresh; folderChooser(what, pl, draft, refresh); refresh();
    start.onclick = async () => { Object.assign(s, draft, { setupDone: true }); pl.setStatus("starting"); await pl.save(); this.render(); pl.restart(); };
  }
  async onClose() { if (this.pending) { this.plugin.endSession(...this.pending, null); this.pending = null; } }
  get chat() { return this.chatId ? this.plugin.chats[this.chatId] : null; }

  render() {
    const root = this.contentEl; root.empty(); root.addClass("amc"); this.note = this.pill = null;
    this.settingUp = !this.plugin.settings.setupDone;
    if (this.settingUp) { this.pill = root.createSpan(); this.pill.hide(); this.setup(root); return; }
    root.toggleClass("is-list-closed", !!this.plugin.settings.chatListClosed); root.removeClass("is-list-over");
    const side = root.createDiv("amc-side");
    const newBtn = side.createEl("button", { cls: "amc-new", text: "New chat" }); setIcon(newBtn.createSpan({ cls: "amc-new-icon" }), "plus"); newBtn.prepend(newBtn.lastChild);
    newBtn.onclick = () => { this.chatId = null; this.render(); };
    const list = side.createDiv("amc-list");
    const chats = Object.entries(this.plugin.chats).sort((a, b) => (b[1].updated || 0) - (a[1].updated || 0));
    if (!chats.length) list.createDiv({ cls: "amc-muted", text: "No chats yet" });
    for (const [id, c] of chats) {
      const it = list.createDiv({ cls: "amc-item" + (id === this.chatId ? " is-active" : "") });
      it.createDiv({ cls: "amc-item-title", text: c.title });
      it.title = `${c.title}\n${new Date(c.updated || Number(id)).toLocaleDateString()}`;
      it.onclick = () => { this.chatId = id; this.render(); };
      const del = it.createEl("span", { cls: "amc-item-del", text: "×", attr: { "aria-label": "Remove from history (note stays)" } });
      del.onclick = async (e) => { e.stopPropagation(); delete this.plugin.chats[id]; if (this.chatId === id) this.chatId = null; await this.plugin.save(); this.render(); };
    }

    const main = root.createDiv("amc-main");
    const top = main.createDiv("amc-top");
    // In a narrow pane the list is closed to begin with and opens over the conversation.
    const open = () => (root.clientWidth < 700 ? root.hasClass("is-list-over") : !root.hasClass("is-list-closed"));
    const label = () => { fold.setAttribute("aria-label", open() ? "Hide the chat list" : "Show the chat list"); fold.setAttribute("aria-expanded", String(open())); };
    const fold = iconButton(top, "panel-left", "", async () => {
      if (root.clientWidth < 700) root.toggleClass("is-list-over", !root.hasClass("is-list-over"));
      else { const s = this.plugin.settings; s.chatListClosed = !s.chatListClosed; root.toggleClass("is-list-closed", s.chatListClosed); await this.plugin.save(); }
      label();
    });
    label();
    iconButton(top, "square-pen", "New chat", () => { this.chatId = null; this.render(); }).addClass("amc-new-top");
    top.createDiv({ cls: "amc-top-title", text: this.chat?.title || "New chat" });
    if (this.chat?.file) {
      iconButton(top, "file-text", "Open this chat as a note", () => { const f = this.app.vault.getAbstractFileByPath(this.chat.file); if (f instanceof TFile) this.app.workspace.getLeaf("tab").openFile(f); });
    }
    this.pill = top.createEl("button"); this.pill.onclick = () => this.plugin.openSettings();
    this.gear = iconButton(top, "settings", "Settings", () => this.plugin.openSettings());
    this.note = main.createDiv(); this.noteText = this.note.createDiv("ampup-grow"); this.bar = this.note.createEl("progress");
    this.fix = this.note.createEl("button", { text: "Try again" }); this.fix.onclick = () => { this.plugin.readError = ""; this.plugin.restart(); };
    this.scroller = main.createDiv("amc-scroll");
    this.msgs = this.scroller.createDiv("amc-msgs");
    if (this.chat) for (const t of this.chat.turns) { this.userMsg(t.q); this.answerMsg(t, this.msgs.createDiv("amc-bot")); }
    else this.empty();

    const comp = main.createDiv("amc-comp");
    const box = comp.createDiv("amc-box");
    this.input = box.createEl("textarea", { attr: { rows: 1, placeholder: this.chat ? "Ask a follow-up…" : "Ask your notes…" } });
    const grow = () => { this.input.style.height = "auto"; this.input.style.height = Math.min(this.input.scrollHeight, 220) + "px"; };
    this.input.addEventListener("input", grow);
    this.input.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); this.send(); } });
    const bar = box.createDiv("amc-bar");
    this.folderIn = folderButton(bar, this.plugin, this.chat?.folder);
    const dl = bar.createEl("label", { cls: "amc-chip", attr: { title: "Slower. Best for plans, comparisons and summaries of many notes." } }); this.deepIn = dl.createEl("input", { type: "checkbox" }); dl.appendText("Search deeper");
    this.deepIn.checked = this.chat?.deep ?? false;
    bar.createDiv({ cls: "amc-spacer" });
    this.sendBtn = iconButton(bar, "arrow-up", "Send (Enter). Shift+Enter starts a new line", () => this.send()); this.sendBtn.addClass("mod-cta", "amc-send");
    this.showStatus(); this.toBottom(); setTimeout(() => this.input.focus(), 0);
  }

  empty() {
    const e = this.msgs.createDiv("amc-empty");
    e.createEl("h2", { text: "Ask your second brain" });
    e.createDiv({ cls: "amc-muted", text: "Answers come only from your notes, with links to the notes they came from. Follow-ups keep the context." });
    const g = e.createDiv("amc-sugg");
    // Questions about your own folders: the largest ones that don't just wrap another.
    const n = folderCounts(this.app, (f) => this.plugin.notes[f.path]), dirs = Object.keys(n);
    const own = dirs.filter((d) => n[d] > 2 && !dirs.some((x) => x.startsWith(d + "/") && n[x] > n[d] * 0.6)).sort((a, b) => n[b] - n[a]);
    const name = (d) => d.split("/").pop(), [a, b] = own;
    for (const [q, deep, folder] of [a && [`What are the main ideas in my ${name(a)} notes?`, true, a], b && [`What is most useful in my ${name(b)} notes?`, false, b],
      ["What did I decide recently, and what is still open?", false, ""], ["Which of my notes connect to each other, and how?", true, ""]].filter(Boolean)) {
      const btn = g.createEl("button", { cls: "amc-sugg-btn", text: q });
      btn.onclick = () => { this.input.value = q; this.deepIn.checked = deep; this.folderIn.value = folder; this.send(); };
    }
  }

  userMsg(q) { this.msgs.createDiv("amc-user-row").createDiv({ cls: "amc-user", text: q }); }

  async answerMsg(t, box) {
    const md = box.createDiv("amc-md markdown-rendered"), acts = box.createDiv("amc-acts");
    await MarkdownRenderer.render(this.app, t.a, md, this.chat?.file || "", this);
    tidyLinks(md);
    md.querySelectorAll("a.internal-link").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); this.app.workspace.openLinkText(a.getAttr("data-href"), "", "tab"); }));
    const cp = iconButton(acts, "copy", "Copy", () => { navigator.clipboard.writeText(t.a); setIcon(cp, "check"); setTimeout(() => setIcon(cp, "copy"), 1200); });
    iconButton(acts, "file-plus", "Save as a note", () => {
      if (box.querySelector(".amc-save")) return;
      const row = box.createDiv("amc-save");
      const def = (this.folderIn?.value.trim() || "").replace(/^\/+|\/+$/g, "");
      const name = row.createEl("input", { type: "text" });
      name.value = normalizePath(`${def ? def + "/" : ""}${t.q.replace(/[\\/:*?"<>|#^\[\]]/g, "").slice(0, 50).trim() || "Memory answer"}.md`);
      const ok = row.createEl("button", { cls: "mod-cta", text: "Create" });
      const cancel = row.createEl("button", { cls: "amc-ghost", text: "Cancel" }); cancel.onclick = () => row.remove();
      const go = async () => {
        try { const f = await this.plugin.createNote(name.value, t); row.empty(); row.createSpan({ cls: "amc-muted", text: "Created " }); const a = row.createEl("a", { text: f.path }); a.onclick = () => this.app.workspace.getLeaf("tab").openFile(f); }
        catch (e) { new Notice("Couldn't create: " + e.message); }
      };
      ok.onclick = go; name.addEventListener("keydown", (e) => { if (e.key === "Enter") go(); });
      name.focus(); name.setSelectionRange(name.value.lastIndexOf("/") + 1, name.value.length - 3);
    });
    iconButton(acts, "info", "How this was answered", () => { const o = box.querySelector(".amc-info"); if (o) o.toggle(o.style.display === "none"); });
    const info = box.createDiv("amc-info"); info.hide();
    info.createDiv({ text: [t.model, t.facts != null && `${t.facts} facts searched`, t.secs && `${Math.round(t.secs)} seconds`].filter(Boolean).join(" · ") });
  }

  toBottom() { requestAnimationFrame(() => { this.scroller.scrollTop = this.scroller.scrollHeight; }); }

  async send() {
    const q = this.input.value.trim(); if (!q || this.busy) return;
    this.busy = true; this.sendBtn.disabled = true; this.input.value = ""; this.input.style.height = "auto";
    if (!this.chat) {
      this.chatId = String(Date.now());
      this.plugin.chats[this.chatId] = { title: q.slice(0, 80), folder: this.folderIn.value.trim(), deep: this.deepIn.checked, turns: [], updated: Date.now() };
      this.msgs.empty();
    }
    const id = this.chatId, c = this.chat; c.folder = this.folderIn.value.trim(); c.deep = this.deepIn.checked;
    this.userMsg(q);
    const box = this.msgs.createDiv("amc-bot");
    const st = box.createDiv("amc-status"); st.createDiv("amc-dot"); const stTxt = st.createSpan({ text: "Thinking…" });
    const pre = document.createElement("pre"); // shown under the answer's info button
    const onLog = (l) => { pre.appendText(l + "\n"); stTxt.setText(/^\[[^\]]*\] (Asking|Built)/.test(l) ? "Writing the answer…" : /Search|Found/.test(l) ? "Searching your notes…" : "Thinking…"); };
    this.toBottom();
    try {
      if (this.pending) { this.plugin.endSession(...this.pending, null); this.pending = null; }
      const r = await this.plugin.ask(q, onLog, { deep: c.deep, folder: c.folder, history: c.turns });
      const t = { q, a: r.answer, model: r.model, facts: r.facts.length, secs: r.secs };
      c.turns.push(t); await this.plugin.saveChat(id);
      if (this.chatId !== id) { // another chat was opened meanwhile: the answer waits in its own chat
        this.plugin.endSession(r.sessionId, q, r.answer, null); this.busy = false; this.sendBtn.disabled = false;
        if (this.plugin.chats[id]) new Notice(`AmpUp Memory: "${c.title}" has its answer`);
        return;
      }
      this.render();
      await new Promise((res) => setTimeout(res, 300));
      const lastBot = [...this.msgs.querySelectorAll(".amc-bot")].pop();
      if (lastBot) lastBot.querySelector(".amc-info")?.appendChild(pre);
      if (r.sessionId && lastBot) {
        this.pending = [r.sessionId, q, r.answer];
        const acts = lastBot.querySelector(".amc-acts");
        const rate = (v) => async () => { this.pending = null; up.remove(); dn.remove(); await this.plugin.endSession(r.sessionId, q, r.answer, v); new Notice(v > 0 ? "Thanks 👍" : "Noted, it will learn 👎"); };
        const up = iconButton(acts, "thumbs-up", "Good answer", rate(1)), dn = iconButton(acts, "thumbs-down", "Bad answer: it learns from this", rate(-1));
      }
      this.toBottom();
    } catch (e) { st.removeClass("amc-status"); st.addClass("amc-err"); stTxt.setText("Error: " + e.message); box.append(pre); st.querySelector(".amc-dot")?.remove(); }
    this.busy = false; if (this.sendBtn) this.sendBtn.disabled = false;
  }
}

class SettingsTab extends PluginSettingTab {
  constructor(app, plugin) { super(app, plugin); this.plugin = plugin; }
  hide() { clearInterval(this.timer); }
  display() {
    const { containerEl } = this; containerEl.empty();
    const s = this.plugin.settings;
    let into = containerEl;
    const text = (name, desc, key, secret) => new Setting(into).setName(name).setDesc(desc).addText((t) => {
      t.setValue(String(s[key])).onChange(async (v) => { s[key] = typeof DEFAULTS[key] === "number" ? Number(v) : v; await this.plugin.save(); });
      if (secret) t.inputEl.type = "password";
    });
    const pickOne = (name, desc, key, options) => new Setting(into).setName(name).setDesc(desc).addDropdown((d) => {
      for (const [v, l] of options) d.addOption(v, l);
      if (!options.some(([v]) => v === s[key])) d.addOption(s[key], s[key]);
      d.setValue(s[key]).onChange(async (v) => { s[key] = v; await this.plugin.save(); });
    });
    const heading = (t) => new Setting(into).setName(t).setHeading();
    let found = ""; try { found = this.plugin.findBinary(); } catch {}
    // What is going on now.
    const now = new Setting(containerEl).setName("Status");
    const show = () => now.setDesc(this.plugin.summary().text); show();
    clearInterval(this.timer); this.timer = setInterval(show, 1500);
    if (!s.setupDone) now.addButton((b) => b.setButtonText("Set up").setCta().onClick(() => { this.app.setting.close(); this.plugin.openChat(); }));
    else {
      now.addButton((b) => b.setButtonText("Sync now").setTooltip("Notes sync by themselves; this checks all of them now").onClick(async () => {
        b.setDisabled(true); try { await this.plugin.syncAll(true); } catch (e) { new Notice("AmpUp Memory: " + e.message, 10000); } b.setDisabled(false); }));
      heading("What to remember");
      const draft = { onlyFolders: s.onlyFolders, includeFolders: s.includeFolders }, area = containerEl.createDiv();
      const row = new Setting(containerEl); let save;
      const refresh = () => {
        const files = this.app.vault.getMarkdownFiles(), next = new Set(files.filter((f) => this.plugin.wanted(f, draft)).map((f) => f.path));
        const add = [...next].filter((x) => !this.plugin.notes[x]).length, gone = Object.keys(this.plugin.notes).filter((x) => !next.has(x)).length;
        const same = !!draft.onlyFolders === !!s.onlyFolders && draft.includeFolders === s.includeFolders;
        row.setDesc(same ? "Notes sync by themselves: when Obsidian opens, and about 15 seconds after you stop editing one."
          : `This reads ${count(add, "new note")} and forgets ${gone}. Your notes themselves aren't changed.`);
        save.setDisabled(same);
      };
      row.addButton((b) => { save = b; b.setButtonText("Save and sync").setCta().onClick(async () => {
        Object.assign(s, draft); await this.plugin.save(); this.display(); this.plugin.syncAll(true).catch((e) => new Notice("AmpUp Memory: " + e.message, 10000)); }); });
      folderChooser(area, this.plugin, draft, refresh); refresh();
    }
    heading("Model");
    new Setting(containerEl).setName("Provider").setDesc("Your signed-in Claude Code needs no API key. Or use a Claude or OpenAI-compatible API key.")
      .addDropdown((d) => d.addOption("claude-code", "My signed-in Claude (no key)").addOption("anthropic", "Claude API key").addOption("openai", "OpenAI-compatible API key").setValue(s.provider)
        .onChange(async (v) => {
          // Each provider keeps its own address, key and models, so a key is never sent to another provider.
          const own = ["llmBaseUrl", "llmApiKey", "llmModel", "fallbackModel", "extractBaseUrl", "extractModel", "llmExtraBody"];
          const fresh = { ...Object.fromEntries(own.map((k) => [k, DEFAULTS[k]])), ...(v === "anthropic" ? { llmBaseUrl: "https://api.anthropic.com/v1", llmModel: "claude-opus-5-5", extractModel: "claude-haiku-5-5" } : {}) };
          s.perProvider = { ...s.perProvider, [s.provider]: Object.fromEntries(own.map((k) => [k, s[k]])) };
          Object.assign(s, fresh, s.perProvider[v]); s.provider = v;
          await this.plugin.save(); this.display();
          await this.plugin.restart(); // the server extracts with the provider it was started with
        }));
    const MODELS = [["opus", "Opus (most capable)"], ["sonnet", "Sonnet"], ["haiku", "Haiku (fastest)"]];
    const EFFORT = ["low", "medium", "high", "xhigh", "max"].map((x) => [x, x]);
    if (s.provider === "claude-code") {
      pickOne("Answers your questions", "The Claude model that writes the answers", "claudeModel", MODELS);
      pickOne("Reads your notes", "Used once for each new or edited note. A larger model uses much more of your Claude allowance", "claudeExtractModel", [...MODELS, ["", "Same as above"]]);
    } else {
      text("API key", "Sent only to the address below and to the memory server on this computer", "llmApiKey", true);
      text("Base URL", "For example https://api.openai.com/v1 or https://openrouter.ai/api/v1", "llmBaseUrl");
      text("Answers your questions", "The model that writes the answers", "llmModel");
      text("Reads your notes (optional)", "A cheaper model for reading notes; empty uses the one above", "extractModel");
    }
    // Everything most people never need.
    const more = containerEl.createEl("details", { cls: "ampup-more" }); more.open = !!this.more; more.ontoggle = () => { this.more = more.open; };
    more.createEl("summary", { text: "Advanced settings" }); into = more.createDiv();
    new Setting(into).setName("AmpUp Memory server").setDesc(found ? `Found at ${found}` : "Not installed yet")
      .addButton((b) => b.setButtonText(found ? "Restart" : "How to install").onClick(async () => {
        if (!found) return new SetupModal(this.plugin).open();
        b.setDisabled(true); const ok = await this.plugin.restart(); b.setDisabled(false); if (ok) new Notice("AmpUp Memory: server restarted");
      }))
      .addExtraButton((b) => b.setIcon("github").setTooltip("AmpUp Memory on GitHub").onClick(() => window.open(REPO_URL)));
    if (s.provider !== "openai") {
      pickOne("Effort", "How hard Claude thinks about a normal question", "effort", EFFORT);
      pickOne("Effort when searching deeper", "", "deepEffort", EFFORT);
    }
    if (s.provider === "claude-code") {
      let cc = ""; try { cc = this.plugin.claudeBin(); } catch {}
      text("Claude Code path", cc ? `Found at ${cc}. Leave empty to keep finding it on PATH.` : "Not found on PATH. Install Claude Code and sign in, or set the path to the claude command.", "claudePath");
      text("Bridge port", "Local port the memory server extracts through", "bridgePort");
    } else {
    text("API key env file", "A .env file holding ANTHROPIC_API_KEY (or OPENAI_API_KEY); used when the API key above is empty", "envFile");
    text("Fallback model (optional)", "Answers when the main model is busy or out of quota", "fallbackModel");
    text("Max answer tokens", "", "llmMaxTokens");
    text("Extra request JSON", "Merged into each answer request, for provider-specific options", "llmExtraBody");
    text("Extraction URL (optional)", "A different OpenAI-compatible URL for the server's fact extraction", "extractBaseUrl");
    }
    heading("Memory server");
    text("Server URL", "Where the AmpUp Memory server listens", "serverUrl");
    new Setting(into).setName("Start the server automatically").addToggle((t) => t.setValue(s.autoStart).onChange(async (v) => { s.autoStart = v; await this.plugin.save(); }));
    text("Server binary", "Path to the ampup-memory binary; leave empty to find it by itself", "binaryPath");
    text("Memory folder", "Where the memory is stored; default is .ampup-memory inside the vault", "storeDir");
    text("Parallel extraction calls", "Keep within your provider's concurrency limit", "extractParallel");
    heading("Notes");
    text("Chat folder", "Where chats are saved as notes (kept out of the memory)", "chatFolder");
    text("Leave out", "Folders or notes to skip, separated by commas", "excludeFolders");
    text("Facts per answer", "", "topFacts");
    heading("Deep questions (plans, comparisons, summaries)");
    text("Searches per deep question", "The model splits a deep question into this many searches", "deepQueries");
    text("Extra searches per question", "The extraction model rewrites each question into this many searches in the words your notes would use, so facts that share no words with the question are found too. 0 turns it off", "extraQueries");
    text("Facts per search", "", "deepFacts");
    text("Note excerpts", "", "deepExcerpts");
    text("Max answer tokens", "", "deepMaxTokens");
    text("Timeout (seconds)", "", "deepTimeoutSecs");
    new Setting(into).setName("Rebuild memory").setDesc("Deletes the memory and sends the whole vault again (facts are extracted again, which costs model calls). Your notes aren't touched")
      .addButton((b) => b.setButtonText("Rebuild").setWarning().onClick(() => new RebuildModal(this.plugin).open()));
  }
}

class RebuildModal extends Modal {
  constructor(plugin) { super(plugin.app); this.plugin = plugin; }
  onOpen() {
    this.titleEl.setText("Rebuild the memory?");
    this.contentEl.createEl("p", { text: `This deletes the memory${this.plugin.store ? ` in ${this.plugin.store}` : ""}, including what it learned from your ratings, and reads ${Object.keys(this.plugin.notes).length || "all your"} notes again with your model. Your notes and saved chats aren't touched.` });
    const row = this.contentEl.createDiv("ampup-setup-row");
    row.createEl("button", { text: "Cancel" }).onclick = () => this.close();
    row.createEl("button", { text: "Delete and rebuild", cls: "mod-warning" }).onclick = async () => { this.close(); await this.plugin.rebuild(); };
  }
  onClose() { this.contentEl.empty(); }
}

// Shown when the AmpUp Memory server isn't installed: one command, then retry.
class SetupModal extends Modal {
  constructor(plugin) { super(plugin.app); this.plugin = plugin; }
  onOpen() {
    const { contentEl } = this; contentEl.addClass("ampup-setup");
    this.titleEl.setText("Set up AmpUp Memory");
    contentEl.createEl("p", { text: "This plugin runs AmpUp Memory, an open-source memory server, on your own machine. " +
      "It turns your notes into dated facts that answers can cite. Install it once with this command in a terminal (macOS or Linux):" });
    const code = contentEl.createDiv("ampup-setup-code");
    code.createEl("code", { text: INSTALL_CMD });
    const copy = code.createEl("button", { text: "Copy", cls: "amc-ghost" });
    copy.onclick = () => { navigator.clipboard.writeText(INSTALL_CMD); copy.setText("Copied"); setTimeout(() => copy.setText("Copy"), 1200); };
    contentEl.createEl("p", { cls: "amc-muted", text: "It installs to ~/" + SERVER_DIR + ", a folder only this plugin uses, so you can ignore what it says about your PATH and next steps. If you put it somewhere else, set its path under Settings → AmpUp Memory → Advanced settings → Server binary." });
    const row = contentEl.createDiv("ampup-setup-row");
    row.createEl("button", { text: "Open AmpUp Memory on GitHub" }).onclick = () => window.open(REPO_URL);
    const retry = row.createEl("button", { text: "I've installed it, start", cls: "mod-cta" });
    retry.onclick = async () => {
      retry.disabled = true; retry.setText("Starting…");
      try { this.plugin.findBinary(); } catch (e) { retry.disabled = false; retry.setText("I've installed it, start"); new Notice("AmpUp Memory: " + e.message); return; }
      this.close(); if (await this.plugin.restart()) new Notice("AmpUp Memory: connected");
    };
  }
  onClose() { this.contentEl.empty(); }
}
