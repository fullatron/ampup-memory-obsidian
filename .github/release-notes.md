First public release.

AmpUp Memory for Obsidian reads the notes you choose, remembers what they say as dated facts, and answers questions with links to the notes it used. It runs the open-source [AmpUp Memory](https://github.com/A79-ai/ampup-memory) server on your own machine.

**What you need**
- Obsidian on macOS or Linux.
- Claude Code, signed in, or an API key for Claude or an OpenAI-compatible provider. The text of your notes is sent to that provider.

**Install**
1. Install the memory server with [the command in the README](https://github.com/A79-ai/ampup-memory-obsidian#install).
2. Add this repository in BRAT, or put `main.js`, `manifest.json` and `styles.css` from this release into `<your vault>/.obsidian/plugins/ampup-memory/`.
3. Turn the plugin on, click the brain icon and press Start.

**Known limits**
- No Windows or mobile support.
- It works with AmpUp Memory v0.2.43 to v0.2.48. The command in the README installs v0.2.43.
- It isn't in Obsidian's community plugin directory yet.
- Reading a large vault for the first time takes a while and costs model calls.
