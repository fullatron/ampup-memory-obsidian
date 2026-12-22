# AmpUp Memory for Obsidian

Ask your vault questions and get answers that link back to the notes they came from.

This plugin runs **[AmpUp Memory](https://github.com/A79-ai/ampup-memory)**, an open-source memory server, on your own
machine. AmpUp Memory reads your notes and turns them into dated facts. When you ask a question, the plugin searches
those facts and has a model write the answer, citing each note it used.

It is built for vaults full of things you saved and meant to come back to: reels, posts, articles, clips. Ask
"plan my 12 days in Japan from my saved reels" and the plan is made of the places you saved, not a generic list.

> ⭐ If this is useful, [star AmpUp Memory on GitHub](https://github.com/A79-ai/ampup-memory). That's the engine doing
> the remembering.

## What you can do

- **Ask memory**: a quick question, answered from your notes, with `[[links]]` to the notes it used.
- **Plan from memory (deep)**: itineraries, comparisons and summaries. The question is split into several searches
  so the answer draws on many notes.
- **Memory chat**: a chat view with history and follow-ups. Each chat is also saved as a note.
- **Only this folder**: keep a question to one folder, such as `Japan Trip/`.
- **👍 / 👎**: rate an answer. AmpUp Memory learns from your ratings and gives the model short advice on later
  questions like it.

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

The same model extracts facts from your notes and writes the answers. You can set a cheaper model for extraction.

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
node scripts/harness/run.js path/to/vault "What did I save about Osaka?"
```

Releases: bump `version` in `manifest.json` and `versions.json`, then push a tag with the same version (`0.1.1`).
The release workflow attaches `main.js`, `manifest.json` and `styles.css`.

## License

Apache 2.0, like [AmpUp Memory](https://github.com/A79-ai/ampup-memory).
