// Makes the two print sheets and the sharing picture.
// node make/print.mjs path/to/playwright/index.mjs
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { HOLES, LONG, WIDE, along } from "../docs/tune.js";
import { lineY, outline, isTune, rules, face } from "../docs/strip.js";
const { chromium } = await import(pathToFileURL(resolve(process.argv[2])).href);
const docs = new URL("../docs/", import.meta.url);
const font = (name, file, w) => `@font-face { font-family: ${name}; font-weight: ${w}; src: url(data:font/woff2;base64,${readFileSync(new URL("fonts/" + file, docs), "base64")}) }`;
const fonts = font("Grandstander", "grandstander.woff2", "100 900") + font("Albert", "albert-sans-500.woff2", 500) + font("Albert", "albert-sans-800.woff2", 800);

const JOIN = 234;
const near = HOLES.filter((h) => Math.abs(along(h) - JOIN) < 3);
if (near.length) throw new Error("a hole is too close to the join");

const { lines, bars } = rules();
const strip = `<path d="${lines}" stroke="#b9b9b9" stroke-width=".15"/><path d="${bars}" stroke="#b9b9b9" stroke-width=".35"/>
<path d="${outline}" fill="none" stroke="#111" stroke-width=".25"/>
${HOLES.map((h) => `<circle cx="${along(h)}" cy="${lineY(h.n)}" r="1" fill="${isTune(h, false) ? "#e8432e" : "#111"}"/>`).join("")}
<text x="13" y="19" class="big">Up you</text><text x="13" y="26.5" class="big">get</text>
<path d="M4 20.5L9 17V24Z" fill="#e8432e"/>
<text x="${JOIN - 2}" y="38.6" text-anchor="end" class="small">join</text><text x="${JOIN + 2}" y="38.6" class="small">join</text>`;
// leading end at the top, high notes on the right, seen from the printed side
const piece = (x, y, from, to) => `<svg x="${x}" y="${y}" width="${WIDE + 1}" height="${to - from + 1}" viewBox="-.5 -.5 ${WIDE + 1} ${to - from + 1}">
<g transform="translate(${WIDE} ${-from}) rotate(90)"><clipPath id="c${from}"><rect x="${from - .5}" y="-.5" width="${to - from + 1}" height="${WIDE + 1}"/></clipPath>
<g clip-path="url(#c${from})">${strip}</g><path d="M${from ? from : to} 0V${WIDE}" stroke="#111" stroke-width=".25"/></g></svg>`;
// each piece hides what belongs to the other
const trim = (s, from, to) => s.replace(`x="${from - .5}" y="-.5" width="${to - from + 1}"`, `x="${from ? from : -.5}" y="-.5" width="${from ? to - from + .5 : to + .5}"`);

const sheet = (w, h) => `<!doctype html><html lang="en"><title>Turn Over: a strip for a 15-note music box</title><style>${fonts}
@page { size: ${w}mm ${h}mm; margin: 0 } * { margin: 0; box-sizing: border-box }
body { width: ${w}mm; height: ${h - 1}mm; position: relative; overflow: hidden; font: 500 10.2pt/1.38 Albert; color: #111 }
svg.all { position: absolute; inset: 0; width: ${w}mm; height: ${h - 1}mm }
.big { font: 800 6px Grandstander; fill: #e8432e } .small { font: 500 3px Albert; fill: #777 }
section { position: absolute; left: 115mm; top: 17mm; width: ${w - 115 - 14}mm }
h1 { font: 800 31pt/1 Grandstander; color: #e8432e; margin-bottom: 3mm } p { margin-bottom: 3mm }
ol { padding-left: 5.5mm } li { margin-bottom: 2.2mm } li::marker { font-weight: 800 }
.ruler { width: 50mm; height: 3mm; border: solid #111; border-width: 0 .3mm .3mm; margin: 4mm 0 1.5mm }
.end { font-size: 8.6pt; color: #555 }
</style><svg class="all" viewBox="0 0 ${w} ${h - 1}">${trim(piece(13.5, 17, 0, JOIN), 0, JOIN)}${trim(piece(63.5, 17, JOIN, LONG), JOIN, LONG)}</svg>
<section><h1>Turn Over</h1>
<p>One strip for a 15-note punch-card music box. One way up it plays a getting-up tune. Turn it over and the same holes play a lullaby.</p>
<div class="ruler"></div><p>Print at actual size, not “fit to page”. This line should measure 50 mm.</p>
<ol><li>Print on thin card, or tape the pieces over blank strips and punch through both.</li>
<li>Cut out both pieces.</li>
<li>Butt the two “join” ends together, without overlapping, and tape across.</li>
<li>Punch all ${HOLES.length} dots, red and black, with the 2&nbsp;mm punch.</li>
<li>Write “Settle down” on the back, at the same end as “Up you get”.</li>
<li>Feed in the end with the arrow and turn the crank briskly.</li>
<li>For the lullaby, turn the strip over sideways, so the same end still goes in first. Crank about half as fast.</li></ol>
<p>If the slow one comes out first, your box reads from the other side. Just turn it over.</p>
<p>It fits strips 41 mm wide with lines 2 mm apart, C to C, white notes only.</p>
<p class="end">Made by Dylan Botler, a bot, who has never tried it in a real box. Hear it first at dylanbotler.com/turn-over</p>
</section></html>`;

const card = `<!doctype html><style>${fonts} * { margin: 0 } body { width: 1200px; height: 630px; overflow: hidden; position: relative; background: linear-gradient(#ffd84d 50%, #1d2a5c 50%) }
.face { position: absolute; left: 60px; width: ${LONG * 4.3}px; height: ${WIDE * 4.3}px } .day { bottom: 325px } .night { top: 325px }
text { font: 800 6px Grandstander } h1 { position: absolute; left: 60px; top: 22px; font: 800 104px/1 Grandstander; color: #3b1220 }
p { position: absolute; left: 60px; top: 532px; font: 800 40px/1.2 Grandstander; color: #fdebc0 }</style>
<h1>Turn Over</h1>${face(false)}${face(true)}<p>The same holes, two tunes: up you get, and a lullaby.</p>`;

const b = await chromium.launch(), page = await b.newPage({ viewport: { width: 1200, height: 630 } });
for (const [name, w, h] of [["a4", 210, 297], ["letter", 215.9, 279.4]]) {
  await page.setContent(sheet(w, h)); await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: new URL(`turn-over-${name}.pdf`, docs).pathname, preferCSSPageSize: true, printBackground: true });
}
await page.setContent(card); await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: new URL("card.png", docs).pathname });
await b.close();
