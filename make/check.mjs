// Would a real box play this, and is each side in its key?
import { HOLES, NAMES, STEP, BAR, BARS, LONG, heard } from "../docs/tune.js";
const bad = [], last = {}, seen = new Set();
for (const h of HOLES) {
  if (!(h.n >= 0 && h.n <= 14)) bad.push(["off the strip", h]);
  if (seen.has(h.t + "/" + h.n)) bad.push(["same hole twice", h]);
  seen.add(h.t + "/" + h.n);
  if (h.n in last && (h.t - last[h.n]) * STEP <= 8) bad.push(["too soon after the last " + NAMES[h.n], h]);
  last[h.n] = h.t;
  if (NAMES[h.n][0] === "D") bad.push(["D in the morning", h]);
  if (NAMES[heard(h, true)][0] === "B") bad.push(["B at night", h]);
}
for (const night of [false, true]) {
  console.log(night ? "\nNIGHT" : "MORNING");
  for (let b = 0; b < BARS; b++) {
    const row = [];
    for (let i = 0; i < BAR; i++)
      row.push(HOLES.filter((h) => h.t === b * BAR + i).map((h) => NAMES[heard(h, night)]).sort().join("+").padEnd(12));
    console.log(String(b + 1).padStart(2), row.join(""));
  }
}
console.log(HOLES.length, "holes,", LONG, "mm long,", bad.length, "problems");
for (const [why, h] of bad) console.log(why, "bar", Math.floor(h.t / BAR) + 1, "quaver", h.t % BAR + 1, "line", h.n);
process.exit(bad.length ? 1 : 0);
