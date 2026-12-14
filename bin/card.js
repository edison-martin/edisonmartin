#!/usr/bin/env node
// npx edisonmartin: a portfolio for the terminal.
// One file plus content.json. No dependencies, no install scripts, no network calls.
"use strict";

const { spawn } = require("node:child_process");
const readline = require("node:readline");
const ME = require("../content.json");

const color = process.stdout.isTTY && !process.env.NO_COLOR;
const c = (code) => (s) => (color ? `\x1b[${code}m${s}\x1b[0m` : s);
const bold = c("1"), dim = c("2"), cyan = c("36"), green = c("32"), orange = c("38;5;202");
const visible = (s) => s.replace(/\x1b\[[\d;]+m/g, "").length;

function wrap(text, width) {
  const out = [];
  let line = "";
  for (const w of text.split(" ")) {
    if (line && (line + " " + w).length > width) { out.push(line); line = w; }
    else line = line ? line + " " + w : w;
  }
  if (line) out.push(line);
  return out;
}

function box(rows) {
  const inner = Math.max(...rows.map(visible)) + 2;
  const line = (r) => `│ ${r}${" ".repeat(inner - 2 - visible(r))} │`;
  return ["╭" + "─".repeat(inner) + "╮", ...rows.map(line), "╰" + "─".repeat(inner) + "╯"].join("\n");
}

function card() {
  return box([
    "",
    bold(ME.name),
    ME.headline,
    dim(ME.location),
    "",
    ...wrap(ME.looking_for, 60),
    "",
    ...Object.entries(ME.links).map(([k, v]) => `${dim(k.padEnd(9))}${cyan(v)}`),
    `${dim("email".padEnd(9))}${cyan(ME.email)}`,
    "",
  ]);
}

function caseText(k) {
  return [
    "",
    bold(k.title) + dim("  ·  " + k.client),
    "",
    ...(k.figure ? [`${orange(k.figure)}  ${k.figure_label}`, ""] : []),
    ...wrap(k.summary, 72),
    "",
    ...k.points.flatMap((p) => wrap(p, 70).map((l, i) => (i ? "  " : "- ") + l)),
    "",
  ].join("\n");
}

function run(cmd, args, input) {
  return new Promise((resolve) => {
    try {
      const p = spawn(cmd, args, { stdio: [input ? "pipe" : "ignore", "ignore", "ignore"] });
      p.on("error", () => resolve(false));
      p.on("close", (code) => resolve(code === 0));
      if (input) p.stdin.end(input);
    } catch { resolve(false); }
  });
}
const openUrl = (url) =>
  process.platform === "darwin" ? run("open", [url])
  : process.platform === "win32" ? run("cmd", ["/c", "start", "", url])
  : run("xdg-open", [url]);
async function copy(text) {
  if (process.platform === "darwin") return run("pbcopy", [], text);
  if (process.platform === "win32") return run("clip", [], text);
  return (await run("wl-copy", [], text)) || run("xclip", ["-selection", "clipboard"], text);
}


// Live demo: a replay of a real fix, run on built-in sample leads. Every number on screen is
// computed from the sample below; nothing leaves the machine. Real result: 3 of 12 -> 11 of 12.
function sampleLeads(fixed) {
  // 12 iPhone leads from one week. 3 came through Safari; 9 through the Facebook app's in-app browser.
  // Lead 12 arrived 9 days after its ad click, outside Meta's 7-day window.
  return Array.from({ length: 12 }, (_, n) => {
    const inApp = n >= 3;
    return {
      id: 1001 + n,
      browser: inApp ? "Facebook in-app" : "Safari",
      label: !inApp || fixed ? `fb.1.${17000 + n}` : null,     // the click label Meta matches on
      days_since_click: n === 11 ? 9 : 1,
    };
  });
}
const sentToMeta = (l) => l.label && l.days_since_click <= 7;
const pct = (a, b) => `${Math.round((100 * a) / b)}%`;

function demoSteps() {
  const before = sampleLeads(false), after = sampleLeads(true);
  const credited = before.filter(sentToMeta).length, fixedCount = after.filter(sentToMeta).length;
  const late = after.filter((l) => l.label && !sentToMeta(l));
  const eligible = after.filter((l) => l.days_since_click <= 7).length;
  const groups = [...new Set(before.map((l) => l.browser))].map((b) => {
    const g = before.filter((l) => l.browser === b);
    return { b, leads: g.length, labeled: g.filter((l) => l.label).length };
  });
  const q = (s) => "  " + cyan(s);
  const head = (n, t) => `${orange(`${n}/6`)}  ${bold(t)}`;
  return [
    [
      bold("Live demo") + dim("  ·  replay of a real fix, sample data, runs offline"),
      "",
      head(1, "The report"),
      "  A client's Meta ads were getting credit for only some of their iPhone leads.",
      "  Wasted budget if it stays: Meta optimizes on the leads it can see.",
    ],
    [
      head(2, "Reproduce it in the data"),
      `  ${before.length} iPhone leads in the CRM. Meta credited ${credited} of ${before.length} (${pct(credited, before.length)}).`,
    ],
    [
      head(3, "Segment"),
      q("SELECT browser, count(*) AS leads, count(click_label) AS labeled"),
      q("FROM leads WHERE device = 'iPhone' GROUP BY browser;"),
      "",
      `  ${dim("browser".padEnd(18) + "leads".padEnd(8) + "labeled")}`,
      ...groups.map((g) => `  ${g.b.padEnd(18)}${String(g.leads).padEnd(8)}${g.labeled ? g.labeled : orange(g.labeled)}`),
      `  ${dim("Every miss came through the Facebook app's in-app browser,")}`,
      `  ${dim("and none of those leads has a click label.")}`,
    ],
    [
      head(4, "Root cause"),
      "  The click label was lost inside the Facebook app's in-app browser on iPhone,",
      "  so the CRM had nothing to send Meta for those leads.",
      `  ${dim("Same investigation, separate bug: Salesforce cut browser data at 255")}`,
      `  ${dim("characters, and the in-app browser string is 271. Widened the field to 1,000.")}`,
    ],
    [
      head(5, "Fix and verify"),
      "  Kept the label through the in-app browser (shipped in Google Tag Manager).",
      `  Re-ran: every eligible lead credited, ${green(`${fixedCount} of ${eligible}`)} (${pct(fixedCount, eligible)}), up from ${credited}.`,
      `  The 12th came ${late[0].days_since_click} days after its click. Meta only accepts 7, so it was never`,
      `  sendable: ${fixedCount} of ${after.length} overall, and holding it back is the correct behavior.`,
    ],
    [
      head(6, "Tell the client"),
      "  In plain English: iPhone leads from the Facebook app were losing their",
      `  tracking label. Fixed and checked: every lead Meta can accept is now credited`,
      `  (${fixedCount} of ${eligible}). The 12th came after Meta's 7-day limit, so it can't count.`,
      `  ${dim("Why it mattered: about 57% of the site's Meta and OpenAI leads are iPhone.")}`,
      "",
      dim("Real result from my GoldenComm work: 3 of 12 iPhone leads credited, then 11"),
      dim("of 12, the 12th outside Meta's 7-day window. The leads above are sample data."),
    ],
  ];
}
const demoLines = () => demoSteps().flatMap((s) => [...s, ""]);

function toolsText() {
  return ["", ...ME.tools.flatMap((g) => [bold(g.group), ...g.items.map(([t, u]) => `  ${t.padEnd(30)}${dim(u)}`), ""])].join("\n");
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function menu() {
  const main = [
    { label: "Run the live demo", act: () => (view = "demo", step = 1, demo[0].label = "Next step", shown = demoShown(), "") },
    { label: "Read case studies", act: () => (view = "cases", i = 0, shown = "", "") },
    { label: "My tools", act: () => (shown = toolsText(), "") },
    ...Object.entries(ME.links).map(([k, v]) => ({
      label: `Open ${k}`, act: async () => ((await openUrl(v)) ? `Opened ${v}` : `Open it yourself: ${v}`),
    })),
    { label: "Copy my email", act: async () => ((await copy(ME.email)) ? `Copied ${ME.email}` : `Email: ${ME.email}`) },
    { label: "Quit", act: null },
  ];
  const cases = [
    ...ME.cases.map((k) => ({ label: `${k.title}  ${dim(k.client)}`, act: () => (shown = caseText(k), "") })),
    { label: "Back", act: () => (view = "main", i = 0, shown = "", "") },
  ];
  const steps = demoSteps();
  const demoShown = () => steps.slice(0, step).map((x) => x.join("\n")).join("\n\n") + "\n";
  const demo = [{ label: "Next step", act: () => {
    if (step < steps.length) { step++; shown = demoShown(); if (step === steps.length) demo[0].label = "Back to menu"; }
    else { view = "main"; i = 0; shown = ""; demo[0].label = "Next step"; }
    return "";
  } }];
  let view = "main", i = 0, note = "", shown = "", drawn = 0, step = 0;
  readline.emitKeypressEvents(process.stdin);
  process.stdin.setRawMode(true);

  const draw = () => {
    const items = view === "main" ? main : view === "demo" ? demo : cases;
    const lines = [
      ...(shown ? shown.split("\n") : []),
      dim(view === "demo" ? "enter for the next step, esc to go back, q to quit" : "↑/↓ to move, enter to pick, q to quit"),
      ...items.map((it, n) => (n === i ? orange("› " + it.label) : "  " + it.label)),
      note ? green(note) : "",
    ];
    if (drawn) process.stdout.write(`\x1b[${drawn}A\x1b[0J`);
    process.stdout.write(lines.join("\n") + "\n");
    drawn = lines.length;
  };
  const done = () => { process.stdin.setRawMode(false); process.stdin.pause(); };

  draw();
  process.stdin.on("keypress", async (_, key = {}) => {
    const items = view === "main" ? main : view === "demo" ? demo : cases;
    if (key.name === "q" || (key.ctrl && key.name === "c")) return done();
    if (key.name === "escape" || key.name === "backspace") {
      if (view === "main") return done();
      view = "main"; i = 0; shown = "";
    } else if (key.name === "up" || key.name === "k") i = (i + items.length - 1) % items.length;
    else if (key.name === "down" || key.name === "j") i = (i + 1) % items.length;
    else if (key.name === "return" || key.name === "enter") {
      if (!items[i].act) return done();
      note = (await items[i].act()) || "";
    } else return;
    draw();
  });
}

const args = process.argv.slice(2);
if (args.includes("--help") || args.includes("-h")) {
  console.log("Usage: npx edisonmartin [--demo] [--cases] [--json] [--no-menu]\n" +
    "  --demo     print the live demo (a replay of a real fix, sample data) and exit\n" +
    "  --cases    print every case study and exit\n" +
    "  --json     everything as JSON\n  --no-menu  print the card and exit");
} else if (args.includes("--json")) {
  console.log(JSON.stringify(ME, null, 2));
} else if (args.includes("--demo")) {
  console.log(demoLines().join("\n"));
} else if (args.includes("--cases")) {
  console.log(card() + "\n" + ME.cases.map(caseText).join(dim("─".repeat(40))));
} else {
  console.log(card());
  if (process.stdin.isTTY && process.stdout.isTTY && !args.includes("--no-menu")) menu();
}
