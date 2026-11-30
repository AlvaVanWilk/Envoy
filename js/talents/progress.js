// Talentbaum: what was reached, counted from the events alone (see
// world/worldstate.js). Nothing here knows the trees.
//
// A talent has ranks. Whoever has done what a rank asks for takes it; the
// app measures nothing, it asks and believes. A rank can be given back, and a
// talent can be marked as a goal, to find it again.
//
// One event of the type `talent`: { talent, was, rang?, an? }
//   rang   the rank the talent has from now on (0: none)
//   ziel   marked as a goal (`an`: false takes the mark away)
// → talents: { [id]: { rang, ziel, tage: { [rank]: the day it was taken } } }

export const emptyTalents = () => ({});

export function applyTalentEvent(talents, e) {
  if (typeof e.talent !== 'string' || !e.talent) return;
  if (e.was === 'rang') {
    const rank = Math.floor(Number(e.rang));
    if (!Number.isFinite(rank) || rank < 0 || rank > 9) return;
    const entry = talents[e.talent] || (talents[e.talent] = { rang: 0, ziel: false, tage: {} });
    // what lies above the new rank is given back with it
    for (const key of Object.keys(entry.tage)) if (Number(key) > rank) delete entry.tage[key];
    for (let r = entry.rang + 1; r <= rank; r += 1) entry.tage[r] = e.d;
    entry.rang = rank;
  } else if (e.was === 'ziel') {
    const entry = talents[e.talent] || (talents[e.talent] = { rang: 0, ziel: false, tage: {} });
    entry.ziel = e.an !== false;
  }
  // (events of earlier drafts of the Talentbaum, with another `was`, are passed over)
}
