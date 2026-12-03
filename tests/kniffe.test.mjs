// Kniffe and Wege: what the Talentbaum brings into the world (a draft, test copy only).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildCatalog } from '../js/catalog.js';
import { KNIFFE, KNIFF_SLOTS, wornKniffe } from '../js/world/kniffe.js';
import { WEGE, withWege } from '../js/world/wege.js';
import { effects, clothingEffects, fighter } from '../js/world/hero.js';
import { fight } from '../js/world/combat.js';
import { seededRandom } from '../js/world/rng.js';
import { conditionMet, placeUnlocked, describeCondition } from '../js/world/quests.js';
import { applyTalentEvent, emptyTalents } from '../js/talents/progress.js';
import { talentTrees } from '../js/talents/sportarten.js';
import { initialWorld } from '../js/world/worldstate.js';

const read = (f) => JSON.parse(readFileSync(new URL(`../data/${f}`, import.meta.url)));
const welt = read('welt.json');
const catalog = buildCatalog(read('uebungen.json'), read('ausruestung.json'), withWege(welt));
const all = talentTrees();
const statsAt = (level) => Object.fromEntries(['kraft', 'ausdauer', 'beweglichkeit', 'gelassenheit']
  .map((id) => [id, { level, xp: 0, maxLevel: level, missed: 0 }]));
const D = '2026-12-02';

// A world whose talents are mastered and carried as given.
function worldWith(carried, mastered = carried) {
  const world = initialWorld(catalog, 0, statsAt(10));
  for (const id of mastered) {
    const max = all.places.get(id)[0].node.raenge.length;
    applyTalentEvent(world.talente, { talent: id, was: 'rang', rang: max, d: D });
  }
  for (const id of carried) applyTalentEvent(world.talente, { talent: id, was: 'kniff', an: true, d: D });
  return world;
}

test('every Kniff belongs to a big talent or a masterpiece and says what it does', () => {
  for (const [id, kniff] of Object.entries(KNIFFE)) {
    const places = all.places.get(id);
    assert.ok(places, `${id}: kein Talent`);
    assert.ok(['gross', 'meister'].includes(places[0].node.art), `${id}: weder groß noch Meisterstück`);
    assert.ok(kniff.name && kniff.text && kniff.wirkt, id);
    assert.ok(Boolean(kniff.wirkung) !== Boolean(kniff.kunst), `${id}: Zahlen oder eine eigene Bewegung`);
    for (const key of Object.keys(kniff.wirkung || {})) {
      assert.ok(['schaden', 'treffer', 'ausweichen', 'beruhigen', 'reise', 'erholung', 'glueck'].includes(key), `${id}: ${key}`);
    }
  }
  // every branch: every big talent and masterpiece has one, and the moves are not all the same
  for (const tree of all.trees) {
    for (const node of tree.nodes.filter((n) => n.art === 'gross' || n.art === 'meister')) assert.ok(KNIFFE[node.id], `${tree.sport.id}: ${node.id}`);
  }
  const moves = new Set(Object.values(KNIFFE).map((k) => k.kunst).filter(Boolean));
  assert.equal(moves.size, 6);
  assert.equal(new Set(Object.values(KNIFFE).map((k) => k.name)).size, Object.keys(KNIFFE).length, 'jeder Name nur einmal');
});

test('three Kniffe are carried at most; giving back an Etappe puts one down', () => {
  const world = worldWith(['bo-grade1', 'bo-grade2', 'bo-fels', 'bo-8a']);
  assert.equal(KNIFF_SLOTS, 3);
  assert.deepEqual(wornKniffe(world).map((k) => k.id).sort(), ['bo-fels', 'bo-grade1', 'bo-grade2']);
  applyTalentEvent(world.talente, { talent: 'bo-fels', was: 'kniff', an: false, d: D });
  applyTalentEvent(world.talente, { talent: 'bo-8a', was: 'kniff', an: true, d: D });
  assert.ok(wornKniffe(world).some((k) => k.id === 'bo-8a'));
  applyTalentEvent(world.talente, { talent: 'bo-8a', was: 'rang', rang: 1, d: D });
  assert.ok(!wornKniffe(world).some((k) => k.id === 'bo-8a'));
});

test('a Kniff acts in the world, never on a stat, and not as clothing', () => {
  const world = worldWith(['bo-8a', 'bo-fels', 'bo-grade2']);
  const fx = effects(world, catalog);
  assert.equal(fx.schaden, 3);
  assert.equal(fx.treffer, 10);
  assert.equal(fx.reise, -1);
  assert.equal(fx.glueck, 8);
  assert.deepEqual(fx.kunst, [{ kunst: 'ersterSchlag', name: 'Toter Punkt' }]);
  assert.equal(clothingEffects(world, catalog).schaden, 0);
  const stats = statsAt(10);
  const before = JSON.stringify(stats);
  fighter(stats, fx, { gewandtheit: 1, stufe: 1, calmable: true });
  assert.equal(JSON.stringify(stats), before);
});

test('the moves of the Kniffe in a fight', () => {
  const spirit = { leben: 60, kraft: 4, gewandtheit: 10, stufe: 10, calmable: false };
  const base = fighter(statsAt(10), effects(initialWorld(catalog, 0, statsAt(10)), catalog), spirit);
  const withArt = (kunst) => ({ ...base, arts: [{ kunst, name: kunst }] });
  // without a move, a fight goes as it always went (same dice, same rounds)
  const plain = fight(base, spirit, seededRandom('k'));
  assert.deepEqual(fight({ ...base, arts: [] }, spirit, seededRandom('k')), plain);
  for (let i = 0; i < 30; i += 1) {
    // the first blow hits for sure, twice as hard
    const first = fight(withArt('ersterSchlag'), spirit, seededRandom(`a${i}`)).rounds[0];
    assert.ok(first.hit >= 2 * base.damage && first.kniff === 'ersterSchlag');
    // once a fight he stays standing at 1 where he would fall
    const weak = { ...withArt('standhalten'), life: 3 };
    const r = fight(weak, { ...spirit, kraft: 9 }, seededRandom(`b${i}`));
    const saved = r.rounds.filter((x) => x.kniff === 'standhalten');
    assert.ok(saved.length <= 1);
    if (saved.length === 1) assert.equal(saved[0].heroLife, 1);
  }
  // holding on: some rounds the spirit cannot strike back, never after a miss
  const held = Array.from({ length: 40 }, (_, i) => fight(withArt('festhalten'), spirit, seededRandom(`c${i}`)).rounds).flat();
  assert.ok(held.some((x) => x.held));
  assert.ok(held.filter((x) => x.held).every((x) => x.hit > 0 && x.taken === 0));
  // learning: a miss raises the chance to hit
  const hard = { ...withArt('lernen'), hit: 0.15 };
  const learned = Array.from({ length: 40 }, (_, i) => fight(hard, spirit, seededRandom(`d${i}`)).rounds.filter((x) => x.hit > 0).length);
  const unlearned = Array.from({ length: 40 }, (_, i) => fight({ ...hard, arts: [] }, spirit, seededRandom(`d${i}`)).rounds.filter((x) => x.hit > 0).length);
  assert.ok(learned.reduce((a, b) => a + b) > unlearned.reduce((a, b) => a + b));
});

test('the Wege: places that open with a Prüfung, through more than one sport', () => {
  const ids = new Set(welt.places.map((p) => p.id));
  const quests = new Set(welt.quests.map((q) => q.id));
  for (const place of WEGE.places) {
    assert.ok(!ids.has(place.id), `${place.id}: gibt es schon`);
    assert.ok(place.x > 5 && place.x < 95 && place.y > 5 && place.y < 95, `${place.id}: auf der Karte`);
    for (const m of place.monsters) assert.ok(catalog.monsterById.get(m), `${place.id}: ${m}`);
    const talent = place.unlock.find((c) => c.type === 'talent');
    assert.ok(talent && talent.ids.length >= 2, `${place.id}: über mehr als eine Sportart`);
    for (const id of talent.ids) assert.equal(all.places.get(id)?.[0].node.art, 'pruefung', `${place.id}: ${id}`);
    assert.ok(WEGE.quests.some((q) => q.place === place.id), `${place.id}: ohne Quest`);
  }
  for (const q of WEGE.quests) {
    assert.ok(!quests.has(q.id), q.id);
    assert.ok(WEGE.places.some((p) => p.id === q.place), q.id);
    for (const m of q.monsters) assert.ok(catalog.monsterById.get(m), `${q.id}: ${m}`);
  }
  // every Prüfung opens at least one place
  for (const tree of all.trees) {
    for (const tier of tree.tiers.filter((t) => t.exam)) {
      assert.ok(WEGE.places.some((p) => p.unlock.some((c) => c.type === 'talent' && c.ids.includes(tier.exam.id))), tier.exam.id);
    }
  }
  // no two places on top of each other
  const every = [...welt.places, ...WEGE.places];
  for (const a of WEGE.places) {
    for (const b of every.filter((x) => x !== a)) assert.ok(Math.hypot((a.x - b.x) * 1.5, a.y - b.y) > 5, `${a.id} und ${b.id}`);
  }
  // closed until one of the Prüfungen is passed, whichever sport
  const ctx = (world) => ({ catalog, world, stats: statsAt(10), totals: {} });
  const wand = catalog.placeById.get('steilwand');
  assert.equal(placeUnlocked(wand, ctx(initialWorld(catalog, 0, statsAt(10)))), false);
  assert.match(describeCondition(wand.unlock[0], ctx(initialWorld(catalog, 0, statsAt(10)))), /Bouldern oder in Calisthenics/);
  for (const exam of ['bo-p1', 'cali-p1']) {
    const world = initialWorld(catalog, 0, statsAt(10));
    applyTalentEvent(world.talente, { talent: exam, was: 'versuch', etappe: 1, wert: {}, ok: true, d: D });
    assert.ok(placeUnlocked(wand, ctx(world)), exam);
    assert.ok(conditionMet(wand.unlock[0], ctx(world)));
  }
  // without the Wege (the real copy), nothing of them is there
  const plain = buildCatalog(read('uebungen.json'), read('ausruestung.json'), welt);
  assert.equal(plain.placeById.get('steilwand'), undefined);
});

test('the quests of the Wege run like any other, the Kniffe acting in their fights', async () => {
  const { runQuest } = await import('../js/world/run.js');
  const world = worldWith(['bo-grade2']);
  const base = { catalog, world, stats: statsAt(10), statsAtDayStart: statsAt(10), fx: effects(world, catalog), totals: {}, day: D };
  for (const quest of WEGE.quests) {
    const out = runQuest(catalog.questById.get(quest.id), base, `w-${quest.id}`);
    assert.ok(out.reward.splitter + out.reward.stein > 0, quest.id);
    for (const f of out.fights || []) if (!f.rounds[0].calm) assert.equal(f.rounds[0].kniff, 'Toter Punkt', quest.id);
  }
});

test('Konter and Zweiter Atem in a fight', () => {
  const spirit = { leben: 80, kraft: 6, gewandtheit: 10, stufe: 10, calmable: false };
  const base = fighter(statsAt(10), effects(initialWorld(catalog, 0, statsAt(10)), catalog), spirit);
  const withArt = (kunst, more = {}) => ({ ...base, ...more, arts: [{ kunst, name: kunst }] });
  let counters = 0;
  let breaths = 0;
  for (let i = 0; i < 40; i += 1) {
    const plain = fight({ ...base, dodge: 0.5 }, spirit, seededRandom(`e${i}`)).rounds;
    const countered = fight(withArt('konter', { dodge: 0.5 }), spirit, seededRandom(`e${i}`)).rounds;
    countered.forEach((r, j) => {
      if (r.kniff === 'konter') { counters += 1; assert.ok(countered[j - 1].dodged && r.hit > plain[j].hit); }
    });
    const breathed = fight(withArt('durchatmen'), { ...spirit, kraft: 9 }, seededRandom(`f${i}`)).rounds.filter((r) => r.kniff === 'durchatmen');
    assert.ok(breathed.length <= 1);
    breaths += breathed.length;
  }
  assert.ok(counters > 0 && breaths > 0, `${counters} ${breaths}`);
});

test('every place of the Wege has a spirit of its own, with a picture', async () => {
  const { existsSync } = await import('node:fs');
  const own = new Set(WEGE.monsters.map((m) => m.id));
  assert.equal(own.size, WEGE.places.length);
  for (const m of WEGE.monsters) {
    assert.ok(!welt.monsters.some((x) => x.id === m.id), m.id);
    assert.ok(existsSync(new URL(`../${m.bild}`, import.meta.url)), `${m.id}: Bild`);
    assert.ok(WEGE.places.filter((p) => p.monsters.includes(m.id)).length === 1, `${m.id}: genau ein Ort`);
  }
  for (const p of WEGE.places) assert.ok(own.has(p.monsters[0]), `${p.id}: eigener Geist zuerst`);
});
