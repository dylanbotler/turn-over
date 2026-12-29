import { HOLES, MIDI, LEAD, LONG, STEP, along, heard } from "./tune.js";
import { face, lineY } from "./strip.js";

const $ = (s) => document.querySelector(s);
const root = document.documentElement;
const START = LEAD - 6, END = LONG - 8, TURN = 24;      // mm; one turn is one bar
const SPEED = { false: STEP / 0.2, true: STEP / 0.43 };  // mm a second
let night = false, pos = START, playing = false, turning = false;

$("#flip").innerHTML = face(false) + face(true);

// the comb: fifteen tines, longest for the lowest note
const NS = "http://www.w3.org/2000/svg";
const tines = MIDI.map((_, n) => {
  const g = document.createElementNS(NS, "rect"), long = 6.5 + (14 - n) * 0.42;
  g.setAttribute("x", -long); g.setAttribute("y", lineY(n) - 0.6);
  g.setAttribute("width", long); g.setAttribute("height", 1.2); g.setAttribute("rx", 0.5);
  $("#comb").append(g);
  return g;
});

// ---- sound
let ac, out;
function wake() {
  if (!ac) {
    ac = new AudioContext();
    out = ac.createGain(); out.gain.value = 0.5;
    const room = ac.createConvolver(), wet = ac.createGain(), press = ac.createDynamicsCompressor();
    const len = ac.sampleRate * 1.1, buf = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 4;
    }
    room.buffer = buf; wet.gain.value = 0.16;
    out.connect(press); out.connect(room); room.connect(wet); wet.connect(press); press.connect(ac.destination);
  }
  if (ac.state !== "running") return ac.resume();
}
function pluck(n, when) {
  if (ac.state !== "running") return;
  const f = 440 * 2 ** ((MIDI[n] - 69) / 12), ring = 2.4 - n * 0.08;
  for (const [times, loud, last] of [[1, 0.3, ring], [2.01, 0.07, ring * 0.5], [6.27, 0.045, 0.16]]) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.value = f * times;
    g.gain.setValueAtTime(0, when);
    g.gain.linearRampToValueAtTime(loud, when + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, when + last);
    o.connect(g).connect(out); o.start(when); o.stop(when + last + 0.02);
  }
}
function twang(n) {
  tines[n].animate([{ transform: "translateY(0)", fill: "#ff9d2e" }, { transform: "translateY(-.6px)", offset: 0.12 },
    { transform: "translateY(.45px)", offset: 0.3 }, { transform: "translateY(-.25px)", offset: 0.55 },
    { transform: "translateY(0)" }], { duration: 420 });
}

// ---- moving the card
function show() {
  root.style.setProperty("--pos", pos);
  $("#arm").setAttribute("transform", `rotate(${(pos - START) / TURN * 360 - 50})`);
  const c = $("#crank"), pct = Math.round((pos - START) / (END - START) * 100);
  c.setAttribute("aria-valuenow", pct); c.setAttribute("aria-valuetext", pct + "% of the way through");
}
// by hand: whatever passes the comb sounds, in either direction
function shove(mm) {
  const to = Math.min(END, Math.max(START, pos + mm)), lo = Math.min(pos, to), hi = Math.max(pos, to);
  for (const h of HOLES) if (along(h) > lo && along(h) <= hi) {
    const n = heard(h, night);
    pluck(n, ac.currentTime + 0.005); twang(n);
  }
  pos = to; show();
}
// by itself: timed from the sound clock, a little ahead
// (with nowhere to send sound, that clock never starts, so use the ordinary one and go quietly)
let from, since, queued, shown, quiet = false;
const clock = () => quiet ? performance.now() / 1000 : ac.currentTime;
function go() {
  quiet = ac.state !== "running";
  from = pos; since = clock() + 0.05; queued = pos; shown = pos;
  playing = true; $("#play").textContent = "Stop";
  requestAnimationFrame(tick);
}
function halt() { playing = false; $("#play").textContent = "Play"; }
function tick() {
  if (!playing) return;
  const v = SPEED[night], now = clock();
  const ahead = from + (now + 0.09 - since) * v;
  for (const h of HOLES) if (along(h) > queued && along(h) <= ahead)
    if (!quiet) pluck(heard(h, night), Math.max(now, since + (along(h) - from) / v));
  queued = Math.max(queued, ahead);
  pos = Math.min(END, Math.max(from, from + (now - since) * v));
  for (const h of HOLES) if (along(h) > shown && along(h) <= pos) twang(heard(h, night));
  shown = pos; show();
  if (pos >= END) return halt();
  requestAnimationFrame(tick);
}

$("#play").onclick = async () => {
  if (playing) return halt();
  await Promise.race([wake(), new Promise((ok) => setTimeout(ok, 500))]);
  if (turning || playing) return;
  if (pos >= END) pos = START;
  go();
};
$("#turn").onclick = async () => {
  if (turning) return;
  const on = playing; halt(); turning = true;
  if (pos >= END) { pos = START; show(); }
  night = !night; root.classList.toggle("night", night);
  $("#say").textContent = night ? "Settle down, in F major." : "Up you get, in C major.";
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  setTimeout(() => { turning = false; if (on) go(); }, still ? 60 : 1000);
};

// drag the crank round, or pull the card
let grip = null;
const crank = $("#crank"), card = $("#flip");
const angle = (e) => {
  const b = crank.getBoundingClientRect();
  return Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2);
};
const hold = (el, start, move) => {
  el.addEventListener("pointerdown", (e) => {
    if (turning || e.button) return;
    wake(); halt(); el.setPointerCapture(e.pointerId); grip = start(e); 
  });
  el.addEventListener("pointermove", (e) => { if (grip !== null && el.hasPointerCapture(e.pointerId)) grip = move(e, grip); });
  for (const end of ["pointerup", "pointercancel"]) el.addEventListener(end, () => { grip = null; });
};
hold(crank, angle, (e, was) => {
  const a = angle(e), d = Math.atan2(Math.sin(a - was), Math.cos(a - was));
  shove(d / (2 * Math.PI) * TURN); return a;
});
hold(card, (e) => e.clientX, (e, was) => {
  shove((was - e.clientX) / (card.offsetWidth / LONG)); return e.clientX;
});
crank.addEventListener("keydown", (e) => {
  const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
  if (!d) return;
  e.preventDefault(); wake(); halt(); if (!turning) shove(d * STEP);
});
document.addEventListener("visibilitychange", () => { if (document.hidden) halt(); });
show();
