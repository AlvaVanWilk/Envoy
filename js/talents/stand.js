// Talentbaum: what every talent is right now, among the others.
//
//   zu          something it builds on is missing
//   offen       its first Etappe can be worked at
//   begonnen    it has Etappen, but not all of them
//   gemeistert  it has all its Etappen
//
// A talent is open once everything it builds on has the rank that is asked
// for. A talent several sports share is the same talent everywhere: it opens
// as soon as one of its sports reaches it, and its ranks count in all of them.
//
// A sport shows its Stufen up to the first Prüfung that is not mastered; what
// lies above is hidden. `near` says how far the highest shown Stufe is (the
// share of its talents mastered), so the drawing can hint at what follows.
//
// After a try a talent rests for a day or two; one that is begun and left
// alone for weeks grows cold and is warmed up with its last Etappe (see training.js).

import { readyOn, coldAfter } from './training.js';
import { daysBetween } from '../days.js';

// The day a talent can be tried again, if its last try was too recent; else null.
function restingUntil(node, rang, tries, today) {
  const last = tries[tries.length - 1];
  const next = node.raenge[rang];
  if (!today || !last || !next) return null;
  const goal = node.raenge[Math.min(last.etappe, node.raenge.length) - 1].bedingung;
  const ready = readyOn(node, goal, last.d);
  return ready > today ? ready : null;
}

// Begun, not mastered, and nothing done at it for longer than it keeps.
function isCold(node, rang, max, entry, today) {
  if (!today || rang === 0 || rang >= max || !entry) return false;
  const days = [...Object.values(entry.tage || {}), ...(entry.versuche || []).map((t) => t.d)].filter(Boolean).sort();
  const last = days[days.length - 1];
  return Boolean(last) && daysBetween(last, today) > coldAfter(node);
}

// all: from talentTrees(). talents: world.talente. today: the day it is.
// → { byId: Map id → { state, rang, max, kann, ziel, tage, versuche, ruhtBis, kalt, bestes, getragen, kniff }, shown: Map sportId → { tiers, near }, missing(id, sportId) }
//   kann: the next Etappe can be worked at; ruhtBis: the day it can be tried again, if it rests now
//   kalt: begun, not mastered, and left alone too long: its last Etappe is asked for once more
//   bestes: the most Etappen it ever had; getragen: its title (a Prüfung passed) is worn;
//   kniff: its Kniff (see world/kniffe.js) is carried
export function talentStates(all, talents, today = null) {
  const rankOf = (id) => Math.min(talents[id]?.rang || 0, all.places.get(id)[0].node.raenge.length);
  const unmet = (node) => node.needs.filter((need) => rankOf(need.id) < need.rang);
  const byId = new Map();
  for (const [id, places] of all.places) {
    const max = places[0].node.raenge.length;
    const rang = rankOf(id);
    const open = places.some(({ node }) => unmet(node).length === 0);
    byId.set(id, {
      state: rang >= max ? 'gemeistert' : rang > 0 ? 'begonnen' : open ? 'offen' : 'zu',
      rang,
      max,
      kann: open && rang < max,
      ziel: Boolean(talents[id]?.ziel) && rang < max,
      tage: talents[id]?.tage || {},
      versuche: talents[id]?.versuche || [],
      ruhtBis: restingUntil(places[0].node, rang, talents[id]?.versuche || [], today),
      kalt: isCold(places[0].node, rang, max, talents[id], today),
      bestes: Math.max(talents[id]?.bestes || 0, rang),
      getragen: Boolean(talents[id]?.titel) && rang >= max,
      kniff: Boolean(talents[id]?.kniff) && rang >= max,
    });
  }
  const shown = new Map();
  for (const tree of all.trees) {
    let tiers = 1;
    while (tiers < tree.tiers.length && rankOf(tree.tiers[tiers - 1].exam.id) >= tree.tiers[tiers - 1].exam.raenge.length) tiers += 1;
    const top = tree.nodes.filter((node) => node.stufe === tiers - 1 && node.art !== 'pruefung');
    const near = top.length ? top.filter((node) => rankOf(node.id) >= node.raenge.length).length / top.length : 0;
    shown.set(tree.sport.id, { tiers, near: tree.tiers[tiers - 1].exam ? near : 0 });
  }
  return {
    byId,
    shown,
    // What a talent still waits for in a sport: [{ node, rang }]
    missing(id, sportId) {
      const places = all.places.get(id);
      const place = places.find(({ tree }) => tree.sport.id === sportId) || places[0];
      return unmet(place.node).map((need) => ({ node: need.node, rang: need.rang }));
    },
  };
}
