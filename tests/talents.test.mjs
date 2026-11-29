// The trees of the Talentbaum: every sport can be built into a tree, the
// talents are complete, and the wording keeps to the rules of the app.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SPORTARTEN, talentTrees } from '../js/talents/sportarten.js';
import { GEMEINSAM } from '../js/talents/gemeinsam.js';
import { KINDS, STAT_IDS, wrapName, LABEL_LINE, buildTree } from '../js/talents/tree.js';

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

test('every talent is complete', () => {
  for (const k of all) {
    const where = `${k.wo}: ${k.id}`;
    assert.ok(KINDS[k.art], `${where}: Art „${k.art}“`);
    assert.ok(Array.isArray(k.werte) && k.werte.length >= 1 && k.werte.length <= 3, `${where}: ein bis drei Werte`);
    assert.ok(k.werte.every((id) => STAT_IDS.includes(id)), `${where}: Werte ${k.werte}`);
    assert.equal(new Set(k.werte).size, k.werte.length, `${where}: ein Wert doppelt`);
    assert.ok(k.name && k.text && k.merkmal, `${where}: Name, Text und Merkmal`);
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

test('the wording keeps calm', () => {
  // no pressure, no coaching, no promises about health
  const banned = /!|\bmusst\b|\bmuss man\b|\bsollst\b|\bunbedingt\b|\bniemals\b|\bSchmerz|\bheil(t|en|sam)\b|\bgesund|\bKalorien|\babnehmen\b|\bFett|\bperfekt|\bdiszipli/i;
  for (const k of all) {
    for (const [what, text, most] of [['Text', k.text, 200], ['Merkmal', k.merkmal, 130]]) {
      const where = `${k.wo}: ${k.id}, ${what}`;
      assert.ok(/[.?]$/.test(text), `${where}: endet nicht mit einem Punkt`);
      assert.ok(text.length <= most, `${where}: ${text.length} Zeichen`);
      assert.ok(!banned.test(text), `${where}: „${text.match(banned)?.[0]}“`);
      assert.ok(!/\s{2,}|\s[.,]/.test(text), `${where}: Leerzeichen`);
    }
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
