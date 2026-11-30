// The trees of the Talentbaum: every sport can be built into a tree, the
// talents are complete, and the wording keeps to the rules of the app.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SPORTARTEN, talentTrees } from '../js/talents/sportarten.js';
import { GEMEINSAM } from '../js/talents/gemeinsam.js';
import { KINDS, STAT_IDS, wrapName, LABEL_LINE, buildTree } from '../js/talents/tree.js';
import { validGate, gateText, sessionText, meets, nearness, fieldsOf, zeitText } from '../js/talents/schranke.js';
import { applyTalentEvent, emptyTalents, standOf, ruleOf, dayNumber } from '../js/talents/progress.js';
import { talentStates } from '../js/talents/stand.js';

const { trees, places } = talentTrees();
const exercises = new Set(JSON.parse(readFileSync(new URL('../data/uebungen.json', import.meta.url))).exercises.map((e) => e.name));

// every talent once: the shared ones and the ones of each sport
const own = SPORTARTEN.flatMap((sport) => sport.zweige.flatMap((zweig) => zweig.knoten.filter((k) => !k.teil).map((k) => ({ ...k, wo: sport.id }))));
const shared = Object.entries(GEMEINSAM).map(([id, k]) => ({ ...k, id, wo: 'gemeinsam' }));
const all = [...own, ...shared];

test('every sport has what the tree needs', () => {
  const ids = new Set();
  for (const sport of SPORTARTEN) {
    assert.ok(!ids.has(sport.id), `${sport.id} steht zweimal in der Liste`);
    ids.add(sport.id);
    assert.ok(sport.name && sport.motto, `${sport.id}: Name und Motto`);
    assert.ok(sport.motto.endsWith('.') && !sport.motto.includes('!'), `${sport.id}: Motto`);
    assert.ok(sport.wurzeln.length >= 1 && sport.wurzeln.every((id) => STAT_IDS.includes(id)), `${sport.id}: Wurzeln`);
    assert.ok(sport.zweige.length >= 1, `${sport.id}: Zweige`);
    for (const zweig of sport.zweige) assert.ok(zweig.id && zweig.name && zweig.knoten.length >= 1, `${sport.id}: Zweig ${zweig.id}`);
  }
});

test('ids are unique', () => {
  const seen = new Map();
  for (const k of all) {
    assert.ok(/^[a-z0-9-]+$/.test(k.id), `${k.wo}: „${k.id}“ ist keine einfache Kennung`);
    assert.ok(!seen.has(k.id), `„${k.id}“ steht in ${seen.get(k.id)} und in ${k.wo}`);
    seen.set(k.id, k.wo);
  }
});

test('every talent is complete and has a Schranke in numbers', () => {
  for (const k of all) {
    const where = `${k.wo}: ${k.id}`;
    assert.ok(KINDS[k.art], `${where}: Art „${k.art}“`);
    assert.ok(Array.isArray(k.werte) && k.werte.length >= 1 && k.werte.length <= 3, `${where}: ein bis drei Werte`);
    assert.ok(k.werte.every((id) => STAT_IDS.includes(id)), `${where}: Werte ${k.werte}`);
    assert.equal(new Set(k.werte).size, k.werte.length, `${where}: ein Wert doppelt`);
    assert.ok(k.name && k.text, `${where}: Name und Text`);
    assert.ok(validGate(k.schranke), `${where}: Schranke ${JSON.stringify(k.schranke)}`);
    // it can be said in a few words, and reaching it exactly counts
    const said = gateText(k.schranke, k.zusatz);
    assert.ok(said.length >= 2 && said.length <= 95 && /\d|[A-Z]\d/.test(said), `${where}: „${said}“`);
    assert.ok(meets(k.schranke, k.schranke), `${where}: die Schranke erreicht sich selbst nicht`);
    assert.equal(nearness(k.schranke, k.schranke), 1, `${where}: Nähe`);
    const rule = ruleOf(k);
    assert.ok(rule.mal >= 1 && rule.mal <= 5 && rule.abstand >= 7 && rule.halt >= 28, `${where}: Regel ${JSON.stringify(rule)}`);
    if (k.tageswerk) assert.ok(exercises.has(k.tageswerk), `${where}: „${k.tageswerk}“ ist keine Übung des Tageswerks`);
  }
});

test('names fit under a shield', () => {
  for (const k of all) {
    const lines = wrapName(k.name);
    assert.ok(lines.length <= 2, `${k.wo}: „${k.name}“ braucht ${lines.length} Zeilen`);
    for (const line of lines) assert.ok(line.length <= LABEL_LINE + 3, `${k.wo}: „${line}“ ist zu lang für eine Zeile`);
  }
});

test('the texts are short and promise nothing about health', () => {
  // no medical advice (point 7 of the concept)
  const banned = /\bheil(t|en|sam)\b|\bDiagnose|\bTherapie|\bMedikament|\bKalorien|\babnehmen\b/i;
  for (const k of all) {
    const where = `${k.wo}: ${k.id}`;
    assert.ok(/[.?]$/.test(k.text), `${where}: der Text endet nicht mit einem Punkt`);
    assert.ok(k.text.length <= 200, `${where}: ${k.text.length} Zeichen`);
    assert.ok(!banned.test(k.text), `${where}: „${k.text.match(banned)?.[0]}“`);
    assert.ok(!/\s{2,}|\s[.,]/.test(k.text), `${where}: Leerzeichen`);
    if (k.zusatz) assert.ok(k.zusatz.length <= 70 && !/[.!]$/.test(k.zusatz), `${where}: Zusatz „${k.zusatz}“`);
  }
});

test('every tree stands', () => {
  for (const tree of trees) {
    const id = tree.sport.id;
    for (const node of tree.nodes) {
      // a line always leads upwards
      for (const before of node.nach) assert.ok(tree.byId.get(before).tier < node.tier, `${id}: ${before} → ${node.id}`);
      // nothing is named twice among what a talent builds on
      assert.equal(new Set(node.nach).size, node.nach.length, `${id}: ${node.id} nennt etwas doppelt`);
    }
    // no two talents on the same spot
    for (const a of tree.nodes) {
      for (const b of tree.nodes) {
        if (a !== b && a.tier === b.tier) assert.ok(Math.abs(a.x - b.x) >= 0.99, `${id}: ${a.id} und ${b.id} stehen aufeinander`);
      }
    }
    // a Wipfel of a sport is the top: nothing of its own grows out of it
    for (const node of tree.nodes) {
      if (node.art === 'wipfel' && !node.shared) assert.equal(node.next.length, 0, `${id}: aus dem Wipfel ${node.id} wächst noch ${node.next.map((x) => x.id)}`);
    }
  }
});

test('across all sports nothing builds on itself', () => {
  // what stands before a talent in one sport never stands after it in another
  const below = new Map();
  for (const tree of trees) for (const node of tree.nodes) {
    if (!below.has(node.id)) below.set(node.id, new Set());
    node.nach.forEach((id) => below.get(node.id).add(id));
  }
  const state = new Map();
  const visit = (id, way) => {
    if (state.get(id) === 'done') return;
    assert.notEqual(state.get(id), 'open', `Kreis über mehrere Sportarten: ${[...way, id].join(' → ')}`);
    state.set(id, 'open');
    for (const before of below.get(id)) visit(before, [...way, id]);
    state.set(id, 'done');
  };
  for (const id of below.keys()) visit(id, []);
});

test('a shared talent stands in at least two sports', () => {
  for (const id of Object.keys(GEMEINSAM)) {
    assert.ok((places.get(id) || []).length >= 2, `„${id}“ steht nur in ${(places.get(id) || []).map((p) => p.tree.sport.id).join(', ') || 'keiner Sportart'}`);
  }
});

test('the crown has room for every sport', () => {
  const { crown } = talentTrees();
  let before = 0;
  for (const sector of crown.sectors) {
    assert.ok(sector.from >= before && sector.to > sector.from, `${sector.tree.sport.id}: Sektor`);
    before = sector.to;
    // every talent lies inside the sector of its sport, between trunk and rim
    for (const [id, point] of sector.points) {
      assert.ok(point.angle >= sector.from && point.angle <= sector.to, `${sector.tree.sport.id}: ${id} liegt außerhalb`);
      assert.ok(point.r >= 0 && point.r <= 1, `${sector.tree.sport.id}: ${id} liegt zu weit außen`);
    }
  }
  assert.ok(before <= 360);
});

test('a tree is laid out tidily', () => {
  const sport = {
    id: 'probe', name: 'Probe', motto: 'Nur zum Prüfen.', wurzeln: ['kraft'],
    zweige: [{ id: 'a', name: 'A', knoten: [
      { id: 'wurzel', nach: [] },
      { id: 'links', nach: ['wurzel'] },
      { id: 'rechts', nach: ['wurzel'] },
      { id: 'oben', nach: ['links', 'rechts'] },
      { id: 'hoch', nach: ['wurzel'], stufe: 4 },
    ] }],
  };
  const tree = buildTree(sport, {});
  const at = (id) => tree.byId.get(id);
  assert.deepEqual(['wurzel', 'links', 'rechts', 'oben', 'hoch'].map((id) => at(id).tier), [1, 2, 2, 3, 4]);
  // the root stands in the middle under what grows out of it
  assert.equal(at('wurzel').x, (at('links').x + at('hoch').x) / 2);
  // „oben“ hangs on the first talent it names
  assert.equal(at('oben').x, at('links').x);
  assert.equal(tree.edges.length, 5);
  assert.throws(() => buildTree({ ...sport, zweige: [{ id: 'a', name: 'A', knoten: [{ id: 'x', nach: ['y'] }, { id: 'y', nach: ['x'] }] }] }, {}), /Kreis/);
  assert.throws(() => buildTree({ ...sport, zweige: [{ id: 'a', name: 'A', knoten: [{ id: 'x', nach: ['fehlt'] }] }] }, {}), /nicht gibt/);
});

test('a Schranke is said and compared in numbers', () => {
  assert.equal(gateText({ saetze: 3, wdh: 10 }), '3 × 10');
  assert.equal(gateText({ saetze: 3, wdh: 10, kg: 16 }, 'je Seite'), '3 × 10 mit 16 kg je Seite');
  assert.equal(gateText({ saetze: 3, sek: 30 }), '3 × 30 s');
  assert.equal(gateText({ sek: 60 }), '60 s halten');
  assert.equal(gateText({ wdh: 50 }), '50 am Stück');
  assert.equal(gateText({ wdh: 1 }), '1 Mal');
  assert.equal(gateText({ wdh: 1, kg: 100 }), '1 × 100 kg');
  assert.equal(gateText({ km: 5, zeit: 1800 }), '5 km in 30:00');
  assert.equal(gateText({ km: 21.1, zeit: 7200 }), '21,1 km in 2:00:00');
  assert.equal(gateText({ km: 20, hm: 800 }), '20 km mit 800 Hm');
  assert.equal(gateText({ treffer: 7, von: 10 }), '7 von 10');
  assert.equal(gateText({ grad: '6A', anzahl: 3 }, 'Boulder'), '3 × 6A Boulder');
  assert.equal(gateText({ lk: 1.5 }), 'LK 1,5');
  assert.equal(gateText({ sek: 60, fehler: 1 }, 'mit 12 Elementen'), '60 s mit 12 Elementen, höchstens 1 Fehler');
  assert.equal(gateText({ zeit: 18 }, 'für den Spinnenlauf'), '0:18 für den Spinnenlauf');
  assert.equal(zeitText(10800), '3:00:00');
  assert.equal(sessionText({ saetze: 3, wdh: 10 }, { saetze: 3, wdh: 7 }), '3 × 7');
  assert.deepEqual(fieldsOf({ km: 5, zeit: 1800 }), ['km', 'zeit']);

  // more is better, but for a time, a class and mistakes less is
  assert.ok(meets({ saetze: 3, wdh: 10 }, { saetze: 3, wdh: 12 }));
  assert.ok(!meets({ saetze: 3, wdh: 10 }, { saetze: 2, wdh: 12 }));
  assert.ok(!meets({ saetze: 3, wdh: 10, kg: 16 }, { saetze: 3, wdh: 10, kg: 12 }));
  assert.ok(meets({ km: 5, zeit: 1800 }, { km: 5, zeit: 1795 }));
  assert.ok(!meets({ km: 5, zeit: 1800 }, { km: 5, zeit: 1801 }));
  assert.ok(meets({ lk: 20 }, { lk: 18.5 }) && !meets({ lk: 20 }, { lk: 21 }));
  assert.ok(meets({ grad: '6A', anzahl: 3 }, { grad: '6B', anzahl: 3 }) && !meets({ grad: '6A' }, { grad: '5C' }));
  assert.ok(meets({ sek: 60, fehler: 1 }, { sek: 60, fehler: 0 }) && !meets({ sek: 60, fehler: 1 }, { sek: 60, fehler: 2 }));
  assert.ok(!meets({ saetze: 3, wdh: 10 }, { saetze: 3 }));
  assert.equal(nearness({ saetze: 3, wdh: 10 }, { saetze: 3, wdh: 5 }), 0.5);
  assert.equal(nearness({ km: 5, zeit: 1800 }, { km: 5, zeit: 3600 }), 0.5);
});

// a small world of talents to try the rules on
const talk = (talents, id, was, d, more = {}) => applyTalentEvent(talents, { talent: id, was, d, ...more });
const unit = (talents, id, d, ok, rule = {}) => talk(talents, id, 'einheit', d, { wert: { wdh: ok ? 10 : 5 }, ok, mal: rule.mal || 3, abstand: rule.abstand || 14 });

test('a talent is done once its Schranke is reached often enough, without a long break', () => {
  const talents = emptyTalents();
  talk(talents, 'a', 'arbeit', '2026-01-01');
  unit(talents, 'a', '2026-01-01', false);          // trained, not there yet
  unit(talents, 'a', '2026-01-05', true);
  unit(talents, 'a', '2026-01-05', true);           // one session a day
  assert.equal(talents.a.einheiten.length, 2);
  assert.deepEqual(standOf(talents.a, '2026-01-06'), { fertig: null, treffer: 1, letzte: '2026-01-05' });
  unit(talents, 'a', '2026-01-25', true);           // 20 days later: the count starts again
  assert.equal(standOf(talents.a, '2026-01-25').treffer, 1);
  unit(talents, 'a', '2026-01-30', false);          // a weak day in between does not undo anything
  unit(talents, 'a', '2026-02-03', true);
  assert.equal(standOf(talents.a, '2026-02-03').fertig, null);
  unit(talents, 'a', '2026-02-10', true);
  assert.equal(standOf(talents.a, '2026-02-10').fertig, '2026-02-10');
  talk(talents, 'a', 'zurueck', '2026-02-10');      // taken back: not done any more
  assert.equal(standOf(talents.a, '2026-02-10').fertig, null);
  assert.equal(standOf(talents.a, '2026-03-30').treffer, 0);   // and after a long break nothing counts on

  // who reaches it at the very first try was beyond it already
  const fit = emptyTalents();
  unit(fit, 'b', '2026-01-01', true);
  assert.equal(standOf(fit.b, '2026-01-01').fertig, '2026-01-01');
  // a test counts once
  const test1 = emptyTalents();
  unit(test1, 'c', '2026-01-01', false, { mal: 1 });
  unit(test1, 'c', '2026-01-09', true, { mal: 1 });
  assert.equal(standOf(test1.c, '2026-01-09').fertig, '2026-01-09');
  // events of the version before (5.24) are passed over
  talk(test1, 'c', 'gelungen', '2026-01-10', { noetig: 3 });
  assert.equal(test1.c.einheiten.length, 2);

  assert.deepEqual(ruleOf({ art: 'grundlage', werte: ['kraft'] }), { mal: 3, abstand: 14, halt: 56 });
  assert.deepEqual(ruleOf({ art: 'meilenstein', werte: ['ausdauer'] }), { mal: 1, abstand: 14, halt: 42 });
  assert.equal(ruleOf({ art: 'technik', werte: ['kraft'] }).halt, 112);
  assert.equal(ruleOf({ art: 'wipfel', werte: ['kraft'], koennen: true, mal: 2, halt: 4 }).halt, 28);
  assert.equal(dayNumber('2026-03-01') - dayNumber('2026-02-01'), 28);
});

// two sports that share „geteilt“: in A it stands at the foot, in B on „b1“
const talent = (id, nach, more = {}) => ({ id, name: id, art: 'grundlage', werte: ['kraft'], nach, text: 'T.', schranke: { wdh: 10 }, ...more });
const tiny = () => {
  const shared = { geteilt: { name: 'Geteilt', art: 'grundlage', werte: ['kraft'], text: 'T.', schranke: { wdh: 10 } } };
  const a = buildTree({ id: 'a', name: 'A', zweige: [{ id: 'z', name: 'Z', knoten: [
    { teil: 'geteilt', nach: [] }, talent('a2', ['geteilt']), talent('a3', ['a2']),
  ] }] }, shared);
  const b = buildTree({ id: 'b', name: 'B', zweige: [{ id: 'z', name: 'Z', knoten: [
    talent('b1', []), { teil: 'geteilt', nach: ['b1'] }, talent('b3', ['geteilt']),
  ] }] }, shared);
  return { trees: [a, b] };
};
const stateOf = (all, talents, today) => {
  const { byId } = talentStates(all, talents, today);
  return Object.fromEntries([...byId].map(([id, info]) => [id, info.state]));
};

test('a shared talent opens through any of its sports, but each sport wants its own way done', () => {
  const all = tiny();
  const talents = emptyTalents();
  assert.deepEqual(stateOf(all, talents, '2026-01-01'), { geteilt: 'offen', a2: 'zu', a3: 'zu', b1: 'offen', b3: 'zu' });
  unit(talents, 'geteilt', '2026-01-01', true);     // done through sport A
  const s1 = stateOf(all, talents, '2026-01-02');
  assert.equal(s1.geteilt, 'fertig');
  assert.equal(s1.a2, 'offen');
  assert.equal(s1.b3, 'zu', 'in B fehlt noch, was dort davor steht');
  assert.deepEqual(talentStates(all, talents, '2026-01-02').missing('b3', 'b').map((n) => n.id), ['b1']);
  unit(talents, 'b1', '2026-01-02', true);
  assert.equal(stateOf(all, talents, '2026-01-03').b3, 'offen');
  talk(talents, 'b3', 'arbeit', '2026-01-03');
  assert.equal(stateOf(all, talents, '2026-01-03').b3, 'arbeit');
});

test('what is not kept alive fades from the tip towards the trunk and comes back with one session', () => {
  const all = tiny();
  const talents = emptyTalents();
  unit(talents, 'geteilt', '2026-01-01', true);
  unit(talents, 'a2', '2026-01-02', true);
  unit(talents, 'a3', '2026-01-03', true);
  let now = talentStates(all, talents, '2026-01-04');
  assert.deepEqual([now.byId.get('a3').tip, now.byId.get('a2').tip], [true, false]);
  assert.equal(now.byId.get('a3').tageNoch, 55);
  // 56 days hold for strength: the tip fades first, one step every 56 days
  assert.deepEqual(stateOf(all, talents, '2026-02-28'), { geteilt: 'fertig', a2: 'fertig', a3: 'fertig', b1: 'offen', b3: 'zu' });
  const s1 = stateOf(all, talents, '2026-03-02');
  assert.deepEqual([s1.a3, s1.a2, s1.geteilt], ['verblasst', 'fertig', 'fertig']);
  const s2 = stateOf(all, talents, '2026-05-01');
  assert.deepEqual([s2.a3, s2.a2, s2.geteilt], ['verblasst', 'verblasst', 'fertig']);
  const s3 = stateOf(all, talents, '2026-07-01');
  assert.deepEqual([s3.a3, s3.a2, s3.geteilt], ['verblasst', 'verblasst', 'verblasst']);
  // a session on the tip, even one below its Schranke, keeps alive what lies below it
  unit(talents, 'a3', '2026-07-01', false);
  const s4 = stateOf(all, talents, '2026-07-02');
  assert.deepEqual([s4.a3, s4.a2, s4.geteilt], ['verblasst', 'fertig', 'fertig']);
  // and one that reaches the Schranke brings the tip back
  unit(talents, 'a3', '2026-07-05', true);
  assert.equal(stateOf(all, talents, '2026-07-06').a3, 'fertig');
  // training further up keeps the whole way alive
  now = talentStates(all, talents, '2026-08-20');
  assert.deepEqual(['a3', 'a2', 'geteilt'].map((id) => now.byId.get(id).state), ['fertig', 'fertig', 'fertig']);
});

test('the map shows the whole crown from afar and opens like a fan when near', async () => {
  const { buildScene, makeCamera, setCamera, project, unproject, radiusOf, readZoom } = await import('../js/ui/talentdraw.js');
  const scene = buildScene(talentTrees());
  const cam = Object.assign(makeCamera(scene), { w: 800, h: 600 });
  setCamera(cam);
  // from afar every talent lies inside the frame, around the trunk in the middle
  for (const sport of scene.sports) {
    for (const item of sport.nodes) {
      const [x, y, d] = project(cam, item.theta, radiusOf(cam, item));
      assert.ok(Math.abs(d) <= cam.seam && x > 0 && x < 800 && y > 0 && y < 600, `${sport.id}: ${item.id} liegt außerhalb`);
    }
  }
  // near: what one looks at stands in the middle, and the way back from the screen is the same
  const item = scene.byId.get('yoga').byId.get('kraehe');
  Object.assign(cam, { t: readZoom(cam) });
  setCamera(cam);
  Object.assign(cam, { phi: item.theta, m: radiusOf(cam, item) });
  setCamera(cam);
  const [x, y] = project(cam, item.theta, radiusOf(cam, item));
  assert.ok(Math.abs(x - 400) < 0.01 && Math.abs(y - 300) < 0.01);
  const back = unproject(cam, x + 120, y - 80);
  const [x2, y2] = project(cam, back.theta, back.r);
  assert.ok(Math.abs(x2 - (x + 120)) < 0.01 && Math.abs(y2 - (y - 80)) < 0.01);
  // near, two neighbours on the innermost tier (where they stand closest) have room
  // for their names: about 100 px, a line of a name is at most 16 letters of 11 px
  const pitch = cam.first * cam.k * cam.a * scene.colRad;
  assert.ok(pitch > 95 && pitch < 130, `Abstand ${pitch}`);
  // and the middle of the frame cannot wander past the top of the tallest sport
  Object.assign(cam, { m: 1e6 });
  setCamera(cam);
  assert.equal(cam.m, scene.reach);
});

test('every Zweig has its foot just below what it begins with, every sport its shield above its highest talent', async () => {
  const { buildScene, makeCamera, setCamera, radiusOf, footOf, footOfZweig, tipAt } = await import('../js/ui/talentdraw.js');
  const scene = buildScene(talentTrees());
  const cam = Object.assign(makeCamera(scene), { w: 800, h: 600 });
  let higher = 0;
  for (const t of [0, 0.5, 1]) {
    cam.t = t;
    setCamera(cam);
    for (const sport of scene.sports) {
      for (const zweig of sport.zweige) {
        const where = `${sport.id}/${zweig.id} (t ${t})`;
        // the wood leads to at least one talent
        assert.ok(zweig.roots.length > 0, `${where}: beginnt mit nichts`);
        assert.ok(zweig.roots.every((item) => zweig.nodes.includes(item)), where);
        // the foot lies below everything of the Zweig, and close below its lowest talent
        const foot = footOfZweig(cam, zweig);
        const lowest = Math.min(...zweig.nodes.map((item) => radiusOf(cam, item)));
        assert.ok(foot < lowest && lowest - foot < 40, `${where}: Fuß ${foot}, tiefstes Talent ${lowest}`);
        // never below the ring where the Zweige part; a Zweig that builds on another begins higher up
        assert.ok(foot >= footOf(cam) - 1e-9, where);
        if (t === 1 && foot > footOf(cam) + 1) higher += 1;
      }
      const [theta, r] = tipAt(cam, sport);
      const top = Math.max(...sport.nodes.map((item) => radiusOf(cam, item)));
      assert.ok(r > top, `${sport.id}: Schild ${r}, höchstes Talent ${top}`);
      assert.ok(theta >= sport.from && theta <= sport.to, sport.id);
      // near, it stands right above one of the highest talents
      if (t === 1) assert.ok(sport.nodes.some((item) => item.node.tier === sport.tree.height && Math.abs(item.theta - theta) < 1e-9), sport.id);
    }
  }
  // (many Zweige do build on another one: Marathon on Dauer, Langhantel on the machines)
  assert.ok(higher > 10, `${higher} Zweige beginnen weiter oben`);
});
