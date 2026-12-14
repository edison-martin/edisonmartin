# edisonmartin

Edison Martin's portfolio, in your terminal.

```sh
npx edisonmartin
```

- The live demo is a Claude agent investigating a real tracking bug (iPhone leads missing from Meta) with four investigation tools over built-in sample data, then a code check on its findings. By default it replays a recorded real run, offline.
- `--live` runs the agent now on your own Claude plan: `npx edisonmartin --live` launches your installed Claude Code (`claude -p`, no built-in tools, nothing saved), and this same file serves the tools to it as a small MCP server. No API key. In the menu, "Run the agent demo" runs live when Claude Code is installed and plays the recorded run otherwise.
- In your own Claude Code session (or Codex, Cursor): paste this prompt. Your agent runs the case with the tools as shell commands, and must pass a code check on its facts before it answers.

  > Run Edison Martin's agent case study: fetch https://raw.githubusercontent.com/edison-martin/edisonmartin/main/CASE.md with curl (or any tool that returns the full text) and follow it.

  [CASE.md](CASE.md) is generated from `npx edisonmartin --brief`.

- Every run ends with `submit_findings`: code checks each fact the agent reports against the data and sends wrong ones back. The wording varies by run; a wrong number can't get through.
- `--demo` prints the replay and exits, `--cases` prints every case study, `--json` prints everything as JSON, `--no-menu` prints the card and exits.
- One file plus `content.json` and `demo-run.json`. No dependencies, no install scripts, no network calls except `--live`. Read it first: `bin/card.js`.

GitHub: https://github.com/edison-martin · LinkedIn: https://www.linkedin.com/in/edison-m-b54323b6/
