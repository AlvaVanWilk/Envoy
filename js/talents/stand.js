// Talentbaum: what every talent is right now, among the others.
//
//   zu         something it builds on is missing
//   offen      it can be taken up
//   arbeit     taken up
//   fertig     done, and kept alive
//   verblasst  done once, but not trained for too long; one session that
//              reaches its Schranke brings it back
//
// Three rules, all of them about staying close to what a person can really do:
//
// Open. A talent is open where the gold reaches it from the trunk: everything
// it builds on in a sport is done, and so is everything below that. A talent
// that several sports share is open as soon as one of them reaches it (an
// „or“), and done it is done everywhere. But in another sport the way only
// goes on from it once that sport's own way up to it is done too.
//
// Kept alive. A session on a talent keeps everything alive it builds on: who
// trains at her level keeps what lies below. The talent itself is kept alive
// by a session that reaches its Schranke.
//
// Fading. What is not kept alive fades, from the tips towards the trunk: a
// talent fades once its time (`halt`) has passed since it was kept alive last,
// and not before everything that builds on it has faded.

import { pathTo } from './tree.js';
import { standOf, ruleOf, dayNumber, dayOfNumber } from './progress.js';

// all: from talentTrees(). talents: world.talente. today: a day key.
// → { byId: Map id → info, missing(id, sportId) }
//   info: { state, fertig, treffer, rule, haltBis, tageNoch, tip, bereit, einheiten }
//   haltBis: the day until which it holds (a day key), for what is done
//   tip: nothing that builds on it is done, it is the top of what was reached
//   bereit: the gold reaches it (for something faded: it is the next to bring back)
export function talentStates(all, talents, today) {
  const now = dayNumber(today);
  const places = new Map();          // id → [{ tree, node }]
  for (const tree of all.trees) {
    for (const node of tree.nodes) {
      if (!places.has(node.id)) places.set(node.id, []);
      places.get(node.id).push({ tree, node });
    }
  }

  const stand = new Map();           // id → standOf
  const alive = new Map();           // id → the day (number) it was kept alive last
  const keep = (id, day) => { if (!alive.has(id) || alive.get(id) < day) alive.set(id, day); };
  for (const [id, entry] of Object.entries(talents)) {
    if (!places.has(id) || !entry.einheiten) continue;
    const st = standOf(entry, today);
    stand.set(id, st);
    if (st.letzte) keep(id, dayNumber(st.letzte));
    const last = entry.einheiten[entry.einheiten.length - 1];
    if (!last) continue;
    // a session keeps everything alive the talent builds on
    for (const { tree, node } of places.get(id)) {
      for (const below of pathTo(node, tree.byId)) if (below !== id) keep(below, dayNumber(last.d));
    }
  }

  const done = (id) => Boolean(stand.get(id)?.fertig);
  const ruleFor = (id) => ruleOf(places.get(id)[0].node);

  // the day (number) until which a done talent holds
  const until = new Map();
  const visiting = new Set();
  const holdsUntil = (id) => {
    if (until.has(id)) return until.get(id);
    if (visiting.has(id)) return -Infinity;
    visiting.add(id);
    let from = alive.get(id) ?? dayNumber(stand.get(id).fertig);
    for (const { node } of places.get(id)) {
      for (const next of node.next) if (done(next.id)) from = Math.max(from, holdsUntil(next.id));
    }
    visiting.delete(id);
    const day = from + ruleFor(id).halt;
    until.set(id, day);
    return day;
  };
  const gold = (id) => done(id) && holdsUntil(id) >= now;

  // gold all the way down to the trunk, in one sport
  const solidMemo = new Map();
  const solid = (tree, node) => {
    const key = `${tree.sport.id}/${node.id}`;
    if (!solidMemo.has(key)) {
      solidMemo.set(key, false);     // (a circle would not be solid)
      solidMemo.set(key, gold(node.id) && node.nach.every((id) => solid(tree, tree.byId.get(id))));
    }
    return solidMemo.get(key);
  };
  const open = (id) => places.get(id).some(({ tree, node }) => node.nach.every((before) => solid(tree, tree.byId.get(before))));

  const byId = new Map();
  for (const id of places.keys()) {
    const entry = talents[id];
    const st = stand.get(id) || { fertig: null, treffer: 0, letzte: null };
    let state;
    if (st.fertig) state = gold(id) ? 'fertig' : 'verblasst';
    else if (entry?.aktiv) state = 'arbeit';
    else state = open(id) ? 'offen' : 'zu';
    byId.set(id, {
      state,
      fertig: st.fertig,
      treffer: st.treffer,
      rule: ruleFor(id),
      haltBis: st.fertig ? dayOfNumber(holdsUntil(id)) : null,
      tageNoch: st.fertig ? holdsUntil(id) - now : null,
      tip: Boolean(st.fertig) && places.get(id).every(({ node }) => node.next.every((next) => !gold(next.id))),
      bereit: open(id),
      einheiten: entry?.einheiten || [],
    });
  }

  return {
    byId,
    // What is missing below a talent in a sport, from the trunk upwards.
    missing(id, sportId) {
      const place = places.get(id).find(({ tree }) => tree.sport.id === sportId) || places.get(id)[0];
      return [...pathTo(place.node, place.tree.byId)]
        .filter((below) => below !== id && !gold(below))
        .map((below) => place.tree.byId.get(below))
        .sort((a, b) => a.tier - b.tier);
    },
  };
}
