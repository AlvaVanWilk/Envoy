// Talentbaum: the signs on the shields of the talents, 24 x 24, in the manner
// of icons.js and sporticons.js: silhouettes in currentColor, details engraved.
// A talent names its sign (`zeichen`); the emblems of the sports and of the
// four values can be used as signs too.

import { STAT_ICONS } from './icons.js';
import { SPORT_ICONS } from './sporticons.js';

const sign = (body) => `<svg viewBox="0 0 24 24" fill="currentColor">${body}</svg>`;
const eng = (d, width = 1.1) => `<path class="eng" d="${d}" fill="none" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const engFill = (d) => `<path class="eng-fill" d="${d}"/>`;
const line = (d, width = 2.1) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const ring = (cx, cy, r, width = 1.8) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="currentColor" stroke-width="${width}"/>`;
const dot = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}"/>`;
const ground = line('M2.6 21h18.8', 1.1);
const plates = '<rect x="2.4" y="-3.6" width="2.6" height="7.2" rx="0.9"/><rect x="19" y="-3.6" width="2.6" height="7.2" rx="0.9"/>';
// a long bar with its plates, seen from the front, at height y
const bar = (y) => `${line(`M1.6 ${y}h20.8`, 1.4)}<g transform="translate(0 ${y})">${plates}</g>`;
const RACKET = `<g transform="rotate(32 12 12)">${line('M12 1.6c3.2 0 5.3 2.9 5.3 6.7s-2.1 6.5-5.3 6.5s-5.3-2.7-5.3-6.5S8.8 1.6 12 1.6Z', 1.8)}${line('M9.9 2.6v11.4M12 1.8v13M14.1 2.6v11.4M7 6.2h10M6.7 8.6h10.6M7 11h10', 0.75)}${line('M12 14.8v7', 2.7)}</g>`;
// the leaves of a wreath: five up each side
const LEAVES = [[8.2, 19, -80], [5.3, 16, -48], [4.4, 11.9, -16], [5.85, 7.9, 16], [8.8, 5.5, 45]]
  .map(([x, y, turn]) => `<ellipse cx="${x}" cy="${y}" rx="1.35" ry="2.9" transform="rotate(${turn} ${x} ${y})"/>`
    + `<ellipse cx="${24 - x}" cy="${y}" rx="1.35" ry="2.9" transform="rotate(${-turn} ${24 - x} ${y})"/>`).join('');

const SIGNS = {
  // --- the body ---------------------------------------------------------------
  // a plank on straight arms
  stuetz: sign(`${dot(18.9, 8.9, 2.1)}${line('M16.4 11.6L3.8 17.2M16.3 11.8v6.4', 2.2)}${ground}`),
  // the chin over the bar, the elbows low
  zug: sign(`${line('M2.8 7.2h18.4', 1.8)}${dot(12, 4.3, 2.1)}${line('M7.2 7.2l-1.2 5l4-1.8h4l4 1.8l-1.2-5M12 10.4v6l-1.8 5M12 16.4l1.8 5', 2.1)}`),
  // a push-up at its lowest point, the elbow up
  liegestuetz: sign(`${dot(19.6, 13.4, 2.1)}${line('M17 15.2L3.6 18.8M17 15.2l-3-3.4l1.8 7.6', 2.2)}${ground}`),
  // between two bars
  dips: sign(`${dot(12, 4.3, 2.1)}${line('M5.4 13h3.8M14.8 13h3.8', 2.4)}${line('M12 7v8.6l2.8 4.6M12 8.4l-4.2 4.4M12 8.4l4.2 4.4', 2.1)}`),
  // sitting in the air, the legs level
  lsitz: sign(`${dot(7.4, 4.5, 2.1)}${line('M7.4 7.2v7.4h12.6M9.2 9.2l1.4 10.4', 2.2)}${ground}`),
  // hanging, the legs raised
  beinheben: sign(`${line('M3.4 3.2h13.2', 1.8)}${dot(10, 8.1, 2.1)}${line('M7.4 3.2l1.3 7.8h2.6l1.3-7.8M10 11v5.8h9.6', 2.1)}`),
  // standing on the head
  kopfstand: sign(`${dot(12, 18.4, 2.2)}${line('M12 16V2.6M12 14.6l-5 5.8M12 14.6l5 5.8', 2.1)}${ground}`),
  // level at the pole
  flagge: sign(`${line('M5.6 2.2v19.6', 2.2)}${dot(11.4, 7.3, 2)}${line('M5.6 8.2l4 2.8M5.6 14.4l4-3.4M9.6 11h11', 2.2)}`),
  // hanging from the bar on long arms
  hang: sign(`${line('M4.4 3.2h15.2', 1.8)}${dot(12, 8.1, 2.1)}${line('M9.3 3.2l1.4 7.8h2.6l1.4-7.8M12 11v5.6l-1.5 5M12 16.6l1.5 5', 2.1)}`),
  // sitting in a V, legs and arms off the ground
  mitte: sign(`${dot(5.6, 6.5, 2.1)}${line('M7 9.4L12 17.4L19.4 9.6M7.6 10.6l6.4.6', 2.2)}${ground}`),
  // a deep squat, arms forward
  beine: sign(`${dot(9.4, 4.4, 2.1)}${line('M10 7.2L7.4 13.8h6.8l-1.2 6.6M10.2 8l6.2 1', 2.2)}${ground}`),
  // off the ground, arms up
  sprung: sign(`${dot(12, 5.1, 2.1)}${line('M8 3l4 5.4L16 3M12 8.4v5.2M12 13.6l-3.2 2.6l1.6 3.4M12 13.6l3.2 2.6l-1.6 3.4', 2.1)}${line('M7.4 22.2h2.4M14.2 22.2h2.4', 1.2)}`),
  // standing on the hands
  kopfueber: sign(`${dot(12, 17.3, 2.1)}${line('M9.2 20.8l1.5-6.8h2.6l1.5 6.8M12 14V7.6l-1.3-5.2M12 7.6l1.3-5.2', 2.1)}${ground}`),
  // the body held level under the bar
  hebel: sign(`${line('M2.8 3.6h10.4', 1.8)}${dot(4.9, 12.3, 2.1)}${line('M6.4 3.6l1.5 8M9.6 3.6l-1.5 8M7.9 11.8h13', 2.2)}`),
  // the splits
  dehnen: sign(`${dot(12, 5.7, 2.1)}${line('M2.8 18.6l9.2-1l9.2 1M12 17.6V8.8M12 9.8l-4.4-3M12 9.8l4.4-3', 2.2)}${ground}`),
  // the bridge
  bogen: sign(`${line('M4.4 20.4C5.2 9.6 18.8 9.6 19.6 20.4', 2.5)}${dot(8, 16.2, 1.9)}${ground}`),
  // on one leg, arms wide
  balance: sign(`${dot(12, 4.2, 2.1)}${line('M5.4 9h13.2M12 7v6.8v7.6M12 13.8l4.4 2l-3.6 2.2', 2.1)}${ground}`),
  // the breath
  atem: sign(`${line('M3 8.4h9.4a2.5 2.5 0 1 0-2.5-2.5M3 12.4h14a2.8 2.8 0 1 1-2.8 2.8M3 16.4h6.4a2.2 2.2 0 1 1-2.2 2.2', 1.8)}`),
  // sitting still
  ruhe: sign(`${dot(12, 5, 2.2)}${line('M12 8v6.4M12 9.6l-4.8 6M12 9.6l4.8 6', 2.1)}${line('M5 19c2.2-3 4.6-4.2 7-4.2s4.8 1.2 7 4.2', 2.3)}${line('M6.4 21.2h11.2', 1.1)}`),
  // the sun, for what flows
  fluss: sign(`${dot(12, 12, 4.1)}${line('M12 2.4v2.8M12 18.8v2.8M2.4 12h2.8M18.8 12h2.8M5.2 5.2l2 2M16.8 16.8l2 2M18.8 5.2l-2 2M7.2 16.8l-2 2', 1.9)}`),
  // folded forward, the hands at the feet
  beuge: sign(`${line('M16 20.6V9.4', 2.2)}${line('M16 9.4c-4.2-1.6-7.4.6-7.4 4.8', 2.2)}${dot(8.2, 17, 2)}${line('M9.6 13.4l2.2 6.6', 1.7)}${ground}`),
  // on the forearms, the feet coming over to the head
  skorpion: sign(`${dot(8.2, 14.8, 2)}${line('M4.4 20.2h7.2v-4.8', 2.2)}${line('M11.6 15.4c.4-3.6 1.6-6.2 3.4-8.4l-5.8-2.6l-2 5.2', 2.2)}${ground}`),
  // a bird, the wings spread
  vogel: sign(`<path d="M1.8 8.6c4-2 7.4-.6 10.2 3.6c2.8-4.2 6.2-5.6 10.2-3.6c-3.2.6-5.4 2.6-6.6 5.8c-.5 1.3-1.6 2.2-3.6 2.2s-3.1-.9-3.6-2.2C7.2 11.2 5 9.2 1.8 8.6Z"/>${dot(12, 10.4, 1.9)}${line('M11 16.4c-.8 2.4-2.4 4-4.8 5M13 16.4c.8 2.4 2.4 4 4.8 5', 1.4)}`),
  // --- loads --------------------------------------------------------------------
  // a long bar with its plates
  stange: sign(`${line('M1.4 12h21.2', 1.5)}<rect x="3.8" y="5.8" width="2.9" height="12.4" rx="1"/><rect x="7.3" y="8" width="2.2" height="8" rx="0.8"/><rect x="17.3" y="5.8" width="2.9" height="12.4" rx="1"/><rect x="14.5" y="8" width="2.2" height="8" rx="0.8"/>`),
  // a load in each hand
  tragen: sign(`${dot(12, 4.1, 2.1)}${line('M12 6.8v7.4l-2.4 7.2M12 14.2l2.4 7.2M12 8.2l-4.4 1.4v3.2M12 8.2l4.4 1.4v3.2', 2)}<rect x="5.7" y="12.8" width="3.8" height="3.8" rx="0.8"/><rect x="14.5" y="12.8" width="3.8" height="3.8" rx="0.8"/>`),
  // a pack
  rucksack: sign(`${line('M9.4 7.4V5.6a2.6 2.6 0 0 1 5.2 0v1.8', 1.8)}<path d="M9 6.8h6a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3v-8a3 3 0 0 1 3-3Z"/>${eng('M6.4 11.4h11.2', 1)}${eng('M9.4 14.4h5.2v3.4H9.4Z', 1)}`),
  // a squat under the bar
  beugen: sign(`${bar(8.4)}${dot(12, 4.6, 2)}${line('M12 8.4v5M8.4 8.4l1.4 2.6M15.6 8.4l-1.4 2.6M12 13.4l-4.8 1.4l1 6M12 13.4l4.8 1.4l-1 6', 2)}`),
  // the bar lifted from the ground, standing tall
  heben: sign(`${dot(12, 4.2, 2)}${line('M12 6.8v7.2l-2 7.2M12 14l2 7.2M12 8.2l-3.8 1.6v4.6M12 8.2l3.8 1.6v4.6', 2)}${bar(14.6)}`),
  // on the bench, the bar over the chest
  bank: sign(`${line('M3.4 17.2h13.4M5.6 17.4v3.6M14.6 17.4v3.6', 1.6)}${dot(5.8, 14, 1.9)}${line('M8.2 14.8h7.4l3 5.8', 2.1)}${line('M10.4 14.4V8.8', 1.9)}${ring(10.4, 6, 3, 1.9)}${dot(10.4, 6, 1)}`),
  // the bar pressed overhead
  druecken: sign(`${bar(4.6)}${dot(12, 8.6, 2)}${line('M12 11v6.4l-2 4.2M12 17.4l2 4.2M12 11.6L8 9.4V4.8M12 11.6l4-2.2V4.8', 2)}`),
  // a bell swung up in an arc
  schwung: sign(`${dot(6.6, 17, 3.4)}${ring(6.6, 12.2, 1.9, 1.5)}${line('M11.2 15.6c1.4-5 4.4-8 8.6-9', 1.8)}<path d="M21.8 5.2l-5 .2l2.6 4.2Z"/>`),
  // --- the way ------------------------------------------------------------------
  // a milestone
  strecke: sign(`<path d="M7.8 20.8V9.4a4.2 4.2 0 0 1 8.4 0v11.4Z"/>${eng('M10.2 11.2h3.6M10.2 14h3.6M10.2 16.8h3.6', 1.1)}${line('M4.2 21h15.6', 1.3)}`),
  // a stopwatch
  tempo: sign(`${ring(12, 13.6, 6.9, 1.9)}<rect x="10.5" y="2.4" width="3" height="2.8" rx="0.7"/>${line('M12 5.2v1.5M17.5 7.9l1.3-1.3', 1.6)}${line('M12 13.6l3.1-3.5', 1.9)}${dot(12, 13.6, 1.2)}`),
  // a summit with its flag
  gipfel: sign(`<path d="M2.6 20.8L11 7.4l8.8 13.4Z"/>${line('M11 7.6V2.4', 1.4)}<path d="M11 2.2l4.6 1.7L11 5.6Z"/>${eng('M8.2 12.2l2.8 1.8l2.8-2', 1)}<path d="M15.4 20.8l3-4.6l3 4.6Z" opacity="0.75"/>`),
  // an hourglass
  dauer: sign(`${line('M6.6 3h10.8M6.6 21h10.8', 1.9)}<path d="M8 3.4c0 4.4 3.4 5.8 3.4 8.6S8 16.2 8 20.6h8c0-4.4-3.4-5.8-3.4-8.6S16 7.8 16 3.4Z"/>${eng('M9.8 6.4h4.4', 1)}`),
  // a compass
  kompass: sign(`${ring(12, 12, 8.8, 1.8)}<path d="M12 4.8l2.7 7.2L12 19.2L9.3 12Z"/>${engFill('M9.3 12h5.4L12 19.2Z')}`),
  // stairs
  stufe: sign(`${line('M2.8 20.8h4.6v-4.2H12v-4.2h4.6V8.2h4.6', 2.3)}`),
  // a road that winds
  kurve: sign(`${line('M6.2 21.6c0-5.8 11.6-5 11.6-10.4S6.2 7 6.2 2.4', 2.6)}`),
  // a road to the horizon
  weg: sign(`<path d="M3.8 21.4L10.4 10.6h3.2L20.2 21.4Z"/>${eng('M12 12.4v2M12 16.6v2.6', 1.2)}${line('M2.2 10.4h19.6', 1.3)}<path d="M8.4 8.6a3.6 3.6 0 0 1 7.2 0Z"/>${line('M12 2.4v1.3M6.9 4.3l.9.9M17.1 4.3l-.9.9', 1.2)}`),
  // a chain of mountains
  berge: sign(`<path d="M1.4 20.6L7.2 9.6l2.9 4.2L14.6 5.4l8 15.2Z"/>${eng('M12.4 9.6l2.2 2.2l1.6-1.3l1.6 2', 1)}${eng('M5.7 12.6l1.6 1.2l1.3-1', 1)}`),
  // rain
  wetter: sign(`<path d="M7.2 14.6a4.1 4.1 0 0 1-.2-8.2a5.4 5.4 0 0 1 10.4 1.2a3.6 3.6 0 0 1-.4 7Z"/>${line('M8.4 17.4l-1.2 3.6M12.6 17.4l-1.2 3.6M16.8 17.4l-1.2 3.6', 1.7)}`),
  // a tent under the moon
  zelt: sign(`<path d="M2.8 20.6L11 7l8.2 13.6Z"/>${engFill('M11 20.6l-2.6-6.4h5.2Z')}<path d="M19.6 2.6a3.9 3.9 0 1 0 2.2 6.3a3.1 3.1 0 0 1-2.2-6.3Z"/>`),
  // --- wheels and tools -----------------------------------------------------------
  // a wheel
  rad: sign(`${ring(12, 12, 8.5, 2.2)}${dot(12, 12, 1.7)}${line('M12 3.6v16.8M4.7 7.8l14.6 8.4M4.7 16.2l14.6-8.4', 0.9)}`),
  // a wrench
  werkzeug: sign(`${line('M7.6 16.4l7-7', 3.2)}<path d="M14.4 4.4a4.6 4.6 0 1 0 5.2 5.2l-2.9.8l-3.1-3.1Z"/>${dot(6.2, 17.8, 2.9)}${engFill('M5 17.8a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0-2.4 0Z')}`),
  // a bolt of lightning
  blitz: sign(`<path d="M13.8 2L5.4 13.6h5.2l-1.5 8.4l8.5-11.8h-5.3Z"/>`),
  // a heart with its beat
  herz: sign(`<path d="M12 20.8C5.4 16.2 2.8 12.8 2.8 9.2A4.7 4.7 0 0 1 12 7.6a4.7 4.7 0 0 1 9.2 1.6c0 3.6-2.6 7-9.2 11.6Z"/>${eng('M5.4 11.8h3.2l1.6-3.2l2.7 6.2l1.6-3h4', 1.2)}`),
  // --- water ----------------------------------------------------------------------
  welle: sign(`${line('M2 7.6c1.9-1.6 3.6-1.6 5.5 0s3.6 1.6 5.5 0s3.6-1.6 5.5 0c1.2 1 2.4 1.3 3.5.8M2 12.4c1.9-1.6 3.6-1.6 5.5 0s3.6 1.6 5.5 0s3.6-1.6 5.5 0c1.2 1 2.4 1.3 3.5.8M2 17.2c1.9-1.6 3.6-1.6 5.5 0s3.6 1.6 5.5 0s3.6-1.6 5.5 0c1.2 1 2.4 1.3 3.5.8', 1.9)}`),
  // diving below the surface
  tauchen: sign(`${line('M2.4 4.8c1.6-1.3 3.2-1.3 4.8 0s3.2 1.3 4.8 0s3.2-1.3 4.8 0s3.2 1.3 4.8 0', 1.5)}${dot(15.6, 13.7, 2)}${line('M4.6 8.8l5.4 3.4l9.6 8.4', 2.2)}${dot(8, 17.2, 0.95)}${dot(5.8, 19.8, 0.75)}`),
  // on the back, one arm reaching over
  ruecken: sign(`${line('M2.4 18.6c1.6-1.3 3.2-1.3 4.8 0s3.2 1.3 4.8 0s3.2-1.3 4.8 0s3.2 1.3 4.8 0', 1.5)}${dot(6.4, 12.4, 2.1)}${line('M9 13.4h10.6', 2.3)}${line('M10.6 13L15 5.2', 2)}`),
  // seen from above, arms and legs wide
  brust: sign(`${dot(12, 5.2, 2.1)}${line('M12 8v6.8M12 9.4c-3.6-1-6.2.4-7.2 3.8M12 9.4c3.6-1 6.2.4 7.2 3.8M12 14.8l-4.2 2.2l1.4 3.8M12 14.8l4.2 2.2l-1.4 3.8', 2)}`),
  // --- racket and ball ---------------------------------------------------------------
  schlaeger: sign(RACKET),
  // the same, held to the other side
  rueckhand: sign(`<g transform="translate(24 0) scale(-1 1)">${RACKET}</g>`),
  // a target
  ziel: sign(`${ring(12, 12, 8.8, 1.7)}${ring(12, 12, 5.1, 1.7)}${dot(12, 12, 2)}`),
  // the net, and a ball above it
  netz: sign(`${line('M3.2 8.6v12M20.8 8.6v12', 1.9)}${line('M3.2 9.2h17.6', 2.4)}${line('M3.2 13h17.6M3.2 16.8h17.6M7.6 9.2v11.4M12 9.2v11.4M16.4 9.2v11.4', 0.8)}${dot(15.6, 4, 2.2)}`),
  // a ball on its way down into the field
  aufschlag: sign(`${dot(5.8, 5.8, 2.5)}${line('M9 4.6c6.2-1.4 10.4 3.6 11 13.4', 1.7)}<path d="M20 21.6l-2.9-4.3l5.2-.3Z"/>`),
  // there and back
  wechsel: sign(`${line('M3.6 8.4h13', 2.1)}<path d="M21.4 8.4l-5.4 3.4v-6.8Z"/>${line('M20.4 15.6h-13', 2.1)}<path d="M2.6 15.6l5.4-3.4v6.8Z"/>`),
  // --- rope -------------------------------------------------------------------------
  // the rope passing twice
  doppel: sign(`${line('M6.8 8C3.4 12.8 4.4 20.8 12 20.8S20.6 12.8 17.2 8', 1.7)}${line('M9 9.2c-1.9 3-1.2 7.6 3 7.6s4.9-4.6 3-7.6', 1.5)}<rect x="5.3" y="2.2" width="2.7" height="6" rx="1.2" transform="rotate(-16 6.6 5.2)"/><rect x="16" y="2.2" width="2.7" height="6" rx="1.2" transform="rotate(16 17.4 5.2)"/>`),
  // the arms crossed
  kreuz: sign(`${line('M6.2 8.6c1 8 11.6 4.6 11.6 12', 1.8)}${line('M17.8 8.6c-1 8-11.6 4.6-11.6 12', 1.8)}<rect x="4.6" y="2.4" width="2.8" height="6.2" rx="1.2"/><rect x="16.6" y="2.4" width="2.8" height="6.2" rx="1.2"/>`),
  // two notes, for what is set to music
  takt: sign(`<ellipse cx="6.8" cy="18.2" rx="3" ry="2.3" transform="rotate(-20 6.8 18.2)"/><ellipse cx="16.6" cy="16.2" rx="3" ry="2.3" transform="rotate(-20 16.6 16.2)"/>${line('M9.4 17.6V6l9.8-2v11.6', 1.7)}<path d="M9.4 5.4l9.8-2v3.2l-9.8 2Z"/>`),
  // --- board ------------------------------------------------------------------------
  // a ramp
  rampe: sign(`<path d="M2.4 20.8V19c11 0 16-6.4 16.4-15.4h2.8v17.2Z"/>${eng('M18.8 6.2h2.6', 1)}`),
  // a board sliding along a rail
  kante: sign(`${line('M2.4 15.4h19.2', 2.2)}${line('M6 15.6v5.6M18 15.6v5.6', 1.8)}${line('M5 10.6l14-3.2', 2.3)}${dot(8.6, 12.7, 1.4)}${dot(15.8, 11.1, 1.4)}`),
  // a turn
  dreh: sign(`${line('M19.2 13a7.3 7.3 0 1 1-3.2-6', 2.1)}<path d="M18.4 2.4l.4 6l-5.9-.9Z"/>`),
  // --- rock --------------------------------------------------------------------------
  // a hold on the wall
  griff: sign(`<path d="M5.2 13.6c0-4.8 3.4-8.4 7.8-8.4c3.6 0 6 2.6 6 5.8c0 4.2-3.6 8-8.2 8c-3.4 0-5.6-2.2-5.6-5.4Z"/>${eng('M8.6 12.8c.6-2.2 2.4-3.6 4.8-3.6', 1.2)}${engFill('M11.6 14.4a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0-2.6 0Z')}`),
  // a rock
  fels: sign(`<path d="M3 20.8l2.4-9.6l4.8-6.6l5.2 1.8l3.4 6l2.2 8.4Z"/>${eng('M10 5.2l1.4 5.6l-2.6 4.2M15.2 6.8l-1.8 6.6l2.6 3.8', 1.1)}`),
  // rolling off a fall
  fall: sign(`${ring(12, 14.4, 5.7, 2.1)}${dot(10, 12.4, 1.6)}${line('M4.6 6.8c3.6-3.8 10-4 14-.6', 1.7)}<path d="M20.6 2.4l-.2 5.4l-5.2-1.6Z"/>`),
  // footprints
  fuss: sign(`<path d="M7.6 3.2c2 0 3.2 2 3.2 5c0 2-.6 3.2-.5 4.6c.1 1.3.9 1.8.9 2.9c0 1-.8 1.7-2 1.7c-1.7 0-2.6-1.2-2.7-3.1c-.1-1.7-1.1-3.2-1.1-5.9C5.4 5.2 6.1 3.2 7.6 3.2Z"/><path d="M16.2 8.2c1.9 0 3 2 2.8 5c-.1 2-.8 3.1-.8 4.5c0 1.3.7 1.9.6 3c-.1 1-.9 1.6-2.1 1.5c-1.7-.1-2.5-1.4-2.4-3.3c.1-1.7-.7-3.3-.5-5.9c.2-2.6 1-4.8 2.4-4.8Z"/>`),
  // a star, for what is shown
  stern: sign(`<path d="M12 2.4l2.8 6.2l6.7.7l-5 4.6l1.4 6.7L12 17.2l-5.9 3.4l1.4-6.7l-5-4.6l6.7-.7Z"/>`),
  // a cup, for what is won against others or against the clock
  pokal: sign(`<path d="M7.2 3h9.6v5.6a4.8 4.8 0 0 1-9.6 0Z"/>${line('M7.2 4.8H4.2c0 3.2 1.3 4.8 3.6 5.2M16.8 4.8h3c0 3.2-1.3 4.8-3.6 5.2', 1.5)}${line('M12 13.2v4.4', 2.2)}<rect x="7.8" y="17.4" width="8.4" height="3.4" rx="0.9"/>${eng('M9.8 5.4v2.8', 1)}`),
  // a wreath, for a long way gone to its end
  kranz: sign(`${line('M12 21.2C6.4 20.6 3.4 16 4.8 9M12 21.2c5.6-.6 8.6-5.2 7.2-12.2', 1)}${LEAVES}`),
};

// A number as a sign ('zahl-42'): for what is named after its measure.
const NUMBER = /^zahl-(\d{1,3})$/;
const SIZES = [[17, 18.1], [13.6, 16.8], [9.9, 15.5]];        // font size and baseline for one, two, three digits
function numberSign(digits) {
  const [size, base] = SIZES[digits.length - 1];
  return sign(`<text x="12" y="${base}" text-anchor="middle" font-family="Optima, Palatino, 'Palatino Linotype', 'Book Antiqua', Georgia, serif" font-weight="700" font-size="${size}">${digits}</text>`);
}

// The sign of a talent by its name: one of the signs above, a number, the
// emblem of a sport, or the emblem of one of the four values.
export function talentSign(id) {
  const number = NUMBER.exec(id);
  if (number) return numberSign(number[1]);
  return SIGNS[id] || SPORT_ICONS[id] || STAT_ICONS[id] || SIGNS.stern;
}
export const hasSign = (id) => NUMBER.test(id) || Boolean(SIGNS[id] || SPORT_ICONS[id] || STAT_ICONS[id]);
export const SIGN_IDS = Object.keys(SIGNS);
