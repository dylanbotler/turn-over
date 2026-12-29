// One strip, two tunes. Lines are numbered 0 (low C) to 14 (high C), as the
// morning side hears them. Turned over, line n plays as line 14 - n.
export const NAMES = ["C4","D4","E4","F4","G4","A4","B4","C5","D5","E5","F5","G5","A5","B5","C6"];
export const MIDI = [60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79, 81, 83, 84];
export const STEP = 4;        // mm of card for each quaver
export const BAR = 6;         // quavers in a bar
export const WIDE = 41, EDGE = 6.5, GAP = 2, HOLE = 2;  // mm
export const LEAD = 48, TAIL = 26;                      // blank card, mm

// Each bar is six quavers. "." is a rest, "+" joins notes struck together.
// high: the morning's tune, which rocks underneath at night.
const high = [
  "7 9 11 14 . 11", "12 14 . 12 . 9", "11 13 . 11 . 9", "10 12 . 14 13 12",
  "7 9 11 14 . 11", "12 14 . 12 . 9", "10 12 14 . 12 10", "9 11 . 7 . .",
  "14 12 10 . 12 14", "10 12 . 14 . 12", "11 9 7 . 9 11", "14 . 11 9 . 11",
  "13 . 11 9 . 11", "12 14 . 12 . 9", "10 12 14 13 12 .", "7+9+11 . . 14 . .",
];
// low: the morning's bass, which is the lullaby at night.
const low = [
  "2 . 3 4 . .", "7 . . 5 . .", "4 . 5 6 . .", "5 . . 3 . .",
  "2 . 3 4 . .", "0 . . 2 . .", "3 . 4 5 . .", "4 . . 0 . .",
  "3 . . 5 . .", "3 . 2 3 . .", "2 . . 4 . .", "0 . . . . .",
  "4 . 3 2 . .", "0 . 2 5 . .", "3 . 4 5 . .", "4 . . 0 . .",
];
const read = (bars, voice) => bars.flatMap((bar, b) =>
  bar.split(" ").flatMap((s, i) => s === "." ? [] :
    s.split("+").map((n) => ({ t: b * BAR + i, n: +n, voice }))));

export const HOLES = [...read(high, "high"), ...read(low, "low")]
  .sort((a, b) => a.t - b.t || a.n - b.n);
export const BARS = high.length;
export const LONG = LEAD + BARS * BAR * STEP + TAIL;
export const along = (h) => LEAD + h.t * STEP;       // mm from the leading end
export const heard = (h, night) => night ? 14 - h.n : h.n;
