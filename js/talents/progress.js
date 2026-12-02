// Talentbaum: what was reached, counted from the events alone (see
// world/worldstate.js). Nothing here knows the trees.
//
// A talent has Etappen (`rang`: how many are taken). After training one
// enters what one did (a `versuch`); when it reaches the goal of the next
// Etappe, that one is taken. The app measures nothing, it asks and believes.
// An Etappe can be given back, and a talent can be marked as a goal. The title
// a Prüfung brings can be worn (one at a time), and the Kniff a big talent
// brings can be carried (KNIFF_SLOTS at a time, see world/kniffe.js).
// A talent left alone grows cold (see training.js): a warm-up try at its last
// Etappe that falls short sets it to what was really done (`auf`). The days
// an Etappe was first taken stay, and so does the best it ever had.
//
// One event of the type `talent`: { talent, was, rang?, an?, etappe?, wert?, ok?, warm?, auf? }
//   rang     the Etappe the talent has from now on (0: none)
//   ziel     marked as a goal (`an`: false takes the mark away)
//   titel    the title of this Prüfung is worn (`an`: false takes it off)
//   kniff    the Kniff of this talent is carried (`an`: false puts it down);
//            one more than KNIFF_SLOTS is not taken up. Giving back an Etappe
//            of a mastered talent puts its Kniff down.
//   versuch  a try at Etappe `etappe`: what was done (`wert`, in the numbers
//            of its goal), and whether it reached it (`ok`); `warm`: a
//            warm-up, `auf`: the Etappe it stands at after one that fell short
// → talents: { [id]: { rang, bestes, ziel, titel?, kniff?, tage: { [Etappe]: the day it was first taken },
//              versuche: [{ d, etappe, wert, ok }] (the last ones) } }

import { KNIFF_SLOTS } from '../world/kniffe.js';

export const emptyTalents = () => ({});

const KEEP = 40;      // tries kept per talent
const entryOf = (talents, id) => talents[id] || (talents[id] = { rang: 0, bestes: 0, ziel: false, tage: {}, versuche: [] });

export function applyTalentEvent(talents, e) {
  if (typeof e.talent !== 'string' || !e.talent) return;
  if (e.was === 'rang') {
    const rank = Math.floor(Number(e.rang));
    if (!Number.isFinite(rank) || rank < 0 || rank > 9) return;
    const entry = entryOf(talents, e.talent);
    if (rank < entry.rang && entry.kniff) entry.kniff = false;
    // what lies above the new rank is given back with it
    for (const key of Object.keys(entry.tage)) if (Number(key) > rank) delete entry.tage[key];
    for (let r = entry.rang + 1; r <= rank; r += 1) entry.tage[r] = e.d;
    entry.rang = rank;
    entry.bestes = rank;
  } else if (e.was === 'kniff') {
    const on = e.an !== false;
    const carried = Object.entries(talents).filter(([id, entry]) => entry.kniff && id !== e.talent).length;
    if (!on || carried < KNIFF_SLOTS) entryOf(talents, e.talent).kniff = on;
  } else if (e.was === 'titel') {
    for (const entry of Object.values(talents)) entry.titel = false;
    entryOf(talents, e.talent).titel = e.an !== false;
  } else if (e.was === 'ziel') {
    entryOf(talents, e.talent).ziel = e.an !== false;
  } else if (e.was === 'versuch') {
    const etappe = Math.floor(Number(e.etappe));
    if (!Number.isFinite(etappe) || etappe < 1 || etappe > 9 || !e.wert || typeof e.wert !== 'object') return;
    const entry = entryOf(talents, e.talent);
    entry.versuche.push({ d: e.d, etappe, wert: e.wert, ok: Boolean(e.ok) });
    if (entry.versuche.length > KEEP) entry.versuche.shift();
    if (e.ok && etappe > entry.rang) {
      for (let r = entry.rang + 1; r <= etappe; r += 1) if (!entry.tage[r]) entry.tage[r] = e.d;
      entry.rang = etappe;
      entry.bestes = Math.max(entry.bestes, etappe);
    } else if (e.warm && !e.ok) {
      const at = Math.floor(Number(e.auf));
      if (Number.isFinite(at) && at >= 0 && at < entry.rang) entry.rang = at;
    }
  }
  // (events of earlier drafts of the Talentbaum, with another `was`, are passed over)
}
