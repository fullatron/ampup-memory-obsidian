# AmpUp Memory for Obsidian

**English** · [简体中文](docs/README.zh-CN.md) · [日本語](docs/README.ja.md) · [한국어](docs/README.ko.md) ·
[Español](docs/README.es.md) · [Português](docs/README.pt-BR.md) · [Français](docs/README.fr.md) ·
[Deutsch](docs/README.de.md) · [हिन्दी](docs/README.hi.md)

Ask your second brain anything, and get answers that link back to the notes they came from.

AmpUp Memory reads the notes you choose and remembers what they say as dated facts, so it can tell what happened when
and which version of a fact is current. Here is an example from a made-up demo vault. One daily note says the lease was
signed on 4 Aug at 1,450 EUR. Another says the landlord emailed on 1 Oct to say it would be 1,520 EUR from January. A
third says that on 10 Oct it was agreed to stay at 1,450 EUR until Aug 2028. Asked "What will my rent be next year?",
the plugin answers 1,450 EUR, links the three notes and says the increase won't apply.

**[Get it from the Obsidian plugin directory](https://community.obsidian.md/plugins/ampup-memory)**

![Memory chat in Obsidian: a question about rent, answered from three daily notes with links to each](docs/images/chat.png)

This plugin runs **[AmpUp Memory](https://github.com/A79-ai/ampup-memory)**, an open-source memory server, on your own
machine. AmpUp Memory turns your notes into dated facts. When you ask a question, the plugin searches those facts and
has a model write the answer, citing each note it used.

> ⭐ If this is useful, [star AmpUp Memory on GitHub](https://github.com/A79-ai/ampup-memory). That's the engine doing
> the remembering.

You can ask about whatever you keep in your vault:

- **What happened and when**: daily notes, journals, logs.
- **What was decided and what's still open**: work, projects, meetings, the people you work with.
- **What you know about a topic**: research, reading and course notes, literature notes, a Zettelkasten.
- **What you were thinking**: ideas, drafts, plans and goals, and how they changed.
- **What you saved**: articles, web clips, posts, bookmarks, saved AI chats.
- **The details of your life**: health, money, home, travel, family and friends.

It also works across all of these: "What have I learned since I started this project?", "What did I plan for this
month, and what actually happened?", or simply "What do my notes say about this?"

## What you can do

- **Ask memory**: a quick question, answered from your notes, with `[[links]]` to the notes it used.
- **Plan from memory (deep)**: plans, comparisons and summaries. The question is split into several searches
  so the answer draws on many notes.
- **Memory chat**: a chat view with history and follow-ups, in a tab or the sidebar. Each chat is also saved as a note.
- **Search in**: keep a question to one folder, such as a project or a course.
- **👍 / 👎**: rate an answer. AmpUp Memory learns from your ratings and gives the model short advice on later
  questions like it.

### What it pays attention to

- **Things said in passing.** "Picked up a standing desk today, how should I set it up?" is remembered as a purchase,
  not just a question.
- **Changes over time.** When a value changes (a new job, a new address, a new target), the newest one wins, and the
  old one is kept so you can ask what changed.
- **Dates.** "Last weekend" and "two weeks ago" are turned into real dates, so you can ask what happened in March or
  how long ago something was.
- **Whose fact it is.** What you did, what someone else said in a meeting, and what an assistant only suggested are
  kept apart.
- **Suggestions that fit you.** Tips build on what your notes say you already have, do or are learning, instead of
  telling you to buy something you own.

Notes with a `source`, `url`, `creator` or `author` in their frontmatter are treated as saved from someone else: their
facts are about the places and topics they cover, not about you.

## What you need

- **Obsidian on macOS or Linux.** The plugin does not run on Windows or on mobile.
- **A model.** Either Claude Code (the `claude` command-line tool), signed in, or an API key for Claude or an
  OpenAI-compatible provider.

The text of the notes you choose to remember is sent to that model provider. [Before you install](#before-you-install)
lists everything the plugin does outside Obsidian.

## Install

### 1. Install the AmpUp Memory server (once)

macOS or Linux:

```sh
curl -fsSL https://raw.githubusercontent.com/A79-ai/ampup-memory/v0.2.43/install.sh | AMPUP_MEMORY_VERSION=v0.2.43 AMPUP_MEMORY_INSTALL_DIR="$HOME/.ampup-memory-obsidian" sh
```

It installs AmpUp Memory v0.2.43, the version this plugin is tested with, to `~/.ampup-memory-obsidian`, a folder only
this plugin uses. An AmpUp Memory you already have is left alone. Newer versions, from v0.2.49 on, don't work with the
plugin yet. You can ignore what the installer says about your PATH and next steps. If the plugin can't find the server,
it opens these steps for you.

### 2. Install the plugin

Open [AmpUp Memory in the Obsidian plugin directory](https://community.obsidian.md/plugins/ampup-memory) and click
**Add to Obsidian**, or search for it under Settings → Community plugins → Browse. If that doesn't work, use one of
these two ways:

- **With [BRAT](https://github.com/TfTHacker/obsidian42-brat)**: add a beta plugin and paste
  `https://github.com/fullatron/ampup-memory-obsidian`.
- **By hand**: download `main.js`, `manifest.json` and `styles.css` from the
  [latest release](https://github.com/fullatron/ampup-memory-obsidian/releases/latest) and put them in
  `<your vault>/.obsidian/plugins/ampup-memory/`.

Then check that AmpUp Memory is turned on under Settings → Community plugins.

### 3. Choose a model

The plugin starts with **My signed-in Claude (no key)**, which uses Claude Code. If the `claude` command-line tool is
installed and signed in, there is nothing to change. To use an API key instead, open Settings → AmpUp Memory → Model and
pick a provider:

| Provider | What you need |
|---|---|
| My signed-in Claude (no key) | The `claude` command-line tool, signed in |
| Claude API key | An Anthropic API key |
| OpenAI-compatible API key | A key and base URL for OpenAI, OpenRouter, Gemini or any compatible API |

One model reads your notes and turns them into facts; another writes the answers. With Claude, the plugin starts with
Claude Haiku reading and Claude Opus answering, which is what we test with. With an OpenAI-compatible provider, one
model does both unless you set an extraction model. Reading a large vault with a large model costs many times more.

### 4. Choose what to remember

Click the brain icon. The first time, it checks that everything it needs is installed and asks which folders to
remember. Nothing is read or sent to a model until you press **Start**.

After that:

- **Sync is automatic.** Notes are checked when Obsidian opens, and an edit is picked up about 15 seconds after you stop
  typing. **Sync now** in the settings checks everything at once.
- **The line at the top of the chat says where it is**: `Reading your notes: 20 of 61`, then `Ready`. You can ask while
  it reads, but answers may miss things until it is done. If reading is stuck, it says why.
- **Search in** limits one question to a folder. To change what is remembered, open Settings → AmpUp Memory.

## How well it remembers

We use two public long-term memory benchmarks to find gaps. When the plugin gets something wrong, we write a general
rule for everyday notes, never one for a test question.

**Setup:** each chat history is saved into a vault as one note per conversation, and the plugin reads the notes.
Claude Haiku 5.5 extracts facts, Claude Opus 5.5 answers, and Claude Opus 5.5 grades each answer against the
benchmark's reference answer. Measured in December 2026.

### LongMemEval

[LongMemEval](https://github.com/xiaowu0162/LongMemEval) (LongMemEval-S) asks questions about a person's chat history
of about 50 conversations (about 115,000 tokens) each: single facts, facts spread over several conversations,
dates and timing, things that changed, preferences, and questions the history can't answer.

On a 120-question sample, the one we also used to find gaps, the plugin scored **96.7%** (116/120) with its
current rules and every note read from scratch. The other results below were measured before the latest rule changes.

The same 116 of 120, by question type:

| Question type | Correct |
|---|---|
| Something you said in one conversation | 20/20 |
| Something the assistant said | 20/20 |
| Facts that changed | 20/20 |
| Facts spread over several conversations | 17/20 |
| Dates and timing | 19/20 |
| Preferences | 20/20 |

For reference, Mem0 reports 94.4 on LongMemEval on [its research page](https://mem0.ai/research). That page doesn't say
which models or questions were used, so the number can't be compared directly with ours.

### LoCoMo

[LoCoMo](https://github.com/snap-research/locomo) asks about long conversations between two people over many
months. On a sample of 361 questions, the plugin scored **95.3%** (344/361).

All of these results are from version 0.1.0. Version 0.2.0 reads notes with the same rules; it only adds an instruction on
how answers are laid out, which has not been measured yet.

### About the cost

Cost is an estimate of the API cost per question at list prices, including reading the whole history but not the
grading. In LongMemEval every question comes with its own history, so the plugin reads about 50 conversations for each
one. In a real vault the notes are read once, then only new or changed notes, so most questions only pay for the
answer. Full history in the prompt pays for the whole history on every question, and that cost grows with the vault.

We logged the tokens of 121 questions: reading a history costs about $0.43, once, and each answer about $0.17. A
LongMemEval question, which needs both, comes to about $0.60.

The scripts we used are in [`evals/`](evals); the datasets are downloaded separately.

<a id="before-you-install"></a>

## Before you install: what this plugin does outside Obsidian

Obsidian asks plugins to state these up front.

- **It runs a program on your computer.** It starts the AmpUp Memory server (`ampup-memory`) and stops it when
  Obsidian closes. With "My signed-in Claude" it also runs the `claude` command-line tool.
- **It opens local ports.** The memory server listens on `127.0.0.1:8094`. With "My signed-in Claude", a small local
  bridge also listens on `127.0.0.1:8097`. Both accept connections from this machine only, and the bridge answers only
  the memory server this plugin started.
- **It sends your notes to the model you choose.** The text of the notes it reads (the whole vault, or only the
  folders you include) goes to your model provider for fact extraction, and the matching facts go with each
  question. Nothing is sent to AmpUp. The server's own telemetry and update checks are turned off. On first use the
  server downloads ONNX Runtime from its GitHub release (checked against its sha256 and kept in `~/.ampup-memory`)
  so that it can rank search results locally.
- **It needs an account with a model provider.** The API key is stored in this plugin's settings file inside your
  vault (`.obsidian/plugins/ampup-memory/data.json`), or read from an `.env` file you point it to.
- **It writes files outside your notes.** The memory is stored in `.ampup-memory/` inside your vault, a hidden folder
  Obsidian doesn't show, unless you choose another folder. Chats and saved answers are written as notes, and those
  notes are not read back as facts. The memory does keep a record of your questions, answers and ratings on your
  machine, to learn advice from.
- **It forgets what you delete.** When you edit or delete a note, the facts read from its old text are erased from the
  memory. Renaming or moving a note keeps them.
- **Desktop only**, on macOS and Linux.

## Settings worth knowing

- **What to remember / Leave out**: what gets sent to the memory.
- **Rebuild memory**: deletes the memory and reads the whole vault again (this costs model calls). Do this after an
  update if you want older notes read with the new rules; otherwise only new and edited notes use them.
- **Start the server automatically**: turn it off to use an AmpUp Memory server you run yourself. In that mode the
  plugin only asks questions; it doesn't send notes.

## Troubleshooting

- **"Server not installed"**: run the install command above, then "Set up the memory server" from the command
  palette and click *I've installed it, start*.
- **The server didn't start**: read `server.log` in the memory folder (`.ampup-memory/` in your vault).
- **"No facts yet"**: extraction runs in the background after notes are loaded; large vaults
  take a while the first time.

## Development

The plugin is a single unbundled `main.js`, so there's no build step. `scripts/harness/run.js` runs it outside
Obsidian against a vault folder:

```sh
node scripts/harness/run.js path/to/vault "What did I decide about the kitchen renovation?"
```

If you run it in a loop with "My signed-in Claude" and also use the AmpUp Memory plugin for Claude Code, set
`AMPUP_MEMORY_HOOKS=off` so the test calls don't open memory sessions. The plugin's own calls already set it.

`node scripts/test.js` checks the parts that touch files, processes and ports; it needs no server or model.

Releases: bump `version` in `manifest.json` and `versions.json`, then push a tag with the same version (`0.2.1`).
The release workflow attaches `main.js`, `manifest.json` and `styles.css`.

## License

Apache 2.0, like [AmpUp Memory](https://github.com/A79-ai/ampup-memory).
