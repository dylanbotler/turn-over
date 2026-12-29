// Draws one face of the strip as SVG, in millimetres, leading end on the left.
import { HOLES, LONG, WIDE, EDGE, GAP, HOLE, LEAD, STEP, BAR, BARS, along, heard } from "./tune.js";
export const TITLE = { false: ["Up you", "get"], true: ["Settle", "down"] };
export const lineY = (n) => EDGE + (14 - n) * GAP;
const r = HOLE / 2, SNIP = 5;
const circle = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const at = (h, night) => [along(h), lineY(heard(h, night))];
export const outline = `M${SNIP} 0H${LONG}V${WIDE}H${SNIP}L0 ${WIDE - SNIP}V${SNIP}Z`;
// the notes to listen for: the quick tune by day, the slow one by night
export const isTune = (h, night) => h.voice === (night ? "low" : "high");
export const rings = (night) => HOLES.filter((h) => isTune(h, night)).map((h) => circle(...at(h, night), 1.3)).join("");
export const dots = (night) => HOLES.map((h) => circle(...at(h, night), r)).join("");
export function rules() {
  let d = "";
  for (let n = 0; n < 15; n++) d += `M${LEAD - 6} ${lineY(n)}H${LONG - 14}`;
  let bars = "";
  for (let b = 0; b <= BARS; b++) {
    const x = LEAD + b * BAR * STEP - STEP / 2;
    bars += `M${x} ${EDGE}V${WIDE - EDGE}`;
  }
  return { lines: d, bars };
}
export function face(night) {
  const id = night ? "night" : "day", ink = night ? "#2b49b8" : "#e8432e";
  const card = outline + dots(night), { lines, bars } = rules();
  return `<svg class="face ${id}" viewBox="0 0 ${LONG} ${WIDE}" aria-hidden="true">
<clipPath id="cut-${id}"><path d="${card}" clip-rule="evenodd"/></clipPath>
<g clip-path="url(#cut-${id})"><path d="${outline}" fill="${night ? "#f3e8d2" : "#fff6e2"}"/>
<path d="${lines}" stroke="#d9c8a6" stroke-width=".22"/><path d="${bars}" stroke="#d9c8a6" stroke-width=".4"/>
<path d="${rings(night)}" fill="none" stroke="${ink}" stroke-width=".75"/>
<text x="5" y="19" fill="${ink}">${TITLE[night][0]}</text><text x="5" y="26.5" fill="${ink}">${TITLE[night][1]}</text></g></svg>`;
}
