# edisonmartin

Edison Martin's portfolio, in your terminal.

```sh
npx edisonmartin
```

- The live demo is a Claude agent investigating a real tracking bug (iPhone leads missing from Meta) with four tools over built-in sample data. By default it replays a recorded real run, offline.
- `--live` runs the agent now on your own Claude plan: `npx edisonmartin --live` launches your installed Claude Code (`claude -p`, no built-in tools, nothing saved), and this same file serves the four tools to it as a small MCP server. No API key. When Claude Code is installed, the menu also offers "Run it live on your Claude".
- `--demo` prints the replay and exits, `--cases` prints every case study, `--json` prints everything as JSON, `--no-menu` prints the card and exits.
- One file plus `content.json` and `demo-run.json`. No dependencies, no install scripts, no network calls except `--live`. Read it first: `bin/card.js`.

GitHub: https://github.com/edison-martin · LinkedIn: https://www.linkedin.com/in/edison-m-b54323b6/
