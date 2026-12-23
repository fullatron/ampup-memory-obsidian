# Contributing

Bug reports and pull requests are welcome. For a larger change, open an issue first so we can agree on it.

- The plugin is one file, `main.js`, with no build step and no dependencies.
- Before you open a pull request, run `node --check main.js` and `node scripts/test.js`.
- If you change the README, say in the pull request if you couldn't update the translations in `docs/`.
- If you change how notes are read or questions are answered, say what you tested it on. The scripts we use are in
  [`evals/`](evals).
- Leave private notes and API keys out of issues, tests and commits.

Problems with the memory server itself belong in [AmpUp Memory](https://github.com/A79-ai/ampup-memory/issues).

For a release, update `.github/release-notes.md` first: the release workflow publishes that text.
