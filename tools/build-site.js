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
// The day.ai-style option: hand the demo to the visitor's own Claude Code session.
const PROMPT = "Run `npx -y edisonmartin@latest --brief` and follow the brief it prints: investigate the case with the tools it lists, show me each result as you go, and finish with the verified findings and the client update.";
const REPO = "https://github.com/edison-martin/edisonmartin";

// real CLI output, plus the menu as it first appears
const cardText = execFileSync(process.execPath, [path.join(ROOT, "bin/card.js"), "--no-menu"], { env: { ...process.env, NO_COLOR: "1" } }).toString().trimEnd();
const menu = ["Watch the agent demo (recorded)", "Run it live on your Claude", "Read case studies", "My tools", ...Object.keys(C.links).map((k) => `Open ${k}`), "Copy my email", "Quit"];
const term = [
  `<span class="p">~ %</span> ${esc(CMD)}`,
  esc(cardText),
  `<span class="m">↑/↓ to move, enter to pick, q to quit</span>`,
  ...menu.map((m, i) => (i === 0 ? `<span class="sel">› ${esc(m)}</span>` : `  ${esc(m)}`)),
].join("\n");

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
  ["Copy", `Click the button above. It's one line: <code>${CMD}</code>.`],
  ["Paste", "Run it in any terminal with Node 18 or newer. Nothing is installed globally."],
  ["Browse", "Watch the recorded agent demo or run it live on your own Claude, read the case studies, open links or copy my email. Press q to leave."],
];
const faq = [
  ["Is it safe to run?", "It's one small file plus a content file and a recorded demo run. No dependencies, no install scripts, no network calls: the demo is a Claude agent investigating a real case, replayed offline on sample data. Only <code>--live</code> goes online: it runs the agent on your own Claude plan through your installed Claude Code, with no API key. To read the source without running it: <code>npm pack edisonmartin</code> downloads it as a file."],
  ["Does it leave anything behind?", "npx keeps a cached copy like any npx run, and installs nothing globally. There's no tracking."]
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
<meta name="description" content="${esc(C.name)}: ${esc(C.headline)} Run ${CMD} to browse this portfolio in your terminal.">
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
#more{background:none;color:var(--ink);border:1px solid var(--line);padding:0 12px;font-weight:400}
#more:hover,#more[aria-expanded=true]{border-color:var(--ink)}
#mmenu{top:calc(100% + 6px);width:260px}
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
@media(max-width:900px){.grid{column-gap:var(--s1)}.case summary{display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:var(--s1);row-gap:4px}.case summary .client{grid-column:2}nav{gap:var(--s2)}.term pre{padding:var(--s2);font-size:clamp(7px,calc((100vw - 68px) / 37.6),12px)}.tg{grid-column:span 6}.intro{grid-column:1/-1}.grid>*,.hero .text,.hero .pic,.step,.qa,.case,.now,.contact{grid-column:1/-1}.proj{grid-template-columns:minmax(0,1fr)}nav a.hide{display:none}}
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
      <div class="cmd"><code id="cmd">${CMD}</code><button id="copy" type="button">Copy</button><button id="more" type="button" aria-haspopup="true" aria-expanded="false" aria-controls="mmenu" aria-label="More ways to start">▾</button>
        <div class="menu" id="mmenu" role="menu" aria-label="More ways to start"><p>Run it with your own Claude</p><button type="button" role="menuitem" data-a="cc">Open in Claude Code</button><button type="button" role="menuitem" data-a="prompt">Copy prompt for Claude Code</button><button type="button" role="menuitem" data-a="gh">View on GitHub</button></div></div>
      <p class="note" style="margin-top:var(--s1)">No terminal? <a href="#work">Read the work instead</a>.</p>
    </div>
    <div class="pic">
      <div class="term" aria-label="Terminal running ${CMD}"><div class="bar"><i></i><i></i><i></i><span>zsh</span></div><pre>${term}</pre></div>
    </div>
  </header>

  <section id="how" class="grid">
    <h2>How it works</h2>
    ${steps.map(([t, p]) => `<div class="step"><h3>${t}</h3><p>${p}</p></div>`).join("")}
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
    const prompt = ${JSON.stringify(PROMPT)};
    if (b.dataset.a === "cc") location.href = "claude-cli://open?q=" + encodeURIComponent(prompt);
    if (b.dataset.a === "gh") window.open(${JSON.stringify(REPO)}, "_blank", "noopener");
    if (b.dataset.a === "prompt") {
      try { await navigator.clipboard.writeText(prompt); b.textContent = "Copied: paste it into Claude Code"; }
      catch { b.textContent = "Copy failed: see the GitHub README"; }
      setTimeout(() => { b.textContent = "Copy prompt for Claude Code"; }, 2200);
      return;
    }
    mOpen(false);
  });
  const btn = document.getElementById("copy");
  btn.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(${JSON.stringify(CMD)}); btn.textContent = "Copied"; }
    catch { const r = document.createRange(); r.selectNodeContents(document.getElementById("cmd"));
            const s = getSelection(); s.removeAllRanges(); s.addRange(r); btn.textContent = "Press ⌘C"; }
    setTimeout(() => { btn.textContent = "Copy"; }, 1800);
  });
}
</script>
</body>
</html>
`;
fs.mkdirSync(path.join(ROOT, "docs"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "docs", "index.html"), html);
console.log(`docs/index.html: ${html.length} bytes`);
