# AmpUp Memory for Obsidian

**English** · [简体中文](docs/README.zh-CN.md) · [日本語](docs/README.ja.md) · [한국어](docs/README.ko.md) ·
[Español](docs/README.es.md) · [Português](docs/README.pt-BR.md) · [Français](docs/README.fr.md) ·
[Deutsch](docs/README.de.md) · [हिन्दी](docs/README.hi.md)

Ask your second brain anything, and get answers that link back to the notes they came from.

People use Obsidian as a second brain: one place for what they think, learn, do and save. AmpUp Memory reads that
place the way you'd want a good assistant to, and remembers it. Whatever you keep in your vault, you can ask about it:

- **What happened and when**: daily notes, journals, logs.
- **What was decided and what's still open**: work, projects, meetings, the people you work with.
- **What you know about a topic**: research, reading and course notes, literature notes, a Zettelkasten.
- **What you were thinking**: ideas, drafts, plans and goals, and how they changed.
- **What you saved**: articles, web clips, posts, bookmarks, saved AI chats.
- **The details of your life**: health, money, home, travel, family and friends.

It also works across all of these: "What have I learned since I started this project?", "What did I plan for this
month, and what actually happened?", or simply "What do my notes say about this?"

This plugin runs **[AmpUp Memory](https://github.com/A79-ai/ampup-memory)**, an open-source memory server, on your own
machine. AmpUp Memory turns your notes into dated facts. When you ask a question, the plugin searches those facts and
has a model write the answer, citing each note it used.

> ⭐ If this is useful, [star AmpUp Memory on GitHub](https://github.com/A79-ai/ampup-memory). That's the engine doing
> the remembering.

## What you can do

- **Ask memory**: a quick question, answered from your notes, with `[[links]]` to the notes it used.
- **Plan from memory (deep)**: plans, comparisons and summaries. The question is split into several searches
  so the answer draws on many notes.
- **Memory chat**: a chat view with history and follow-ups, in a tab or the sidebar. Each chat is also saved as a note.
- **Only this folder**: keep a question to one folder, such as a project or a course.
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

## Install

### 1. Install the AmpUp Memory server (once)

macOS or Linux:

```sh
curl -fsSL https://raw.githubusercontent.com/A79-ai/ampup-memory/main/install.sh | sh
```

It installs `ampup-memory` to `~/.local/bin`, where the plugin looks for it. If the plugin can't find it, it opens
these steps for you. Other ways to install are in the
[AmpUp Memory README](https://github.com/A79-ai/ampup-memory#other-ways-to-install).

### 2. Install the plugin

- **From Obsidian**: Settings → Community plugins → Browse → search "AmpUp Memory". *(Under review; until it is
  listed, use BRAT.)*
- **With [BRAT](https://github.com/TfTHacker/obsidian42-brat)**: add this repository's URL as a beta plugin.
- **By hand**: download `main.js`, `manifest.json` and `styles.css` from the
  [latest release](../../releases/latest) into `<your vault>/.obsidian/plugins/ampup-memory/`, then turn the plugin on.

### 3. Choose a model

Settings → AmpUp Memory → Model:

| Provider | What you need |
|---|---|
| Claude API key | An Anthropic API key |
| OpenAI-compatible | A key and base URL for OpenAI, OpenRouter, Gemini or any compatible API |
| My signed-in Claude | The `claude` command-line tool, signed in |

The same model extracts facts from your notes and writes the answers. You can set a cheaper model for extraction:
a small model (such as Claude Haiku) reading notes and a large one (such as Claude Opus) answering is what we test with.

## How well it remembers

We test the plugin on two public long-term memory benchmarks. The benchmarks were used to find gaps, and every
fix was written as a general rule for everyday notes, then checked on questions that were never looked at during
development.

**Setup:** each chat history is saved into a vault as one note per conversation, and the plugin reads it exactly as
it would read yours. Claude Haiku 5.5 extracts facts, Claude Opus 5.5 answers, and Claude Opus 5.5 grades each answer
against the benchmark's reference answer. Measured in December 2026.

### LongMemEval

[LongMemEval](https://github.com/xiaowu0162/LongMemEval) (LongMemEval-S) asks questions about a person's chat history
of about 50 conversations (about 115,000 tokens) each: single facts, facts spread over several conversations,
dates and timing, things that changed, preferences, and questions the history can't answer.

On the same 120-question sample, with the same models:

| System | Correct | Approx. cost per question |
|---|---|---|
| **AmpUp Memory for Obsidian** | **95.8%** (115/120) | **~$0.25** |
| Mem0 | 95.8% (115/120) | ~$0.38 |
| Full history in the prompt (no memory) | 96.7% (116/120) | ~$0.50 |

The three get different questions wrong: the plugin answered 3 that Mem0 missed and missed 3 that Mem0 answered,
and against the full history it won 3 and lost 4.

**On questions never used during development** (120 other questions from LongMemEval-S, same mix of types, read
from scratch), the plugin scored **93.3%** (112/120):

| Question type | Correct |
|---|---|
| Something you said in one conversation | 18/18 |
| Something the assistant said | 20/20 |
| Facts that changed | 22/22 |
| Facts spread over several conversations | 24/27 |
| Dates and timing | 20/23 |
| Preferences | 8/10 |

### LoCoMo

[LoCoMo](https://github.com/snap-research/locomo) asks about long conversations between two people over many
months. On 361 questions never used during development, the plugin scored **95.3%** (344/361).

### About the cost

Cost is the approximate API cost per question at list prices, including reading the whole history. In LongMemEval
every question comes with its own history, so the plugin reads about 50 conversations for each one. In a real vault
the notes are read once, then only new or changed notes, so most questions only pay for the answer. Full history
in the prompt pays for the whole history on every question, and that cost grows with the vault.

The Mem0 and full-history results are from AmpUp's internal runs of those systems on the same 120 questions with the
same models, using Mem0's own benchmark harness; they are not published yet. The scripts we used are in [`evals/`](evals); the datasets are downloaded separately.

## Before you install: what this plugin does outside Obsidian

Obsidian asks plugins to state these up front.

- **It runs a program on your computer.** It starts the AmpUp Memory server (`ampup-memory`) and stops it when
  Obsidian closes. With "My signed-in Claude" it also runs the `claude` command-line tool.
- **It opens local ports.** The memory server listens on `127.0.0.1:8094`. With "My signed-in Claude", a small local
  bridge also listens on `127.0.0.1:8097`. Both accept connections from this machine only.
- **It sends your notes to the model you choose.** The text of the notes it reads (the whole vault, or only the
  folders you include) goes to your model provider for fact extraction, and the matching facts go with each
  question. Nothing is sent to AmpUp. The server's own telemetry and update checks are turned off. On first use the
  server downloads ONNX Runtime from its GitHub release (checked against its sha256 and kept in `~/.ampup-memory`)
  so that it can rank search results locally.
- **It needs an account with a model provider.** The API key is stored in this plugin's settings file inside your
  vault (`.obsidian/plugins/ampup-memory/data.json`), or read from an `.env` file you point it to.
- **It writes files outside your notes.** The memory is stored in `.ampup-memory/` inside your vault, a hidden folder
  Obsidian doesn't show, unless you choose another folder. Chats and saved answers are written as notes; they are
  kept out of the memory so old answers aren't read back as facts.
- **Desktop only**, on macOS and Linux.

## Settings worth knowing

- **Only these folders / Excluded folders**: what gets sent to the memory.
- **Rebuild memory**: deletes the memory and reads the whole vault again (this costs model calls).
- **Start the server automatically**: turn it off to use an AmpUp Memory server you run yourself. In that mode the
  plugin only asks questions; it doesn't send notes.

## Troubleshooting

- **"Server not installed"**: run the install command above, then "Set up the memory server" from the command
  palette and click *I've installed it, start*.
- **The server didn't start**: read `server.log` in the memory folder (`.ampup-memory/` in your vault).
- **Answers say there are no facts yet**: extraction runs in the background after notes are loaded; large vaults
  take a while the first time.

## Development

The plugin is a single unbundled `main.js`, so there's no build step. `scripts/harness/run.js` runs it outside
Obsidian against a vault folder:

```sh
node scripts/harness/run.js path/to/vault "What did I decide about the kitchen renovation?"
```

If you run it in a loop with "My signed-in Claude" and also use the AmpUp Memory plugin for Claude Code, set
`AMPUP_MEMORY_HOOKS=off` so the test calls don't open memory sessions. The plugin's own calls already set it.

Releases: bump `version` in `manifest.json` and `versions.json`, then push a tag with the same version (`0.1.1`).
The release workflow attaches `main.js`, `manifest.json` and `styles.css`.

## License

Apache 2.0, like [AmpUp Memory](https://github.com/A79-ai/ampup-memory).
