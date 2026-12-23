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
// Marks: Claude, Cursor, GitHub (Simple Icons, CC0); OpenAI for Codex (LobeHub icons, MIT).
const LOGO = {"cc": "<svg class=\"logo\" viewBox=\"0 0 24 24\" role=\"img\" aria-label=\"Claude Code\"><title>Claude Code</title><path fill=\"#D97757\" d=\"m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z\"/></svg>", "codex": "<svg class=\"logo\" viewBox=\"0 0 24 24\" role=\"img\" aria-label=\"Codex\"><title>Codex</title><path fill=\"currentColor\" d=\"M9.205 8.658v-2.26c0-.19.072-.333.238-.428l4.543-2.616c.619-.357 1.356-.523 2.117-.523 2.854 0 4.662 2.212 4.662 4.566 0 .167 0 .357-.024.547l-4.71-2.759a.797.797 0 00-.856 0l-5.97 3.473zm10.609 8.8V12.06c0-.333-.143-.57-.429-.737l-5.97-3.473 1.95-1.118a.433.433 0 01.476 0l4.543 2.617c1.309.76 2.189 2.378 2.189 3.948 0 1.808-1.07 3.473-2.76 4.163zM7.802 12.703l-1.95-1.142c-.167-.095-.239-.238-.239-.428V5.899c0-2.545 1.95-4.472 4.591-4.472 1 0 1.927.333 2.712.928L8.23 5.067c-.285.166-.428.404-.428.737v6.898zM12 15.128l-2.795-1.57v-3.33L12 8.658l2.795 1.57v3.33L12 15.128zm1.796 7.23c-1 0-1.927-.332-2.712-.927l4.686-2.712c.285-.166.428-.404.428-.737v-6.898l1.974 1.142c.167.095.238.238.238.428v5.233c0 2.545-1.974 4.472-4.614 4.472zm-5.637-5.303l-4.544-2.617c-1.308-.761-2.188-2.378-2.188-3.948A4.482 4.482 0 014.21 6.327v5.423c0 .333.143.571.428.738l5.947 3.449-1.95 1.118a.432.432 0 01-.476 0zm-.262 3.9c-2.688 0-4.662-2.021-4.662-4.519 0-.19.024-.38.047-.57l4.686 2.71c.286.167.571.167.856 0l5.97-3.448v2.26c0 .19-.07.333-.237.428l-4.543 2.616c-.619.357-1.356.523-2.117.523zm5.899 2.83a5.947 5.947 0 005.827-4.756C22.287 18.339 24 15.84 24 13.296c0-1.665-.713-3.282-1.998-4.448.119-.5.19-.999.19-1.498 0-3.401-2.759-5.947-5.946-5.947-.642 0-1.26.095-1.88.31A5.962 5.962 0 0010.205 0a5.947 5.947 0 00-5.827 4.757C1.713 5.447 0 7.945 0 10.49c0 1.666.713 3.283 1.998 4.448-.119.5-.19 1-.19 1.499 0 3.401 2.759 5.946 5.946 5.946.642 0 1.26-.095 1.88-.309a5.96 5.96 0 004.162 1.713z\"/></svg>", "cursor": "<svg class=\"logo\" viewBox=\"0 0 24 24\" role=\"img\" aria-label=\"Cursor\"><title>Cursor</title><path fill=\"currentColor\" d=\"M11.503.131 1.891 5.678a.84.84 0 0 0-.42.726v11.188c0 .3.162.575.42.724l9.609 5.55a1 1 0 0 0 .998 0l9.61-5.55a.84.84 0 0 0 .42-.724V6.404a.84.84 0 0 0-.42-.726L12.497.131a1.01 1.01 0 0 0-.996 0M2.657 6.338h18.55c.263 0 .43.287.297.515L12.23 22.918c-.062.107-.229.064-.229-.06V12.335a.59.59 0 0 0-.295-.51l-9.11-5.257c-.109-.063-.064-.23.061-.23\"/></svg>", "gh": "<svg class=\"logo\" viewBox=\"0 0 24 24\" role=\"img\" aria-label=\"GitHub\"><title>GitHub</title><path fill=\"currentColor\" d=\"M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12\"/></svg>"};
const SITE = "https://edison-martin.github.io/edisonmartin/";
// LinkedIn caches the share image by URL, so the URL changes whenever og.png does.
const OG_IMAGE = `${SITE}og.png?v=${require("node:crypto").createHash("sha256").update(fs.readFileSync(path.join(ROOT, "docs/og.png"))).digest("hex").slice(0, 8)}`;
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

For a coding agent (Claude Code, Codex, Cursor). If you're a person, this is exactly what your agent reads. Every command in it is \`npx -y edisonmartin@${VERSION}\`, either \`tool ...\` (the case, over built-in sample data) or \`--json\` (my profile, for follow-up questions): one small package with no dependencies or install scripts, read-only. Source: ${REPO}

\`\`\`text
${briefText}
\`\`\`
`);
console.log("CASE.md written");

// Claude Code's own "working" line, matched to a recording of v2.1.348: same symbols, uneven frame timing, colors,
// letter-by-letter highlight and status text; the verbs are from its built-in list.
// ponytail: CSS-only. JS text updates made Chrome re-check the cursor and flicker it on links.
const VERBS = ["Pondering", "Clauding", "Percolating", "Noodling", "Reticulating", "Flibbertigibbeting", "Cogitating", "Moonwalking"];
const SLOT = 0.22, SWEEP = 20 * SLOT, TURN = 2 * SWEEP, START = 0.6, DAY = 86400; // seconds: per highlighted letter, per highlight pass, per verb, when the line appears, and when it stops (24h)
// Every verb in that list (176 in v2.1.348). The page shuffles them and refills the 8 slots above as they come round.
const ALL_VERBS = "Accomplishing Actioning Actualizing Architecting Baking Beaming Beboppin' Befuddling Billowing Blanching Bloviating Boogieing Boondoggling Booping Bootstrapping Brewing Bunning Burrowing Calculating Caramelizing Cascading Catapulting Cerebrating Channeling Choreographing Churning Clauding Cogitating Combobulating Composing Concocting Considering Contemplating Cooking Crafting Crunching Crystallizing Cultivating Deciphering Deliberating Determining Dilly-dallying Discombobulating Doing Doodling Drizzling Ebbing Effecting Elucidating Embellishing Enchanting Envisioning Fermenting Fiddle-faddling Finagling Flambéing Flibbertigibbeting Flummoxing Fluttering Forging Frolicking Frosting Gallivanting Galloping Garnishing Generating Germinating Gesticulating Gitifying Grooving Gusting Harmonizing Hatching Herding Honking Hullaballooing Hyperspacing Ideating Imagining Improvising Incubating Inferring Infusing Ionizing Jitterbugging Julienning Kerfuffling Kneading Leavening Levitating Lollygagging Manifesting Marinating Meandering Metamorphosing Misting Moonwalking Moseying Mulling Multi-clauding Mustering Nebulizing Newspapering Noodling Nucleating Onioning Orbiting Orchestrating Osmosing Perambulating Percolating Perusing Philosophizing Photosynthesizing Polishing Pollinating Pondering Pontificating Pouncing Precipitating Prestidigitating Proofing Puttering Puzzling Quantumizing Razzle-dazzling Razzmatazzing Recombobulating Reticulating Roosting Ruminating Sautéing Scampering Schlepping Scurrying Seasoning Shenaniganing Shimmying Simmering Skedaddling Sketching Slithering Smooshing Sock-hopping Spelunking Spinning Sprouting Stewing Sublimating Swirling Swooping Symbioting Synthesizing Tempering Thundering Tinkering Tomfoolering Topsy-turvying Transfiguring Transmuting Twisting Undulating Unfurling Unraveling Vibing Waddling Wandering Warping Whatchamacalliting Whirlpooling Whirring Whisking Wibbling Wrangling Zesting Zigzagging".split(" ");
const work = VERBS.map((v, i) => `<span class="verb" style="--i:${i}">` +
  [...v + "…"].map((ch, j, a) => `<b style="--k:${a.length - 1 - j}">${ch}</b>`).join("") +
  ` <span class="stat">(<i class="hh"></i><i class="mm"></i><i class="ss"></i> · <span class="thk">thinking<span class="eff"> with medium effort</span></span>)</span></span>`).join("");
// A teaser, not the answer: the prompt, the first steps, then the agent "still working".
// Spinner frames drawn as SVG, not text: phones turn ✳ into an emoji. Shapes from DejaVu Sans Mono (free license).
const GLYPH = {"·": "M5.4 6.8H6.6V8.3H5.4Z", "✢": "M5.8 8.1V7.9Q5.8 7.2 5.5 6.8Q5.4 6.5 5.4 6.1Q5.4 5.7 5.6 5.6Q5.8 5.4 6 5.4Q6.2 5.4 6.4 5.6Q6.6 5.7 6.6 6.1Q6.6 6.5 6.5 6.8Q6.2 7.2 6.2 7.9V8.1H6.3Q7 8.1 7.4 7.8Q7.7 7.6 8.1 7.6Q8.5 7.6 8.7 7.8Q8.9 8 8.9 8.2Q8.9 8.5 8.7 8.7Q8.5 8.9 8.1 8.9Q7.7 8.9 7.4 8.7Q7 8.4 6.3 8.4H6.2V8.5Q6.2 9.2 6.5 9.7Q6.6 9.9 6.6 10.4Q6.6 10.7 6.4 10.9Q6.2 11.1 6 11.1Q5.8 11.1 5.6 10.9Q5.4 10.7 5.4 10.4Q5.4 9.9 5.5 9.7Q5.8 9.2 5.8 8.5V8.4H5.7Q5 8.4 4.6 8.7Q4.3 8.9 3.9 8.9Q3.5 8.9 3.3 8.7Q3.1 8.5 3.1 8.2Q3.1 8 3.3 7.8Q3.5 7.6 3.9 7.6Q4.3 7.6 4.6 7.8Q5 8.1 5.7 8.1Z", "✳": "M6.5 8.4 8.1 10.1 7.8 10.3 6.2 8.7V11H5.8V8.7L4.2 10.3L3.9 10.1L5.5 8.4H3.2V8.1H5.6L3.9 6.4L4.2 6.1L5.8 7.8V5.5H6.2V7.8L7.8 6.1L8.1 6.4L6.4 8.1H8.8V8.4Z", "✶": "M6 4.8 6.5 7.1 8.8 6.3 6.9 7.9 8.8 9.5 6.5 8.7 6 11.1 5.5 8.7 3.2 9.5 5.1 7.9 3.2 6.3 5.5 7.1Z", "✻": "M5.8 7.3V7.2Q5.8 6.7 5.5 6.2Q5.3 6 5.3 5.7Q5.3 5.3 5.5 5.1Q5.8 4.9 6 4.9Q6.2 4.9 6.5 5.1Q6.7 5.3 6.7 5.7Q6.7 6 6.5 6.2Q6.2 6.7 6.2 7.2V7.3L6.3 7.3Q6.4 7.4 6.5 7.5L6.5 7.4Q7 7.2 7.2 6.7Q7.4 6.4 7.7 6.2Q7.9 6.1 8.1 6.1Q8.2 6.1 8.3 6.1Q8.6 6.2 8.7 6.4Q8.8 6.6 8.8 6.7Q8.8 6.8 8.7 6.9Q8.7 7.2 8.3 7.4Q8.1 7.5 7.8 7.5Q7.8 7.5 7.7 7.5Q7.7 7.5 7.7 7.5Q7.1 7.5 6.7 7.8L6.7 7.8Q6.7 7.9 6.7 8Q6.7 8.1 6.7 8.1L6.7 8.2Q7.1 8.4 7.7 8.4Q7.7 8.4 7.7 8.4Q7.8 8.4 7.8 8.4Q8.1 8.4 8.3 8.5Q8.7 8.7 8.7 9Q8.8 9.1 8.8 9.2Q8.8 9.4 8.7 9.5Q8.6 9.7 8.3 9.8Q8.2 9.9 8.1 9.9Q7.9 9.9 7.7 9.7Q7.4 9.6 7.2 9.3Q7 8.8 6.5 8.5L6.5 8.5Q6.4 8.6 6.3 8.6L6.2 8.6V8.7Q6.2 9.2 6.5 9.7Q6.7 10 6.7 10.3Q6.7 10.7 6.5 10.9Q6.2 11.1 6 11.1Q5.8 11.1 5.5 10.9Q5.3 10.7 5.3 10.3Q5.3 10 5.5 9.7Q5.8 9.2 5.8 8.7V8.6Q5.8 8.6 5.7 8.6Q5.6 8.6 5.5 8.5L5.5 8.5Q5 8.8 4.8 9.3Q4.6 9.6 4.3 9.7Q4.1 9.9 3.9 9.9Q3.8 9.9 3.7 9.8Q3.4 9.7 3.3 9.5Q3.2 9.4 3.2 9.2Q3.2 9.1 3.3 9Q3.3 8.7 3.7 8.5Q3.9 8.4 4.2 8.4Q4.2 8.4 4.3 8.4Q4.3 8.4 4.3 8.4Q4.9 8.4 5.3 8.2L5.3 8.1Q5.3 8.1 5.3 8Q5.3 7.9 5.3 7.8L5.3 7.8Q4.9 7.5 4.3 7.5Q4.3 7.5 4.3 7.5Q4.2 7.5 4.2 7.5Q3.9 7.5 3.7 7.4Q3.3 7.2 3.3 6.9Q3.2 6.8 3.2 6.7Q3.2 6.6 3.3 6.4Q3.4 6.2 3.7 6.1Q3.8 6.1 3.9 6.1Q4.1 6.1 4.3 6.2Q4.6 6.4 4.8 6.7Q5 7.2 5.5 7.4L5.5 7.5Q5.6 7.4 5.7 7.3Q5.8 7.3 5.8 7.3Z", "✽": "M5.6 8 5.4 7.9Q5.2 7.8 4.5 7.8Q4 7.9 3.7 7.7Q3.3 7.5 3.2 7.2Q3.1 6.7 3.3 6.5Q3.5 6.2 3.9 6Q4.2 6 4.6 6.2Q4.9 6.4 5.1 6.8Q5.4 7.4 5.6 7.5L5.8 7.7V7.4Q5.8 7.2 5.4 6.6Q5.1 6.2 5.1 5.9Q5.1 5.4 5.3 5.2Q5.6 4.9 6 4.9Q6.3 4.9 6.6 5.2Q6.9 5.4 6.9 5.9Q6.9 6.3 6.6 6.6Q6.2 7.2 6.2 7.4V7.7L6.4 7.5Q6.6 7.4 6.9 6.8Q7.1 6.4 7.4 6.2Q7.8 6 8.1 6Q8.5 6.2 8.7 6.5Q8.8 6.7 8.7 7.2Q8.6 7.5 8.3 7.7Q7.9 7.9 7.5 7.8Q6.8 7.8 6.6 7.9L6.4 8L6.6 8.1Q6.8 8.2 7.5 8.2Q8 8.1 8.3 8.3Q8.6 8.5 8.7 8.8Q8.8 9.3 8.7 9.6Q8.5 9.9 8.1 10Q7.8 10 7.4 9.8Q7.1 9.6 6.9 9.2Q6.6 8.6 6.4 8.5L6.2 8.4V8.6Q6.2 8.8 6.6 9.4Q6.9 9.8 6.9 10.2Q6.9 10.6 6.6 10.8Q6.3 11.1 6 11.1Q5.6 11.1 5.3 10.8Q5.1 10.6 5.1 10.2Q5.1 9.7 5.4 9.4Q5.8 8.8 5.8 8.6V8.4L5.6 8.5Q5.4 8.6 5.1 9.2Q4.9 9.6 4.6 9.8Q4.2 10.1 3.9 10Q3.5 9.8 3.3 9.6Q3.1 9.3 3.2 8.8Q3.3 8.5 3.7 8.3Q4 8.1 4.5 8.2Q5.2 8.2 5.4 8.1Z"};
const SPINNER = `<svg viewBox="0 0 12 150">${[..."✽✻✶✳✢·✢✳✶✻"].map((ch, f) => `<path transform="translate(0 ${f * 15})" d="${GLYPH[ch]}"/>`).join("")}</svg>`;
// A fresh Claude Code session's header, matched to Edison's own terminal. The mascot is its block characters drawn as rectangles.
const MASCOT = `<svg class="clawd" viewBox="0 0 18 12" shape-rendering="crispEdges"><path fill="#d77757" fill-rule="evenodd" d="M3 0h12v4h2v2h-2v2H3V6H1V4h2zM5 2v2h1V2zM12 2v2h1V2zM3 9h1v2H3zM5 9h1v2H5zM12 9h1v2h-1zM14 9h1v2h-1z"/></svg>`;
// A tool call the way Claude Code prints it. The dot and corner are drawn in CSS: phones turn ⏺ into an emoji.
const step = (d, run, cmd, res) => `<span class="ln call" style="--d:${d}s;--r:${(d + run).toFixed(1)}s"><b>Bash</b>(${esc(cmd)})<span class="res m"><span class="run" aria-hidden="true">Running…</span><span class="out">${esc(res)}</span></span></span>`;
// What Claude says between steps, and the first lines of a step's real output. Both follow Edison's own run of the prompt.
const say = (d, text) => `<span class="ln call say" style="--d:${d}s">${esc(text)}</span>`;
const peek = (out, n) => { const l = out.trimEnd().split("\n"); return `${l.slice(0, n).join("\n")}\n… +${l.length - n} lines (ctrl+o to expand)`; };
const term = `<span class="cc" aria-hidden="true">${MASCOT}<span><b>Claude Code</b> v2.1.348<br>Opus 5.6 · Claude Team<br>~/your-folder</span></span>` +
  `<span class="ln ask1" style="--d:.2s"><span class="m">❯</span><span>${esc(PROMPT)}</span></span>` +
  say(1, "I'll fetch CASE.md, read what it asks for, then follow it.") +
  step(1.5, .9, "curl -fsSL -m 30 https://raw…", peek(fs.readFileSync(path.join(ROOT, "CASE.md"), "utf8"), 1)) +
  say(2.8, "I'm checking the pre-fix week first: leads, Meta credit, browser segments and field lengths.") +
  step(3.4, 1.4, `npx -y edisonmartin@${VERSION} tool query_crm before_fix`, peek(execFileSync(process.execPath, [path.join(ROOT, "bin/card.js"), "tool", "query_crm", "before_fix"]).toString(), 3)) +
  `<span class="ln" style="--d:${START}s"><span class="think" aria-hidden="true"><i class="spin">${SPINNER}</i><span class="verbs">${work}</span></span><span class="done m" aria-hidden="true"><svg viewBox="0 0 12 15"><path d="${GLYPH["✻"]}"/></svg>Cooked for 24h 0m 0s</span></span>` +
  `<span class="inbox" aria-hidden="true"><span class="m">❯</span> <i></i></span><span class="hint m" aria-hidden="true">esc to interrupt</span>`;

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

// ponytail: no "How it works" section; the hero box and the agent window already show it.
const faq = [
  ["What runs?", `<a href="${REPO}/blob/main/CASE.md">CASE.md</a>, then read-only <code>npx edisonmartin</code> commands.`],
  ["Is it safe?", `One file, no dependencies. <a href="${REPO}">Source on GitHub</a>. It sends nothing anywhere, unless you run the live demo, which uses your own Claude Code.`],
  ["Is the case real?", "Yes, from my contract work. The demo uses sample data."],
  ["Anything left behind?", "npx's cache. No tracking."],
];

// "black" is the saved key from when this theme was pure black; kept so returning visitors keep their choice. Colors: day.ai's dark greys.
const skins = [
  ["Match my device", [["", "Auto"]]],
  ["Light", [["paper", "Paper"], ["white", "White"]]],
  ["Dark", [["dim", "Dim"], ["black", "Grey"]]],
];
// Swatch: a circle split between the theme's background and its border shade (Auto: Paper and Grey).
// data-skin gives it the same CSS variables as the real theme, so it can't drift.
const half = (skin, cls, d) => `<path data-skin="${skin}" class="${cls}" d="${d}"/>`;
const TL = "M0 0h22L0 22z", BR = "M22 0v22H0z";
const swatch = (id) => `<svg class="sw" viewBox="0 0 22 22" aria-hidden="true">${id ? half(id, "sb", "M0 0h22v22H0z") + half(id, "sl", BR) : half("black", "sb", "M0 0h22v22H0z") + half("paper", "sb", TL)}</svg>`;
const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<script async src="https://www.googletagmanager.com/gtag/js?id=G-5QX22M3W5P"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag("js",new Date());gtag("config","G-5QX22M3W5P");</script>
<title>Edison Martin</title>
<meta name="claude:search" content="A personal portfolio site built around a terminal command you copy and run to browse the portfolio in your terminal. A one-line headline, a button that copies a prompt for a coding agent, an animated terminal window showing that agent at work, safety answers and expandable case studies. A theme menu offers auto, paper, white, dim and grey. Developer portfolio, CLI business card, npx card.">
<meta name="description" content="${esc(DESC)}">
<link rel="canonical" href="${SITE}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(C.name)}">
<meta property="og:title" content="${esc(OG_TITLE)}">
<meta property="og:description" content="${esc(DESC)}">
<meta property="og:url" content="${SITE}">
<meta property="og:image" content="${OG_IMAGE}">
<meta property="og:image:width" content="2400">
<meta property="og:image:height" content="1260">
<meta property="og:image:alt" content="${esc(C.name)}: ${esc(C.headline)} Want to run the live demo? Copy a prompt for your coding agent.">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(OG_TITLE)}">
<meta name="twitter:description" content="${esc(DESC)}">
<meta name="twitter:image" content="${OG_IMAGE}">
<script>try{const k=localStorage.getItem("skin");if(["paper","white","dim","black"].includes(k))document.documentElement.dataset.skin=k}catch(e){}</script>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400..700&family=Geist+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
:root{color-scheme:light dark;
  --bg:light-dark(#f9f6ee,#131418);--ink:light-dark(#141413,#e7e7e3);--mute:light-dark(#5c5952,#9ba0a8);
  --line:light-dark(#e3ddcf,#2a2c33);--slab:#1b1d23;--slab-ink:#e7e7e3;--slab-mute:#9ba0a8;--slab-line:#2a2c33;--slab-dot:#454951;--slab-shadow:light-dark(rgba(60,50,30,.14),rgba(0,0,0,.45));--accent:#ee5001;
  --s1:8px;--s2:16px;--s3:32px;--s4:64px;
  --sans:"Inter",ui-sans-serif,system-ui,-apple-system,sans-serif;--mono:"Geist Mono",ui-monospace,Menlo,monospace}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
[data-skin=paper]{color-scheme:light !important;--bg:#f9f6ee;--ink:#141413;--mute:#5c5952;--line:#e3ddcf;--slab:#1b1d23;--slab-ink:#e7e7e3;--slab-mute:#9ba0a8;--slab-line:#2a2c33;--slab-dot:#454951;--slab-shadow:rgba(60,50,30,.14)}
[data-skin=white]{color-scheme:light !important;--bg:#ffffff;--ink:#111111;--mute:#5f6368;--line:#e6e6e6;--slab:#1b1d23;--slab-ink:#e7e7e3;--slab-mute:#9ba0a8;--slab-line:#2a2c33;--slab-dot:#454951;--slab-shadow:rgba(0,0,0,.16)}
[data-skin=dim]{color-scheme:dark !important;--bg:#15202b;--ink:#e7e9ea;--mute:#8b98a5;--line:#2f3b47;--slab:#0f1820;--slab-ink:#e7e9ea;--slab-mute:#8b98a5;--slab-line:#2f3b47;--slab-dot:#3a4856;--slab-shadow:rgba(0,0,0,.45)}
[data-skin=black]{color-scheme:dark !important;--bg:#131418;--ink:#e7e7e3;--mute:#9ba0a8;--line:#2a2c33;--slab:#1b1d23;--slab-ink:#e7e7e3;--slab-mute:#9ba0a8;--slab-line:#2a2c33;--slab-dot:#454951;--slab-shadow:rgba(0,0,0,.45)}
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
nav{display:flex;align-items:center;gap:0;height:64px;border-bottom:1px solid var(--line)}
nav b{font-weight:600;margin-right:auto;white-space:nowrap}
.offer{margin:0 0 var(--s1);font-size:20px;line-height:1.2;font-weight:600;letter-spacing:-.015em;color:var(--accent)}
nav a{text-decoration:none;color:var(--mute);font-size:15px}nav a:hover{color:var(--ink)}
/* Full-height hit areas with no gaps, so the cursor doesn't flicker between links. */
nav>a,.theme>button{display:inline-flex;align-items:center;height:64px;padding:0 12px;cursor:pointer}
nav .theme>button{height:64px}
#tmenu{top:58px}
.hero{padding:var(--s4) 0;align-items:center}
.hero .text{grid-column:span 5}.hero .pic{grid-column:span 7}
h1{font-size:clamp(32px,3.4vw,44px);line-height:1.12;letter-spacing:-.022em;font-weight:600;margin:0 0 var(--s3);max-width:16ch;text-wrap:balance}
.cmd{display:flex;align-items:center;gap:var(--s2);border:1px solid var(--ink);border-radius:12px;padding:var(--s1) var(--s1) var(--s1) var(--s2);max-width:460px}
.cmd code{flex:1;font-size:18px}
.cmd{position:relative}
.ask{padding:var(--s1);gap:var(--s1)}
#cprompt{flex:1;display:grid;grid-template-columns:auto 1fr;align-items:center;gap:4px 14px;background:none;color:var(--ink);height:auto;min-height:48px;padding:6px var(--s1);text-align:left;font:600 17px var(--sans)}
#cprompt:hover{background:var(--line)}
#cprompt svg{grid-row:1/3;width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.3;stroke-linecap:round;stroke-linejoin:round;color:var(--mute);transition:color .15s ease}#cprompt:hover svg{color:var(--ink)}
#cprompt .ck{display:none}#cprompt.done .ci{display:none}#cprompt.done .ck{display:block;color:var(--ink)}
#cprompt .agents{font:400 13px var(--sans);color:var(--mute)}
#more{background:none;color:var(--ink);border:1px solid var(--line);padding:0 12px;font-weight:400}
#more:hover,#more[aria-expanded=true]{border-color:var(--ink)}
#mmenu{top:calc(100% + 6px);width:260px}
.logo{width:16px;height:16px;flex:none}
.logos{display:flex;align-items:center;gap:8px;color:var(--ink);flex:none}
#mmenu .logo{width:18px;height:18px;color:var(--ink)}
.what{margin:0 0 var(--s2);max-width:460px;color:var(--mute);font-size:16px;line-height:1.45;text-wrap:pretty}
.noagent{margin-top:var(--s1);line-height:2;font-size:12px !important;color:var(--mute)}
#cmd{display:inline-flex;align-items:center;gap:5px;height:22px;padding:0 6px;margin:0 2px;vertical-align:middle;background:var(--line);color:var(--ink);border:1px solid transparent;border-radius:6px;font:400 11px ui-monospace,SFMono-Regular,Menlo,monospace;cursor:pointer;transition:border-color .15s ease,background-color .15s ease}
#cmd:hover{border-color:var(--ink)}#cmd:active{transform:scale(.98)}
#cmd{position:relative}
#cmd svg{width:12px;height:12px;fill:none;stroke:currentColor;stroke-width:1.4}
#cmd .ci{opacity:.65}#cmd:hover .ci{opacity:1}#cmd .ck{display:none;stroke-width:1.8}
#cmd.done .ci{display:none}#cmd.done .ck{display:block}
#cmd::after{content:"Copied";position:absolute;left:50%;bottom:calc(100% + 6px);transform:translate(-50%,4px);font:500 12px var(--sans);color:var(--bg);background:var(--ink);padding:3px 8px;border-radius:6px;opacity:0;pointer-events:none;transition:opacity .15s ease,transform .15s ease}
#cmd.done::after{opacity:1;transform:translate(-50%,0)}
.cmd code::before{content:"$ ";color:var(--mute)}
button{font:600 15px/1 var(--sans);border:0;border-radius:8px;background:var(--accent);color:#fff;padding:0 var(--s2);height:44px;cursor:pointer;flex:none}
button:focus-visible,a:focus-visible{outline:2px solid var(--ink);outline-offset:3px}
.note{color:var(--mute);font-size:15px;margin:var(--s2) 0 0}
/* The terminal stays dark in every theme, like a real one. */
.term{color-scheme:dark;background:var(--slab);color:var(--slab-ink);border-radius:14px;box-shadow:0 30px 60px -30px var(--slab-shadow);border:1px solid var(--slab-line);overflow:hidden}
.bar{display:flex;gap:var(--s1);align-items:center;padding:12px var(--s2);border-bottom:1px solid var(--slab-line)}
.bar i{width:12px;height:12px;border-radius:50%;background:var(--slab-dot)}
.bar span{margin-left:auto;margin-right:auto;font:13px var(--mono);color:var(--slab-mute);transform:translateX(-26px)}
.term pre{margin:0;padding:var(--s3);font:clamp(11px,1.12vw,14px)/1.5 ui-monospace,SFMono-Regular,Menlo,Consolas,"DejaVu Sans Mono",monospace;overflow-x:auto}
.term .p,.term .m{color:var(--slab-mute)}.term .sel{color:var(--accent)}
.term.agent pre{white-space:pre-wrap;overflow-wrap:anywhere;font-size:clamp(11px,1vw,13.5px)}
.term .res{display:block;padding-left:2ch}
.term .ln{display:block;opacity:0;animation:ln .01s forwards;animation-delay:var(--d)}
@keyframes ln{to{opacity:1}}
.term .cc{display:flex;gap:2ch;margin-bottom:1.5em;white-space:nowrap;overflow:hidden;color:var(--slab-mute)}.term .cc b{color:var(--slab-ink);font-weight:700}
.term .clawd{flex:none;width:9ch;height:4.5em}
.term .ask1 .m{flex:none;width:2ch}.term .ln.ask1{display:flex;margin:0 0 1.5em;background:light-dark(#f0f0f0,#323232)}
.term .call{position:relative;padding-left:2ch;margin-bottom:1.5em}.term .call b{font-weight:700}
.term .call::before{content:"";position:absolute;left:.1ch;top:.42em;width:.66em;height:.66em;border-radius:50%;background:light-dark(#2c7a39,#4eba65);animation:dot 1s step-end var(--d) infinite,ran .01s var(--r) forwards}
.term .say::before{background:var(--slab-ink);animation:none}
@keyframes dot{0%{background:var(--slab-mute);opacity:1}50%{background:var(--slab-mute);opacity:0}}@keyframes ran{to{background:light-dark(#2c7a39,#4eba65);opacity:1}}
.term .run{position:absolute;animation:hide .01s var(--r) forwards}.term .out{opacity:0;animation:ln .01s var(--r) forwards}
.term .call .res{position:relative;padding-left:3ch}.term .call .res::before{content:"";position:absolute;left:.5ch;top:.1em;width:.8ch;height:.75em;border:solid currentColor;border-width:0 0 1px 1px}
.term .inbox{display:block;margin-top:1.5em;border:solid light-dark(#999,#888);border-width:1px 0;padding:.15em 0}.term .inbox i{display:inline-block;width:1ch;height:1.2em;vertical-align:-.25em;background:var(--slab-ink)}
.term .hint{display:block;padding-left:2ch;margin-top:.15em}
.term .think{color:#d77757;display:flex;align-items:center;gap:.6ch;margin-top:.6em;white-space:nowrap;overflow:hidden}
/* Spinner: a one-line window over a vertical SVG strip of 10 frames, moved by transform only. Slow at the ends, quick in the middle. */
.term .spin{flex:none;display:block;width:1.2em;height:1.5em;overflow:hidden}
.term .spin svg{display:block;width:1.2em;height:15em;fill:currentColor;animation:spin 2s step-end infinite}
@keyframes spin{0%{transform:translateY(-0em)}16.5%{transform:translateY(-1.5em)}27.5%{transform:translateY(-3em)}33.5%{transform:translateY(-4.5em)}39%{transform:translateY(-6em)}50%{transform:translateY(-7.5em)}66.5%{transform:translateY(-9em)}77.5%{transform:translateY(-10.5em)}83.5%{transform:translateY(-12em)}89%{transform:translateY(-13.5em)}}
/* Timer: one animated number of seconds, split into h/m/s by CSS. Hours and minutes stay collapsed until they are 1 or more. */
@property --t{syntax:"<integer>";inherits:true;initial-value:1}
@property --h{syntax:"<integer>";inherits:false;initial-value:0}
@property --m{syntax:"<integer>";inherits:false;initial-value:0}
@property --s{syntax:"<integer>";inherits:false;initial-value:1}
.term .verbs{animation:time ${DAY - 1}s steps(${DAY - 1}) ${START}s forwards}@keyframes time{from{--t:1}to{--t:${DAY}}}
.term .stat i{font-style:normal;display:inline-block;overflow:clip;vertical-align:top;--h:round(down,var(--t)/3600,1);--m:round(down,mod(var(--t),3600)/60,1);--s:mod(var(--t),60);counter-reset:h var(--h) m var(--m) s var(--s)}
.term .hh{max-width:calc(var(--h)*9ch)}.term .hh::after{content:counter(h) "h\\a0"}
.term .mm{max-width:calc((var(--h) + var(--m))*9ch)}.term .mm::after{content:counter(m) "m\\a0"}
.term .ss::after{content:counter(s) "s"}
.term .done{display:flex;gap:.6ch;height:1.5em;margin-top:-1.5em;visibility:hidden;animation:show .01s ${START + DAY}s forwards}.term .done svg{width:1.2em;height:1.5em;fill:currentColor}
.term .think,.term .hint{animation:hide .01s ${START + DAY}s forwards}@keyframes show{to{visibility:visible}}@keyframes hide{to{opacity:0}}
.term .verbs{position:relative;flex:1;height:1.5em}
.term .verb{position:absolute;left:0;top:0;visibility:hidden;animation:verb ${(VERBS.length * TURN).toFixed(2)}s step-end infinite;animation-delay:calc(${START}s + var(--i) * ${TURN.toFixed(2)}s)}
@keyframes verb{0%{visibility:visible}${100 / VERBS.length}%,100%{visibility:hidden}}
.term .verb b{font-weight:400;animation:shim ${SWEEP.toFixed(2)}s step-end infinite;animation-delay:calc(${START}s + var(--k) * ${SLOT}s)}
@keyframes shim{0%{color:#eb9f7f}5%,100%{color:inherit}}
.term .stat{color:var(--slab-mute)}.term .thk{animation:thk 2s ease-in-out infinite alternate}@keyframes thk{to{opacity:.72}}
@media(max-width:900px){.term .eff,.term .inbox,.term .hint{display:none}}
@media(prefers-reduced-motion:reduce){.term .ln{opacity:1;animation:none}.term .spin svg,.term .verbs,.term .verb,.term .verb b,.term .thk,.term .call::before,.term .run,.term .out{animation:none}.term .run{display:none}.term .out{opacity:1}.term .verb:first-child{visibility:visible}}
.term .you{color:var(--accent);font-weight:600}.term .fn{color:var(--slab-ink);font-weight:500}.term .ok{color:#15803d;font-weight:500}
@media(prefers-color-scheme:dark){.term .ok{color:#4ade80}}
section{padding:var(--s4) 0;border-top:1px solid var(--line)}
section.top{border-top:0;padding-top:var(--s3);padding-bottom:40px}
nav b a{text-decoration:none;color:var(--ink);font-size:17px}
.back{grid-column:1/-1;margin:0}.back a{color:var(--mute);text-decoration:none;font-size:15px}.back a:hover{color:var(--ink)}
/* Rows line up across columns: heading, then 3 tools. */
.tg{grid-column:span 3;display:grid;grid-row:span 4;grid-template-rows:subgrid;row-gap:0}.tg dl{display:contents}.tg div+div{margin-top:var(--s2)}.tg dt{font-weight:600}.tg dd{margin:0;text-wrap:balance;color:var(--mute)}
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
.sw{width:22px;height:22px;border-radius:50%;flex:none;box-shadow:0 0 0 1px color-mix(in srgb,currentColor 30%,transparent)}
.sb{fill:var(--bg)}.sl{fill:var(--line)}
h2{font-size:clamp(32px,3.4vw,44px);line-height:1.05;letter-spacing:-.022em;font-weight:600;margin:0 0 var(--s3);grid-column:1/-1}
h3{font-size:22px;line-height:1.2;font-weight:600;margin:0 0 var(--s2)}
.step{grid-column:span 4}.step h3{margin-bottom:var(--s1)}
.step p,.qa p{margin:0;color:var(--mute)}
.qa{grid-column:span 6}
/* The list sits between two lines: 40px here + 24px row padding = 64px above Hourly, same below the last row (section.top). */
.cases{grid-column:1/-1;border-top:1px solid var(--line);padding-top:40px}
.case{border-bottom:1px solid var(--line)}.case:last-child{border-bottom:0}
.case summary{display:flex;align-items:baseline;gap:var(--s2);flex-wrap:wrap;padding:24px 0;cursor:pointer;list-style:none}
.case summary::-webkit-details-marker{display:none}
.case summary::before{content:"›";color:var(--mute);transition:transform .2s ease;display:inline-block}
.case[open] summary::before{transform:rotate(90deg)}
.case summary:hover .ct{text-decoration:underline;text-underline-offset:4px}
.ct{font-size:22px;font-weight:600;line-height:1.2}
.cb{padding:0 0 var(--s3) calc(var(--s2) + .6em);max-width:calc(70ch + var(--s3))}
.cb .fig{margin-top:0}
.client{font-size:15px;color:var(--mute);margin:0}
.fig{font-size:clamp(48px,6vw,80px);line-height:1;letter-spacing:-.04em;font-weight:600;margin:var(--s2) 0 var(--s1)}
.figl{color:var(--mute);margin:0 0 var(--s2)}
.case ul{margin:var(--s2) 0 0;padding-left:1.1em;color:var(--mute)}.case li{margin-bottom:var(--s1)}
.proj{grid-column:1/-1;list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--s3)}
.proj li{display:grid;align-content:start;gap:4px}.proj span{color:var(--mute)}
.now{grid-column:span 7}.now p{font-size:clamp(20px,2vw,24px);line-height:1.35;margin:0 0 var(--s3)}
.contact{grid-column:span 5;display:grid;gap:var(--s1);align-content:start}
.contact a{font-size:20px}
footer{padding:var(--s3) 0;color:var(--mute);font-size:15px;border-top:1px solid var(--line)}
/* In-between widths (small laptops, side panels): client under the title on every row, tools two by two. */
@media(max-width:1120px){.case summary{display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:var(--s1);row-gap:4px}.case summary .client{grid-column:2}}
@media(max-width:1230px){.tg{grid-column:span 6}}
@media(max-width:900px){.grid{column-gap:var(--s1)}nav{gap:0}.term pre{padding:var(--s2);font-size:clamp(7px,calc((100vw - 68px) / 37.6),12px)}.term.agent pre{font-size:11.5px}.intro{grid-column:1/-1}.grid>*,.hero .text,.hero .pic,.step,.qa,.case,.now,.contact{grid-column:1/-1}.proj{grid-template-columns:minmax(0,1fr)}nav a.hide{display:none}}
@media(max-width:400px){nav{gap:0}nav>a,.theme>button{padding:0 8px}nav a,.theme>button{font-size:14px}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
</style>
</head>
<body>
<div class="wrap">
  <nav id="top"><b><a href="#top">${esc(C.name)}</a></b><a class="hide" href="#faq">FAQ</a>${links}<div class="theme"><button id="tbtn" type="button" aria-haspopup="true" aria-expanded="false">Theme</button>
    <div class="menu" id="tmenu" role="menu" aria-label="Theme">${skins.map((g) => `<p>${g[0]}</p>` + g[1].map(([id, name]) => `<button type="button" data-k="${id}" aria-pressed="false">${swatch(id)}${name}</button>`).join("")).join("")}</div></div></nav>

  <main id="home">
  <header class="grid hero">
    <div class="text">
      <h1>${esc(C.headline)}</h1>
      <p class="offer">Want to run the live demo?</p>
      <p class="what">Your agent finds out why a client's ads were bringing in leads that never got counted.</p>
      <div class="cmd ask"><button id="cprompt" type="button"><svg class="ci" viewBox="0 0 16 16" aria-hidden="true"><rect x="5" y="5" width="9" height="9" rx="1.5"/><path d="M11 5V3.5A1.5 1.5 0 0 0 9.5 2h-6A1.5 1.5 0 0 0 2 3.5v6A1.5 1.5 0 0 0 3.5 11H5"/></svg><svg class="ck" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3.2L13 4.8"/></svg><span id="cplabel">Copy the prompt</span><span class="agents">Paste into Claude Code, Codex or Cursor</span></button><span class="logos" aria-hidden="true">${LOGO.cc}${LOGO.codex}${LOGO.cursor}</span><button id="more" type="button" aria-haspopup="true" aria-expanded="false" aria-controls="mmenu" aria-label="More ways to start">▾</button>
        <div class="menu" id="mmenu" role="menu" aria-label="More ways to start"><p>Open it in</p><button type="button" role="menuitem" data-a="cc">${LOGO.cc}Claude Code</button><button type="button" role="menuitem" data-a="codex">${LOGO.codex}Codex</button><button type="button" role="menuitem" data-a="cursor">${LOGO.cursor}Cursor</button><button type="button" role="menuitem" data-a="gh">${LOGO.gh}View on GitHub</button></div></div>
      <p class="note noagent">No agent? Run <button id="cmd" type="button" title="Click to copy" aria-label="Copy ${CMD} to your clipboard"><svg class="ci" viewBox="0 0 16 16" aria-hidden="true"><rect x="5" y="5" width="9" height="9" rx="2"/><path d="M11 5V3.5A1.5 1.5 0 0 0 9.5 2h-6A1.5 1.5 0 0 0 2 3.5v6A1.5 1.5 0 0 0 3.5 11H5"/></svg><svg class="ck" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5"/></svg><span id="cmdtxt">${CMD}</span></button>, or <a href="#work">read the work</a>.</p>
    </div>
    <div class="pic">
      <div class="term agent" aria-label="Your agent starting on the case after you paste the prompt"><div class="bar"><i></i><i></i><i></i><span>your agent</span></div><pre>${term}</pre></div>
    </div>
  </header>


  <section id="faq" class="grid">
    <h2>Before you run it</h2>
    ${faq.map(([t, p]) => `<div class="qa"><h3>${t}</h3><p>${p}</p></div>`).join("")}
  </section>

  </main>

  <main id="work" aria-label="Work" hidden>
  <section class="grid top">
    <p class="back"><a href="#top">← Back</a></p>
    <p class="intro">${esc(C.about)}</p>
    ${cases}
  </section>

  <section class="grid">
    <h2>Tools</h2>
    ${C.tools.map((g) => `<div class="tg"><h3>${esc(g.group)}</h3><dl>${g.items.map(([t, u]) => `<div><dt>${esc(t)}</dt><dd>${esc(u)}</dd></div>`).join("")}</dl></div>`).join("")}
  </section>

  <section class="grid">
    <h2>Other things I've built for myself</h2>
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
  const more = document.getElementById("more"), mmenu = document.getElementById("mmenu");
  const mOpen = (on) => { mmenu.classList.toggle("open", on); more.setAttribute("aria-expanded", String(on)); if (on) mmenu.querySelector("button").focus(); };
  more.addEventListener("click", (e) => { e.stopPropagation(); mOpen(!mmenu.classList.contains("open")); });
  document.addEventListener("click", (e) => { if (mmenu.classList.contains("open") && !mmenu.contains(e.target)) mOpen(false); });
  mmenu.addEventListener("keydown", (e) => {
    const items = [...mmenu.querySelectorAll("button")], n = items.indexOf(document.activeElement);
    if (e.key === "Escape") { mOpen(false); more.focus(); }
    else if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); items[(n + (e.key === "ArrowDown" ? 1 : items.length - 1)) % items.length].focus(); }
  });
  const SUB = document.querySelector("#cprompt .agents").textContent; let subT;
  mmenu.addEventListener("click", async (e) => {
    const b = e.target.closest("button[data-a]"); if (!b) return;
    const q = encodeURIComponent(PROMPT), go = {
      cc: "claude-cli://open?q=" + q, codex: "codex://new?prompt=" + q, cursor: "https://cursor.com/link/prompt?text=" + q,
    };
    // App links fail silently when the app isn't installed (codex:// needs the desktop app, not the CLI), so copy the prompt too and say so.
    if (go[b.dataset.a]) {
      const app = b.lastChild.textContent.trim(), sub = document.querySelector("#cprompt .agents");
      try {
        await navigator.clipboard.writeText(PROMPT);
        clearTimeout(subT); sub.textContent = "Nothing opened? Paste it into " + app; cpl.textContent = "Copied"; cp.classList.add("done");
        subT = setTimeout(() => { sub.textContent = SUB; cpl.textContent = "Copy the prompt"; cp.classList.remove("done"); }, 8000);
      } catch {}
      location.href = go[b.dataset.a];
    }
    if (b.dataset.a === "gh") window.open(${JSON.stringify(REPO)}, "_blank", "noopener");
    mOpen(false);
  });
  const cmdBtn = document.getElementById("cmd"), cmdTxt = document.getElementById("cmdtxt");
  cmdBtn.addEventListener("click", async () => {
    // ponytail: the chip never changes size; a check icon and a floating "Copied" tag confirm it.
    try { await navigator.clipboard.writeText(${JSON.stringify(CMD)}); cmdBtn.classList.add("done"); setTimeout(() => cmdBtn.classList.remove("done"), 1400); }
    catch { const r = document.createRange(); r.selectNodeContents(cmdTxt); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
  });
  // Loading words: all of them, shuffled, no repeats until the list runs out. Only a hidden slot is ever rewritten.
  const ALL = ${JSON.stringify(ALL_VERBS)}, slots = [...document.querySelectorAll(".term .verb")];
  let deck = [];
  const fill = (slot) => {
    if (!deck.length) { deck = ALL.slice(); for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; } }
    const old = slot.querySelectorAll("b"), word = [...deck.pop() + "…"];
    old[0].before(...word.map((ch, j) => { const b = document.createElement("b"); b.textContent = ch; b.style.setProperty("--k", word.length - 1 - j); return b; }));
    old.forEach((b) => b.remove());
  };
  slots.forEach(fill);
  slots.forEach((slot, i) => slot.addEventListener("animationiteration", (e) => { if (e.target === slot) fill(slots[(i + 1) % slots.length]); }));
  slots.at(-1).addEventListener("animationstart", (e) => { if (e.target === slots.at(-1)) fill(slots[0]); }); // first lap only
  const cp = document.getElementById("cprompt"), cpl = document.getElementById("cplabel");
  cp.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(PROMPT); cp.classList.add("done"); cpl.textContent = "Copied"; }
    catch { cpl.textContent = "Couldn't copy: see CASE.md on GitHub"; }
    setTimeout(() => { cpl.textContent = "Copy the prompt"; cp.classList.remove("done"); }, 2200);
  });
}
</script>
</body>
</html>
`;
fs.mkdirSync(path.join(ROOT, "docs"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "docs", "index.html"), html);
console.log(`docs/index.html: ${html.length} bytes`);
