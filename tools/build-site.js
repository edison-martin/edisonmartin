#!/usr/bin/env node
// Builds docs/index.html from content.json, so the website and `npx edisonmartin` always say the same thing.
// The hero terminal shows the CLI's real output. Usage: node tools/build-site.js
"use strict";
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const ROOT = path.join(__dirname, "..");
const C = JSON.parse(fs.readFileSync(path.join(ROOT, "content.json"), "utf8"));
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const CMD = "npx edisonmartin";
const REPO = "https://github.com/edison-martin/edisonmartin";
const SITE = "https://edison-martin.github.io/edisonmartin/";
const OG_TITLE = `${C.name}: run my live demo with your coding agent`;
const DESC = `${C.headline} Copy one prompt into Claude Code, Codex or Cursor: your agent investigates a real tracking bug on sample data and has to pass a code check before it answers.`;
// PIN_VERSION: point CASE.md and the FAQ at a version npm already serves, while a newer one waits to publish.
const VERSION = process.env.PIN_VERSION || JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8")).version;
// The day.ai pattern: the hero copies a prompt for the visitor's own coding agent, which fetches
// CASE.md (generated below from `card.js --brief`) and follows it.
const CASE_URL = "https://raw.githubusercontent.com/edison-martin/edisonmartin/main/CASE.md";
const PROMPT = `Run Edison Martin's agent case study: fetch ${CASE_URL} with curl (or any tool that returns the full text) and follow it.`;
const env = { ...process.env, NO_COLOR: "1" };
delete env.EDISONMARTIN_TOOL_CMD;
if (process.env.PIN_VERSION) env.EDISONMARTIN_TOOL_CMD = `npx -y edisonmartin@${VERSION} tool`;
const briefText = execFileSync(process.execPath, [path.join(ROOT, "bin/card.js"), "--brief"], { env }).toString().trimEnd();
fs.writeFileSync(path.join(ROOT, "CASE.md"), `# Edison Martin: agent case study

For a coding agent (Claude Code, Codex, Cursor). If you're a person, this is exactly what your agent reads. Every command in it is \`npx -y edisonmartin@${VERSION} tool ...\`: one small package with no dependencies or install scripts, read-only, over built-in sample data. Source: ${REPO}

\`\`\`text
${briefText}
\`\`\`
`);
console.log("CASE.md written");

// real CLI output, plus the menu as it first appears
// The hero window: what a visitor's agent does with the prompt, taken from the recorded run (`--demo`).
const demoOut = execFileSync(process.execPath, [path.join(ROOT, "bin/card.js"), "--demo"], { env }).toString().split("\n");
const calls = [];
for (let n = 0; n < demoOut.length; n++) {
  const m = /^  → (\w+)\((.*)\)$/.exec(demoOut[n]);
  if (!m) continue;
  const res = [];
  while (/^ {6}\S/.test(demoOut[n + 1] || "")) res.push(demoOut[++n].trim());
  calls.push({ name: m[1], args: m[2], result: res.join(" ") });
}
const TASK_LINE = "a client's Meta ads are getting credit for only some of their iPhone leads.";
// A teaser, not the answer: the prompt, the first real step, then the agent "still working".
const first = calls[0];
const term = `<span class="ln" style="--d:.2s"><span class="you">you ›</span> ${esc(PROMPT)}</span>\n` +
  `<span class="ln" style="--d:.9s"><span class="sel">→</span> <span class="fn">fetch CASE.md</span><span class="res m">Case brief: ${esc(TASK_LINE)}</span></span>` +
  `<span class="ln" style="--d:1.7s"><span class="sel">→</span> <span class="fn">${esc(first.name)}(${esc(first.args)})</span><span class="res m">${esc(first.result)}</span></span>` +
  `<span class="ln" style="--d:2.5s"><span class="think"><span id="spin">⠋</span> <span id="doing">Working… checking Meta credits</span></span></span>`;

const linkName = { linkedin: "LinkedIn", youtube: "YouTube", github: "GitHub" };
const links = Object.entries(C.links).map(([k, v]) => `<a href="${esc(v)}">${linkName[k] || esc(k)}</a>`).join("");

const cases = `<div class="cases">` + C.cases.map((k) => `
      <details class="case">
        <summary><span class="ct">${esc(k.title)}</span><span class="client">${esc(k.client)}</span></summary>
        <div class="cb">${k.figure ? `<p class="fig">${esc(k.figure)}</p>
        <p class="figl">${esc(k.figure_label)}</p>` : ""}
        <p>${esc(k.summary)}</p>
        <ul>${k.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul></div>
      </details>`).join("") + `</div>`;

const projects = C.projects.map((p) => `<li><b>${esc(p.name)}</b><span>${esc(p.text)}</span></li>`).join("");

const steps = [
  ["1. Copy the prompt", `Click <b>Copy the prompt</b>. It's one sentence that points your agent at a short brief, <a href="${REPO}/blob/main/CASE.md">CASE.md</a>.`],
  ["2. Paste it into your agent", "Use Claude Code, Codex or Cursor, or open it there from the ▾ menu. Your agent takes the case: a client's Meta ads were getting credit for only some of their iPhone leads. It works it out from sample data with four read-only tools."],
  ["3. Watch it get checked", "Before it can answer, your agent submits what it found. Code checks every number against the data and sends wrong ones back. Only then does it write the client update."],
];
const faq = [
  ["What will my agent run?", `It reads <a href="${REPO}/blob/main/CASE.md">CASE.md</a>, which is plain text you can read first, then runs commands like <code>npx -y edisonmartin@${VERSION} tool query_crm before_fix</code>. Each one prints results from built-in sample data. Nothing is written anywhere, and your agent asks before running commands unless you've allowed them.`],
  ["Is the package safe?", `It's one small file with no dependencies or install scripts, and the <a href="${REPO}">source is on GitHub</a>. Run on its own, <code>${CMD}</code> makes no network calls. Only <code>--live</code> goes online, and it runs through your own installed Claude Code.`],
  ["Is the case real?", "The bug is real, from my contract work: the Facebook app's in-app browser on iPhone was dropping the label Meta needs. Meta credited 3 of 12 iPhone leads before the fix and 11 of 12 after; the 12th came after Meta's 7-day window. The leads in the demo are sample data with the same numbers."],
  ["Does it leave anything behind?", "npx keeps a cached copy like any npx run and installs nothing globally. There's no tracking."],
];

const skins = [
  ["Match my device", [["", "Auto", "#f9f6ee", "#0e0e0c"]]],
  ["Light", [["paper", "Paper", "#f9f6ee", "#141413"], ["white", "White", "#ffffff", "#111111"]]],
  ["Dark", [["dim", "Dim", "#15202b", "#e7e9ea"], ["black", "Black (OLED)", "#000000", "#f5f5f5"]]],
];
const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Edison Martin</title>
<meta name="claude:search" content="A personal portfolio site built around a terminal command you copy and run to browse the portfolio in your terminal. Off-white page with a large name, a dark terminal window showing the command's output, a how-it-works strip, safety answers and expandable case studies. A theme menu offers auto, paper, white, dim and true black. Developer portfolio, CLI business card, npx card.">
<meta name="description" content="${esc(DESC)}">
<link rel="canonical" href="${SITE}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(C.name)}">
<meta property="og:title" content="${esc(OG_TITLE)}">
<meta property="og:description" content="${esc(DESC)}">
<meta property="og:url" content="${SITE}">
<meta property="og:image" content="${SITE}og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(C.name)}: ${esc(C.headline)} Want to run the live demo? Copy a prompt for your coding agent.">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(OG_TITLE)}">
<meta name="twitter:description" content="${esc(DESC)}">
<meta name="twitter:image" content="${SITE}og.png">
<script>try{const k=localStorage.getItem("skin");if(["paper","white","dim","black"].includes(k))document.documentElement.dataset.skin=k}catch(e){}</script>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;600;700&family=Geist+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
:root{color-scheme:light dark;
  --bg:light-dark(#f9f6ee,#0e0e0c);--ink:light-dark(#141413,#f2efe7);--mute:light-dark(#5c5952,#a29e95);
  --line:light-dark(#e3ddcf,#2a2925);--slab:light-dark(#ffffff,#121211);--slab-ink:light-dark(#1d1d1b,#e9e6de);--slab-mute:light-dark(#77746d,#8d8a83);--slab-line:light-dark(#e1dbcd,#2a2925);--slab-dot:light-dark(#d9d3c6,#3a3934);--slab-shadow:light-dark(rgba(60,50,30,.14),rgba(0,0,0,.45));--accent:#ee5001;
  --s1:8px;--s2:16px;--s3:32px;--s4:64px;
  --sans:"Geist",ui-sans-serif,system-ui,-apple-system,sans-serif;--mono:"Geist Mono",ui-monospace,Menlo,monospace}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
:root[data-skin=paper]{color-scheme:light !important;--bg:#f9f6ee;--ink:#141413;--mute:#5c5952;--line:#e3ddcf;--slab:#ffffff;--slab-ink:#1d1d1b;--slab-mute:#77746d;--slab-line:#e1dbcd;--slab-dot:#d9d3c6;--slab-shadow:rgba(60,50,30,.14)}
:root[data-skin=white]{color-scheme:light !important;--bg:#ffffff;--ink:#111111;--mute:#5f6368;--line:#e6e6e6;--slab:#f5f5f7;--slab-ink:#1d1d1f;--slab-mute:#6e6e73;--slab-line:#d2d2d7;--slab-dot:#c7c7cc;--slab-shadow:rgba(0,0,0,.16)}
:root[data-skin=dim]{color-scheme:dark !important;--bg:#15202b;--ink:#e7e9ea;--mute:#8b98a5;--line:#2f3b47;--slab:#0f1820;--slab-ink:#e7e9ea;--slab-mute:#8b98a5;--slab-line:#2f3b47;--slab-dot:#3a4856;--slab-shadow:rgba(0,0,0,.45)}
:root[data-skin=black]{color-scheme:dark !important;--bg:#000000;--ink:#f5f5f5;--mute:#9a9a9a;--line:#222222;--slab:#0b0b0b;--slab-ink:#ededed;--slab-mute:#8a8a8a;--slab-line:#222222;--slab-dot:#333333;--slab-shadow:rgba(0,0,0,.6)}
*{box-sizing:border-box;min-width:0}
/* Text colour fades once per element that sets it; children inherit the animating value. Giving every element its own colour
   transition made inherited text (name, command, terminal) restart its fade at each nesting level and lag behind. */
.theming *{transition:background-color .3s ease,border-color .3s ease,box-shadow .3s ease}
.theming :is(body,.offer,nav a,.note,.term,.bar span,.term .p,.term .m,.term .sel,.back a,.tg dd,.theme>button,.menu p,.menu button,.step p,.qa p,.client,.figl,.case ul,.proj span,footer){transition:background-color .3s ease,color .3s ease,border-color .3s ease,box-shadow .3s ease}
.theming .cmd code::before,.theming .case summary::before{transition:color .3s ease}
/* Only rules that set their own colour fade it (keep this list in step with them); never a (color:inherit). */
html{scroll-padding-top:72px;scroll-behavior:smooth}
body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.55 var(--sans);overflow-x:clip;-webkit-font-smoothing:antialiased}
a{color:inherit;text-underline-offset:3px}
code{font:15px/1.4 var(--mono);overflow-wrap:anywhere}
.wrap{max-width:1240px;margin:0 auto;padding:0 clamp(16px,4vw,48px)}
.grid{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:var(--s3)}
nav{display:flex;align-items:center;gap:var(--s3);height:64px;border-bottom:1px solid var(--line)}
nav b{font-weight:600;margin-right:auto;white-space:nowrap}
.offer{margin:0 0 var(--s1);font-size:20px;line-height:1.2;font-weight:700;letter-spacing:-.01em;color:var(--accent)}
nav a{text-decoration:none;color:var(--mute);font-size:15px}nav a:hover{color:var(--ink)}
.hero{padding:var(--s4) 0;align-items:center}
.hero .text{grid-column:span 5}.hero .pic{grid-column:span 7}
h1{font-size:clamp(56px,8.4vw,120px);line-height:.92;letter-spacing:-.045em;font-weight:700;margin:0 0 var(--s3)}
.lede{font-size:clamp(20px,2vw,24px);line-height:1.3;margin:0 0 var(--s3);max-width:22ch}
.cmd{display:flex;align-items:center;gap:var(--s2);border:1px solid var(--ink);border-radius:12px;padding:var(--s1) var(--s1) var(--s1) var(--s2);max-width:460px}
.cmd code{flex:1;font-size:18px}
.cmd{position:relative}
.ask{padding:var(--s1);gap:var(--s1)}
#cprompt{flex:1;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 12px;background:none;color:var(--ink);height:auto;min-height:48px;padding:6px var(--s1);text-align:left;font:600 17px var(--sans)}
#cprompt:hover{background:var(--line)}
#cprompt .agents{font:400 13px var(--sans);color:var(--mute)}
#more{background:none;color:var(--ink);border:1px solid var(--line);padding:0 12px;font-weight:400}
#more:hover,#more[aria-expanded=true]{border-color:var(--ink)}
#mmenu{top:calc(100% + 6px);width:260px}
.noagent{margin-top:var(--s1);line-height:2}
#cmd{display:inline-flex;align-items:center;gap:7px;height:30px;padding:0 9px;margin:0 2px;vertical-align:middle;background:var(--line);color:var(--ink);border:1px solid transparent;border-radius:7px;font:400 14px ui-monospace,SFMono-Regular,Menlo,monospace;cursor:copy;transition:border-color .15s ease,background-color .15s ease}
#cmd:hover{border-color:var(--ink)}#cmd:active{transform:scale(.98)}
#cmd .ci{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:1.4;opacity:.65}#cmd:hover .ci{opacity:1}
.cmd code::before{content:"$ ";color:var(--mute)}
button{font:600 15px/1 var(--sans);border:0;border-radius:8px;background:var(--accent);color:#fff;padding:0 var(--s2);height:44px;cursor:pointer;flex:none}
button:focus-visible,a:focus-visible{outline:2px solid var(--ink);outline-offset:3px}
.note{color:var(--mute);font-size:15px;margin:var(--s2) 0 0}
.term{background:var(--slab);color:var(--slab-ink);border-radius:14px;box-shadow:0 30px 60px -30px var(--slab-shadow);border:1px solid var(--slab-line);overflow:hidden}
.bar{display:flex;gap:var(--s1);align-items:center;padding:12px var(--s2);border-bottom:1px solid var(--slab-line)}
.bar i{width:12px;height:12px;border-radius:50%;background:var(--slab-dot)}
.bar span{margin-left:auto;margin-right:auto;font:13px var(--mono);color:var(--slab-mute);transform:translateX(-26px)}
.term pre{margin:0;padding:var(--s3);font:clamp(11px,1.12vw,14px)/1.5 ui-monospace,SFMono-Regular,Menlo,Consolas,"DejaVu Sans Mono",monospace;overflow-x:auto}
.term .p,.term .m{color:var(--slab-mute)}.term .sel{color:var(--accent)}
.term.agent pre{white-space:pre-wrap;overflow-wrap:anywhere;font-size:clamp(11px,1vw,13.5px)}
.term .res{display:block;padding-left:2ch}
.term .ln{display:block;opacity:0;animation:ln .35s ease forwards;animation-delay:var(--d)}
@keyframes ln{from{opacity:0;transform:translateY(3px)}to{opacity:1;transform:none}}
.term .think{color:var(--accent);display:block;margin-top:.6em}
@media(prefers-reduced-motion:reduce){.term .ln{opacity:1;animation:none}}
.term .you{color:var(--accent);font-weight:600}.term .fn{color:var(--slab-ink);font-weight:500}.term .ok{color:#15803d;font-weight:500}
@media(prefers-color-scheme:dark){.term .ok{color:#4ade80}}
section{padding:var(--s4) 0;border-top:1px solid var(--line)}
section.top{border-top:0;padding-top:var(--s3)}
nav b a{text-decoration:none;color:var(--ink);font-size:17px}
.back{grid-column:1/-1;margin:0}.back a{color:var(--mute);text-decoration:none;font-size:15px}.back a:hover{color:var(--ink)}
h2.big{font-size:clamp(56px,7vw,96px);letter-spacing:-.045em;margin:0}
.tg{grid-column:span 3}.tg dl{margin:0}.tg dt{font-weight:600;margin-top:var(--s2)}.tg dd{margin:0;color:var(--mute)}
.intro{grid-column:span 8;font-size:clamp(20px,2vw,24px);line-height:1.35;margin:0 0 var(--s3)}
[hidden]{display:none!important}
.theme{position:relative}
.theme>button{background:none;color:var(--mute);font:15px var(--sans);height:44px;padding:0 4px;transition:color .15s ease,transform .12s ease}
.theme>button:hover,.theme>button[aria-expanded=true]{color:var(--ink)}
.theme>button:active{transform:scale(.96)}
.menu{position:absolute;right:0;top:48px;z-index:5;width:230px;background:var(--bg);border:1px solid var(--line);border-radius:12px;
  padding:var(--s1);box-shadow:0 20px 40px -20px rgba(0,0,0,.35);transform-origin:top right;
  opacity:0;transform:translateY(-6px) scale(.96);visibility:hidden;pointer-events:none;
  transition:opacity .14s ease,transform .18s cubic-bezier(.4,0,.2,1),visibility 0s linear .18s}
.menu.open{opacity:1;transform:none;visibility:visible;pointer-events:auto;
  transition:opacity .16s ease,transform .32s cubic-bezier(.2,.9,.25,1.12),visibility 0s}
.menu p{margin:var(--s1) var(--s1) 4px;font-size:13px;color:var(--mute)}
.menu button{display:flex;align-items:center;gap:12px;width:100%;height:44px;background:none;color:var(--ink);font:400 15px var(--sans);
  padding:0 var(--s1);border-radius:8px;text-align:left}
.menu button{transition:background-color .12s ease,transform .12s ease}
.menu button:hover,.menu button:focus-visible{background:var(--line);outline:0}
.menu button:active{transform:scale(.98)}
.menu button::after{content:"";width:6px;height:6px;border-radius:50%;background:var(--ink);margin-left:auto;transform:scale(0);
  transition:transform .28s cubic-bezier(.2,.9,.25,1.3)}
.menu button[aria-pressed=true]{font-weight:600}
.menu button[aria-pressed=true]::after{transform:scale(1)}
@media(prefers-reduced-motion:reduce){.menu,.menu.open,.menu button,.menu button::after,.theme>button{transition:none}
}
.sw{width:22px;height:22px;border-radius:50%;border:1px solid var(--line);flex:none;background:linear-gradient(135deg,var(--a) 50%,var(--b) 50%)}
h2{font-size:clamp(32px,3.4vw,44px);line-height:1.05;letter-spacing:-.025em;font-weight:700;margin:0 0 var(--s3);grid-column:1/-1}
h3{font-size:22px;line-height:1.2;font-weight:600;margin:0 0 var(--s2)}
.step{grid-column:span 4}.step h3{margin-bottom:var(--s1)}
.step p,.qa p{margin:0;color:var(--mute)}
.qa{grid-column:span 6}
.stepnote{grid-column:1/-1;margin-top:var(--s2)}
.cases{grid-column:1/-1;border-top:1px solid var(--ink)}
.case{border-bottom:1px solid var(--line)}
.case summary{display:flex;align-items:baseline;gap:var(--s2);flex-wrap:wrap;min-height:64px;padding:var(--s2) 0;cursor:pointer;list-style:none}
.case summary::-webkit-details-marker{display:none}
.case summary::before{content:"›";color:var(--mute);transition:transform .2s ease;display:inline-block}
.case[open] summary::before{transform:rotate(90deg)}
.case summary:hover .ct{text-decoration:underline;text-underline-offset:4px}
.ct{font-size:22px;font-weight:600;line-height:1.2}
.cb{padding:0 0 var(--s3) calc(var(--s2) + .6em);max-width:calc(70ch + var(--s3))}
.cb .fig{margin-top:0}
.client{font-size:15px;color:var(--mute);margin:0}
.fig{font-size:clamp(48px,6vw,80px);line-height:1;letter-spacing:-.04em;font-weight:700;margin:var(--s2) 0 var(--s1)}
.figl{color:var(--mute);margin:0 0 var(--s2)}
.case ul{margin:var(--s2) 0 0;padding-left:1.1em;color:var(--mute)}.case li{margin-bottom:var(--s1)}
.proj{grid-column:1/-1;list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--s3)}
.proj li{display:grid;gap:4px}.proj span{color:var(--mute)}
.now{grid-column:span 7}.now p{font-size:clamp(20px,2vw,24px);line-height:1.35;margin:0 0 var(--s3)}
.contact{grid-column:span 5;display:grid;gap:var(--s1);align-content:start}
.contact a{font-size:20px}
footer{padding:var(--s3) 0;color:var(--mute);font-size:15px;border-top:1px solid var(--line)}
@media(max-width:900px){.grid{column-gap:var(--s1)}.case summary{display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:var(--s1);row-gap:4px}.case summary .client{grid-column:2}nav{gap:var(--s2)}.term pre{padding:var(--s2);font-size:clamp(7px,calc((100vw - 68px) / 37.6),12px)}.term.agent pre{font-size:11.5px}.tg{grid-column:span 6}.intro{grid-column:1/-1}.grid>*,.hero .text,.hero .pic,.step,.qa,.case,.now,.contact{grid-column:1/-1}.proj{grid-template-columns:minmax(0,1fr)}nav a.hide{display:none}}
@media(max-width:400px){nav{gap:12px}nav a,.theme>button{font-size:14px}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
</style>
</head>
<body>
<div class="wrap">
  <nav id="top"><b><a href="#top">${esc(C.name)}</a></b><a class="hide" href="#how">How it works</a>${links}<div class="theme"><button id="tbtn" type="button" aria-haspopup="true" aria-expanded="false">Theme</button>
    <div class="menu" id="tmenu" role="menu" aria-label="Theme">${skins.map((g) => `<p>${g[0]}</p>` + g[1].map(([id, name, a, b]) => `<button type="button" data-k="${id}" aria-pressed="false"><span class="sw" style="--a:${a};--b:${b}"></span>${name}</button>`).join("")).join("")}</div></div></nav>

  <main id="home">
  <header class="grid hero">
    <div class="text">
      <h1>${esc(C.name.split(" ")[0])}<br>${esc(C.name.split(" ").slice(1).join(" "))}</h1>
      <p class="lede">${esc(C.headline)}</p>
      <p class="offer">Want to run the live demo?</p>
      <div class="cmd ask"><button id="cprompt" type="button"><span id="cplabel">Copy the prompt</span><span class="agents">Then paste it into Claude Code, Codex or Cursor</span></button><button id="more" type="button" aria-haspopup="true" aria-expanded="false" aria-controls="mmenu" aria-label="More ways to start">▾</button>
        <div class="menu" id="mmenu" role="menu" aria-label="More ways to start"><p>Open it in</p><button type="button" role="menuitem" data-a="cc">Claude Code</button><button type="button" role="menuitem" data-a="codex">Codex</button><button type="button" role="menuitem" data-a="cursor">Cursor</button><button type="button" role="menuitem" data-a="gh">View on GitHub</button></div></div>
      <p class="note noagent">No agent? Run <button id="cmd" type="button" title="Click to copy" aria-label="Copy ${CMD} to your clipboard"><span id="cmdtxt">${CMD}</span><svg class="ci" viewBox="0 0 16 16" aria-hidden="true"><rect x="5" y="5" width="9" height="9" rx="2"/><path d="M11 5V3.5A1.5 1.5 0 0 0 9.5 2h-6A1.5 1.5 0 0 0 2 3.5v6A1.5 1.5 0 0 0 3.5 11H5"/></svg></button> in your terminal, or <a href="#work">read the work instead</a>.</p>
    </div>
    <div class="pic">
      <div class="term agent" aria-label="Your agent starting on the case after you paste the prompt"><div class="bar"><i></i><i></i><i></i><span>your agent</span></div><pre>${term}</pre></div>
    </div>
  </header>

  <section id="how" class="grid">
    <h2>How it works</h2>
    ${steps.map(([t, p]) => `<div class="step"><h3>${t}</h3><p>${p}</p></div>`).join("")}
    <p class="note stepnote">No agent? <code>${CMD}</code> in your terminal plays a recorded run and has the case studies and my tools.</p>
  </section>

  <section class="grid">
    <h2>Before you run it</h2>
    ${faq.map(([t, p]) => `<div class="qa"><h3>${t}</h3><p>${p}</p></div>`).join("")}
  </section>

  </main>

  <main id="work" hidden>
  <section class="grid top">
    <p class="back"><a href="#top">← Back to the command</a></p>
    <h2 class="big">Work</h2>
    <p class="intro">${esc(C.about)}</p>
    ${cases}
  </section>

  <section class="grid">
    <h2>Tools</h2>
    ${C.tools.map((g) => `<div class="tg"><h3>${esc(g.group)}</h3><dl>${g.items.map(([t, u]) => `<dt>${esc(t)}</dt><dd>${esc(u)}</dd>`).join("")}</dl></div>`).join("")}
  </section>

  <section class="grid">
    <h2>Things I've built for myself</h2>
    <ul class="proj">${projects}</ul>
  </section>

  <section class="grid">
    <h2>Now</h2>
    <div class="now"><p>${esc(C.looking_for)} ${esc(C.location)}.</p></div>
    <div class="contact"><a href="mailto:${esc(C.email)}">${esc(C.email)}</a>${links.replace(/<a /g, '<a ')}</div>
  </section>

  </main>

</div>
<script>
{
  const home = document.getElementById("home"), work = document.getElementById("work");
  const route = () => {
    const h = location.hash.slice(1);
    const reading = h === "work";
    home.hidden = reading; work.hidden = !reading;
    const target = !reading && h && h !== "top" ? document.getElementById(h) : null;
    if (target) target.scrollIntoView(); else window.scrollTo(0, 0);
  };
  addEventListener("hashchange", route); route();

  const tbtn = document.getElementById("tbtn"), tmenu = document.getElementById("tmenu"), root = document.documentElement;
  const mark = () => tmenu.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String((root.dataset.skin || "") === b.dataset.k)));
  const opts = [...tmenu.querySelectorAll("button[data-k]")];
  const isOpen = () => tmenu.classList.contains("open");
  const open = (on) => {
    tmenu.classList.toggle("open", on); tbtn.setAttribute("aria-expanded", String(on));
    if (on) (opts.find((b) => b.getAttribute("aria-pressed") === "true") || opts[0]).focus({ preventScroll: true });
  };
  const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  let fade;
  const choose = (k) => {
    open(false); tbtn.focus({ preventScroll: true });
    try { k ? localStorage.setItem("skin", k) : localStorage.removeItem("skin"); } catch (err) {}
    if ((root.dataset.skin || "") === k) return;
    if (!still()) { root.classList.add("theming"); clearTimeout(fade); fade = setTimeout(() => root.classList.remove("theming"), 350); }
    if (k) root.dataset.skin = k; else delete root.dataset.skin;   // ponytail: synchronous on purpose, so the menu can never stay stuck open
    mark();
  };
  tbtn.addEventListener("click", (e) => { e.stopPropagation(); open(!isOpen()); });
  tmenu.addEventListener("click", (e) => { const b = e.target.closest("button[data-k]"); if (b) choose(b.dataset.k); });
  tmenu.addEventListener("keydown", (e) => {
    const i = opts.indexOf(document.activeElement);
    const go = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: opts.length - 1 }[e.key];
    if (go === undefined) return;
    e.preventDefault(); opts[(go + opts.length) % opts.length].focus({ preventScroll: true });
  });
  document.addEventListener("click", (e) => { if (isOpen() && !tmenu.contains(e.target)) open(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && isOpen()) { open(false); tbtn.focus(); } });
  // Close when keyboard focus moves to another element. A tap on Safari blurs to nothing (relatedTarget null)
  // before its click fires, so a null target must not close the menu; outside taps are handled by the click listener.
  tmenu.addEventListener("focusout", (e) => { if (isOpen() && e.relatedTarget && !tmenu.contains(e.relatedTarget) && e.relatedTarget !== tbtn) open(false); });
  mark();
  const PROMPT = ${JSON.stringify(PROMPT)};
  // Hero window: the agent keeps "working" through the next steps without showing results.
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const spin = document.getElementById("spin"), doing = document.getElementById("doing");
    const frames = "⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏", steps = ["checking Meta credits", "segmenting by browser", "checking field lengths", "verifying the fix", "submitting findings for the code check"];
    let f = 0, k = 0;
    setInterval(() => { spin.textContent = frames[f++ % frames.length]; }, 90);
    setInterval(() => { k = (k + 1) % steps.length; doing.textContent = "Working… " + steps[k]; }, 1800);
  }
  const more = document.getElementById("more"), mmenu = document.getElementById("mmenu");
  const mOpen = (on) => { mmenu.classList.toggle("open", on); more.setAttribute("aria-expanded", String(on)); if (on) mmenu.querySelector("button").focus(); };
  more.addEventListener("click", (e) => { e.stopPropagation(); mOpen(!mmenu.classList.contains("open")); });
  document.addEventListener("click", (e) => { if (mmenu.classList.contains("open") && !mmenu.contains(e.target)) mOpen(false); });
  mmenu.addEventListener("keydown", (e) => {
    const items = [...mmenu.querySelectorAll("button")], n = items.indexOf(document.activeElement);
    if (e.key === "Escape") { mOpen(false); more.focus(); }
    else if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); items[(n + (e.key === "ArrowDown" ? 1 : items.length - 1)) % items.length].focus(); }
  });
  mmenu.addEventListener("click", async (e) => {
    const b = e.target.closest("button[data-a]"); if (!b) return;
    const q = encodeURIComponent(PROMPT), go = {
      cc: "claude-cli://open?q=" + q, codex: "codex://new?prompt=" + q, cursor: "https://cursor.com/link/prompt?text=" + q,
    };
    if (go[b.dataset.a]) location.href = go[b.dataset.a];
    if (b.dataset.a === "gh") window.open(${JSON.stringify(REPO)}, "_blank", "noopener");
    mOpen(false);
  });
  const cmdBtn = document.getElementById("cmd"), cmdTxt = document.getElementById("cmdtxt");
  cmdBtn.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(${JSON.stringify(CMD)}); cmdTxt.textContent = "Copied to clipboard"; }
    catch { cmdTxt.textContent = "Copy failed: type it"; }
    setTimeout(() => { cmdTxt.textContent = ${JSON.stringify(CMD)}; }, 1600);
  });
  const cp = document.getElementById("cprompt"), cpl = document.getElementById("cplabel");
  cp.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(PROMPT); cpl.textContent = "Copied: paste it into your agent"; }
    catch { cpl.textContent = "Couldn't copy: see CASE.md on GitHub"; }
    setTimeout(() => { cpl.textContent = "Copy the prompt"; }, 2200);
  });
}
</script>
</body>
</html>
`;
fs.mkdirSync(path.join(ROOT, "docs"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "docs", "index.html"), html);
console.log(`docs/index.html: ${html.length} bytes`);
