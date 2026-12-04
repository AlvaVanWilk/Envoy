// The Talentbaum: every sport can be built into a small tree, the talents and
// their ranks are complete, the trees are laid out tidily, and what a player
// has reached follows from the events alone.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SPORTARTEN, talentTrees } from '../js/talents/sportarten.js';
import { GEMEINSAM } from '../js/talents/gemeinsam.js';
import { COLS, TIER_ROWS, STUFEN, STAT_IDS, nameLines, plainName, buildTree } from '../js/talents/tree.js';
import { conditionText, validCondition, zeitText } from '../js/talents/bedingung.js';
import { applyTalentEvent, emptyTalents } from '../js/talents/progress.js';
import { talentStates } from '../js/talents/stand.js';
import { entryFields, share, countsDays, daysCounted, restDays, feedback, timerPlan, coldAfter, standsAt } from '../js/talents/training.js';
import { hasSign, talentSign } from '../js/ui/talentglyphs.js';
import { replay } from '../js/replay.js';
import { buildCatalog } from '../js/catalog.js';

const all = talentTrees();
const { trees, places } = all;
// every talent once, with a sport it stands in
const talents = [...places].map(([id, list]) => ({ id, node: list[0].node, wo: list.map(({ tree }) => tree.sport.id).join(', ') }));

test('every sport has what its tree needs', () => {
  const ids = new Set();
  for (const sport of SPORTARTEN) {
    assert.ok(/^[a-z]+$/.test(sport.id) && !ids.has(sport.id), `${sport.id} steht zweimal in der Liste`);
    ids.add(sport.id);
    assert.ok(sport.name && sport.lehre, `${sport.id}: Name und Lehre`);
    assert.ok(sport.lehre.endsWith('.') && !sport.lehre.includes('!') && sport.lehre.length <= 48, `${sport.id}: „${sport.lehre}“`);
    assert.ok(sport.werte.length >= 1 && sport.werte.every((id) => STAT_IDS.includes(id)), `${sport.id}: Werte`);
    assert.ok(hasSign(sport.id), `${sport.id}: kein Emblem`);
    assert.equal(sport.stufen.length, STUFEN.length, `${sport.id}: drei Stufen`);
    sport.stufen.forEach((stufe, i) => {
      assert.ok(stufe.talente.length >= 2 && stufe.talente.length <= COLS * (TIER_ROWS - 1), `${sport.id}: Stufe ${i + 1}: ${stufe.talente.length} Talente`);
      assert.equal(Boolean(stufe.pruefung), i < STUFEN.length - 1, `${sport.id}: Stufe ${i + 1}: eine Prüfung am Ende der ersten beiden`);
    });
  }
  assert.equal(trees.length, 13);
});

test('ids are unique and plain', () => {
  const own = SPORTARTEN.flatMap((sport) => sport.stufen.flatMap((stufe) => [...stufe.talente, ...(stufe.pruefung ? [stufe.pruefung] : [])]).filter((t) => !t.teil).map((t) => [t.id, sport.id]));
  const seen = new Map(Object.keys(GEMEINSAM).map((id) => [id, 'gemeinsam']));
  for (const [id, wo] of own) {
    assert.ok(/^[a-z0-9-]+$/.test(id), `${wo}: „${id}“ ist keine einfache Kennung`);
    assert.ok(!seen.has(id), `„${id}“ steht in ${seen.get(id)} und in ${wo}`);
    seen.set(id, wo);
  }
});

test('every talent is complete: a sign, a value, one to five ranks in numbers', () => {
  for (const { id, node, wo } of talents) {
    const where = `${wo}: ${id}`;
    assert.ok(node.name && node.text, `${where}: Name und Text`);
    assert.ok(hasSign(node.zeichen), `${where}: Zeichen „${node.zeichen}“ gibt es nicht`);
    assert.ok(talentSign(node.zeichen).startsWith('<svg'), `${where}: Zeichen`);
    assert.ok(STAT_IDS.includes(node.wert), `${where}: Wert ${node.wert}`);
    assert.ok(['talent', 'gross', 'meister', 'pruefung'].includes(node.art), `${where}: Art`);
    assert.ok(node.raenge.length >= 1 && node.raenge.length <= 5, `${where}: ${node.raenge.length} Ränge`);
    for (const rank of node.raenge) {
      assert.ok(validCondition(rank.bedingung), `${where}: Bedingung ${JSON.stringify(rank.bedingung)}`);
      const said = conditionText(rank.bedingung, rank.zusatz);
      assert.ok(said.length >= 2 && said.length <= (node.art === 'pruefung' ? 90 : 64) && /\d/.test(said), `${where}: „${said}“`);
      assert.ok(!/\s{2,}|\s[.,]|[.!]$/.test(said), `${where}: „${said}“`);
      assert.ok((rank.name || '').length <= 24, `${where}: Rang „${rank.name}“ ist zu lang`);
    }
  }
});

test('names fit under a shield, on a phone too', () => {
  for (const { id, node, wo } of talents) {
    const lines = nameLines(node.name, 11);
    assert.ok(lines.length <= 2, `${wo}: „${plainName(node.name)}“ braucht ${lines.length} Zeilen`);
    for (const line of lines) assert.ok(line.length <= 13, `${wo}: ${id}: „${line}“ ist zu lang für eine Zeile`);
  }
  // a soft hyphen says where a long word may be broken, and is not shown otherwise
  assert.deepEqual(nameLines('Halb­marathon', 11), ['Halb-', 'marathon']);
  assert.deepEqual(nameLines('Halb­marathon', 20), ['Halbmarathon']);
  assert.deepEqual(nameLines('Kniebeuge mit Stange', 11), ['Kniebeuge', 'mit Stange']);
  assert.equal(plainName('Seil­springen'), 'Seilspringen');
});

test('the texts are short and promise nothing about health', () => {
  // no medical advice (point 7 of the concept)
  const banned = /\bheil(t|en|sam)\b|\bDiagnose|\bTherapie|\bMedikament|\bKalorien|\babnehmen\b|\bschont?\b|\bSchmerz/i;
  for (const { id, node, wo } of talents) {
    const where = `${wo}: ${id}`;
    assert.ok(/[.?]$/.test(node.text), `${where}: der Text endet nicht mit einem Punkt`);
    assert.ok(node.text.length <= 130, `${where}: ${node.text.length} Zeichen`);
    assert.ok(!node.text.includes('!'), `${where}: Ausrufezeichen`);
    assert.ok(!banned.test(node.text), `${where}: „${node.text.match(banned)?.[0]}“`);
    assert.ok(!/\s{2,}|\s[.,]/.test(node.text), `${where}: Leerzeichen`);
  }
});

test('every tree stands: what a talent builds on lies below it, every Stufe ends in its Prüfung', () => {
  for (const tree of trees) {
    const s = tree.sport.id;
    assert.equal(tree.tiers.length, 3, `${s}: drei Stufen`);
    assert.ok(tree.nodes.some((n) => n.art === 'meister'), `${s}: kein Meisterstück`);
    assert.ok(tree.nodes.some((n) => n.needs.length === 0), `${s}: nichts, womit es beginnt`);
    tree.tiers.forEach((tier, i) => {
      assert.ok(tier.rows >= 2 && tier.rows <= TIER_ROWS, `${s}: Stufe ${i + 1} hat ${tier.rows} Reihen`);
      if (!tier.exam) return;
      // everything of the Stufe comes together in the Prüfung, and it stands above all of it
      const own = tree.nodes.filter((n) => n.stufe === i && n !== tier.exam);
      assert.deepEqual(tier.exam.needs.map((need) => need.id).sort(), own.map((n) => n.id).sort(), `${s}: Prüfung ${i + 1}`);
      assert.ok(own.every((n) => n.ly < tier.exam.ly), `${s}: über der Prüfung ${i + 1} steht etwas ihrer Stufe`);
      assert.ok(tier.exam.needs.every((need) => need.rang === need.node.raenge.length), `${s}: die Prüfung will alles ganz`);
      // and what begins the next Stufe grows out of it
      const next = tree.nodes.filter((n) => n.stufe === i + 1 && n.needs.some((need) => need.id === tier.exam.id));
      assert.ok(next.length >= 1, `${s}: über der Prüfung ${i + 1} wächst nichts`);
    });
    for (const n of tree.nodes) {
      assert.ok(n.x >= 0 && n.x <= COLS - 1 && Number.isInteger(n.x * 2), `${s}: ${n.id} steht in Spalte ${n.x}`);
      assert.ok(Number.isInteger(n.ly) && n.ly >= 0 && n.ly < TIER_ROWS, `${s}: ${n.id} steht in Reihe ${n.ly}`);
      assert.equal(n.y, tree.tiers[n.stufe].offset + n.ly);
      for (const need of n.needs) {
        assert.ok(need.node.y < n.y, `${s}: ${n.id} steht nicht über ${need.id}`);
        assert.ok(need.node.stufe === n.stufe || need.node === tree.tiers[n.stufe - 1]?.exam, `${s}: ${n.id} greift über die Prüfung hinweg nach ${need.id}`);
        assert.ok(need.rang >= 1 && need.rang <= need.node.raenge.length, `${s}: ${n.id} will Rang ${need.rang} von ${need.id}`);
      }
      // a masterpiece is an end: nothing builds on it
      if (n.art === 'meister') assert.equal(n.next.length, 0, `${s}: auf ${n.id} baut etwas auf`);
    }
  }
  // and a mistake in the list is told, not drawn
  assert.throws(() => buildTree({ id: 'x', stufen: [{ talente: [{ id: 'a', platz: [0, 0], nach: ['fehlt'], raenge: [] }] }] }), /fehlt/);
  assert.throws(() => buildTree({ id: 'x', stufen: [{ talente: [{ teil: 'gibt-es-nicht', platz: [0, 0] }] }] }, GEMEINSAM), /gemeinsamen/);
});

test('a tree is laid out tidily: nothing on top of anything else, no line through a shield', () => {
  const PX = 68; const PY = 86;      // a place on a phone, in px
  const width = (n) => Math.max(...nameLines(n.name, 11).map((line) => line.length)) * 5.2 + 8;
  for (const tree of trees) {
    const s = tree.sport.id;
    for (const [i, a] of tree.nodes.entries()) {
      // a talent that builds on nothing is reached from below: nothing stands under it
      if (a.needs.length === 0 && a.stufe === 0) for (const o of tree.nodes) assert.ok(o === a || o.y >= a.y || Math.abs(o.x - a.x) >= 0.6, `${s}: unter ${a.id} steht ${o.id}`);
      for (const b of tree.nodes.slice(i + 1)) {
        const dx = Math.abs(a.x - b.x) * PX; const dy = Math.abs(a.y - b.y) * PY;
        assert.ok(Math.hypot(dx, dy) >= 52, `${s}: ${a.id} und ${b.id} stehen zu nah`);
        if (a.y === b.y) assert.ok((width(a) + width(b)) / 2 <= dx, `${s}: die Namen von ${a.id} und ${b.id} stoßen aneinander`);
      }
    }
    for (const edge of tree.edges) {
      assert.ok(Math.abs(edge.from.x - edge.to.x) <= 2.01, `${s}: die Linie ${edge.from.id} → ${edge.to.id} ist sehr lang`);
      // the line as it is drawn: it leaves and arrives upright
      const [x1, y1, x2, y2] = [edge.from.x * PX, edge.from.y * PY, edge.to.x * PX, edge.to.y * PY];
      const ym = (y1 + y2) / 2;
      for (const o of tree.nodes) {
        if (o === edge.from || o === edge.to) continue;
        let least = Infinity;
        for (let t = 0; t <= 1; t += 0.02) {
          const u = 1 - t;
          const x = (u * u * u + 3 * u * u * t) * x1 + (3 * u * t * t + t * t * t) * x2;
          const y = u * u * u * y1 + 3 * u * t * ym + t * t * t * y2;
          least = Math.min(least, Math.hypot(x - o.x * PX, y - o.y * PY));
        }
        assert.ok(least >= 27, `${s}: die Linie ${edge.from.id} → ${edge.to.id} läuft durch ${o.id}`);
      }
    }
  }
});

test('a shared talent stands in at least two sports and is the same talent in each', () => {
  for (const id of Object.keys(GEMEINSAM)) {
    const list = places.get(id) || [];
    assert.ok(list.length >= 2, `„${id}“ steht nur in ${list.length} Sportart`);
    for (const { node } of list) assert.deepEqual(node.raenge, list[0].node.raenge);
  }
  for (const [id, list] of places) if (list.length > 1) assert.ok(GEMEINSAM[id], `„${id}“ steht in mehreren Sportarten, aber nicht bei den gemeinsamen`);
});

test('a condition is said in numbers', () => {
  assert.equal(conditionText({ saetze: 3, wdh: 10 }), '3 × 10');
  assert.equal(conditionText({ saetze: 3, wdh: 10, kg: 16 }, 'je Hand'), '3 × 10 mit 16 kg je Hand');
  assert.equal(conditionText({ wdh: 1, kg: 100 }), '1 × 100 kg');
  assert.equal(conditionText({ saetze: 3, sek: 30 }), '3 × 30 s');
  assert.equal(conditionText({ sek: 60 }), '60 s halten');
  assert.equal(conditionText({ sek: 22 }, 'für den Spinnenlauf'), '22 s für den Spinnenlauf');
  assert.equal(conditionText({ min: 20 }), '20 min am Stück');
  assert.equal(conditionText({ wdh: 50 }), '50 am Stück');
  assert.equal(conditionText({ wdh: 1 }), '1 Mal');
  assert.equal(conditionText({ wdh: 1 }, 'Mal je Seite'), '1 Mal je Seite');
  assert.equal(conditionText({ wdh: 100, kg: 16, zeit: 300 }), '100 × 16 kg in 5:00');
  assert.equal(conditionText({ km: 5, zeit: 1800 }), '5 km in 30:00');
  assert.equal(conditionText({ km: 21.1 }), '21,1 km');
  assert.equal(conditionText({ km: 20, hm: 800 }), '20 km mit 800 Hm');
  assert.equal(conditionText({ m: 100, zeit: 120 }), '100 m in 2:00');
  assert.equal(conditionText({ treffer: 7, von: 10 }), '7 von 10');
  assert.equal(conditionText({ treffer: 5, von: 10 }, ', beide Füße lösen sich'), '5 von 10, beide Füße lösen sich');
  assert.equal(conditionText({ grad: '6A', anzahl: 3 }, 'in einer Einheit'), '3 × 6A in einer Einheit');
  assert.equal(conditionText({ grad: '4', anzahl: 3 }), '3 × Grad 4');
  assert.equal(conditionText({ grad: 'T3' }, ', eine Tour'), 'T3, eine Tour');
  assert.equal(conditionText({ lk: 20 }), 'LK 20');
  assert.equal(conditionText({ tage: 3, km: 18 }), '3 Tage, je 18 km');
  assert.equal(conditionText({ kg: 250 }, 'in der Summe'), '250 kg in der Summe');
  assert.equal(zeitText(7200), '2:00:00');
  assert.ok(!validCondition({}) && !validCondition({ wdh: -1 }) && !validCondition({ unsinn: 3 }));
  assert.ok(!validCondition({ treffer: 11, von: 10 }) && !validCondition({ treffer: 3 }) && !validCondition({ grad: '9Z' }));
});

// --- what a player has reached ---------------------------------------------------------

const DAY = '2026-06-01';
let n = 0;
const ev = (fields, day = DAY) => { n += 1; return { id: `t-${n}`, t: Date.parse(`${day}T10:00:00`) + n, d: day, dev: 't', type: 'talent', ...fields }; };
const rank = (talent, rang, day) => ev({ talent, was: 'rang', rang }, day);
function reached(events) {
  const state = emptyTalents();
  for (const e of events) applyTalentEvent(state, e);
  return state;
}

test('a rank is taken, given back, and a talent marked as a goal, by events alone', () => {
  let state = reached([rank('klimmzug', 1, '2026-06-01'), rank('klimmzug', 2, '2026-06-20')]);
  assert.deepEqual(state.klimmzug, { rang: 2, bestes: 2, ziel: false, tage: { 1: '2026-06-01', 2: '2026-06-20' }, versuche: [] });
  // several ranks at once: each gets the day
  state = reached([rank('brett', 3, '2026-06-05')]);
  assert.deepEqual(state.brett.tage, { 1: '2026-06-05', 2: '2026-06-05', 3: '2026-06-05' });
  // a rank given back takes its day with it
  state = reached([rank('klimmzug', 2, '2026-06-01'), rank('klimmzug', 1, '2026-06-02')]);
  assert.deepEqual(state.klimmzug, { rang: 1, bestes: 1, ziel: false, tage: { 1: '2026-06-01' }, versuche: [] });
  // a goal, and no goal any more
  state = reached([ev({ talent: 'handstand', was: 'ziel', an: true })]);
  assert.equal(state.handstand.ziel, true);
  state = reached([ev({ talent: 'handstand', was: 'ziel', an: true }), ev({ talent: 'handstand', was: 'ziel', an: false })]);
  assert.equal(state.handstand.ziel, false);
  // nonsense and the events of earlier drafts change nothing
  state = reached([ev({ talent: '', was: 'rang', rang: 1 }), ev({ was: 'rang', rang: 1 }), ev({ talent: 'a', was: 'rang', rang: 'viel' }),
    ev({ talent: 'a', was: 'rang', rang: 99 }), ev({ talent: 'a', was: 'einheit', wert: { wdh: 3 } }), ev({ talent: 'a', was: 'beginn' })]);
  assert.deepEqual(state, {});
});

test('the events of the talents arrive in the state of the game', () => {
  const read = (name) => JSON.parse(readFileSync(new URL(`../data/${name}`, import.meta.url)));
  const catalog = buildCatalog(read('uebungen.json'), read('ausruestung.json'), read('welt.json'));
  const state = replay([rank('klimmzug', 1), ev({ talent: 'klimmzug', was: 'ziel', an: true })], catalog, DAY, Date.parse(`${DAY}T12:00:00`));
  assert.deepEqual(state.world.talente.klimmzug, { rang: 1, bestes: 1, ziel: true, tage: { 1: DAY }, versuche: [] });
});

test('a talent opens once what it builds on has the rank that is asked for', () => {
  const stateOf = (events) => talentStates(all, reached(events));
  let now = stateOf([]);
  // at first only what builds on nothing can be begun
  for (const tree of trees) {
    for (const node of tree.nodes) {
      if (places.get(node.id).length > 1) continue;      // (a shared talent may be open through another sport)
      const info = now.byId.get(node.id);
      assert.equal(info.state, node.needs.length === 0 ? 'offen' : 'zu', `${tree.sport.id}: ${node.id}`);
      assert.equal(info.kann, node.needs.length === 0);
      assert.equal(info.max, node.raenge.length);
    }
  }
  // Calisthenics: Hängen → Rudern (asks for rank 1) → Klimmzug (asks for rank 2)
  assert.equal(now.byId.get('cali-rudern').state, 'zu');
  assert.deepEqual(now.missing('cali-rudern', 'calisthenics').map((need) => [need.node.id, need.rang]), [['haengen', 1]]);
  now = stateOf([rank('haengen', 1)]);
  assert.equal(now.byId.get('haengen').state, 'begonnen');
  assert.equal(now.byId.get('cali-rudern').state, 'offen');
  assert.equal(now.missing('cali-rudern', 'calisthenics').length, 0);
  now = stateOf([rank('haengen', 1), rank('cali-rudern', 1)]);
  assert.equal(now.byId.get('cali-rudern').state, 'begonnen');
  // all ranks: mastered, no next rank, and no goal any more
  now = stateOf([rank('haengen', 3), ev({ talent: 'haengen', was: 'ziel', an: true })]);
  assert.deepEqual([now.byId.get('haengen').state, now.byId.get('haengen').kann, now.byId.get('haengen').ziel], ['gemeistert', false, false]);
  // a rank that does not exist counts as the highest one
  now = stateOf([rank('haengen', 9)]);
  assert.equal(now.byId.get('haengen').rang, 3);
  // a rank given back closes what was built on it for new ranks, but takes nothing away
  now = stateOf([rank('haengen', 1), rank('cali-rudern', 1), rank('haengen', 0)]);
  assert.deepEqual([now.byId.get('cali-rudern').state, now.byId.get('cali-rudern').kann], ['begonnen', false]);
});

test('a shared talent is the same talent everywhere: open through any of its sports, its ranks count in all', () => {
  // Seilspringen: in Tennis it begins the tree, in Rope Skipping it comes after the Grundsprung (Etappe 2)
  // (before the first shoot of Tennis nothing of it is open)
  assert.equal(talentStates(all, reached([])).byId.get('seildauer').state, 'zu');
  let now = talentStates(all, reached([rank('te-trieb', 1)]));
  assert.equal(now.byId.get('seildauer').state, 'offen');
  // in Rope Skipping the way to it is still shown as missing
  assert.deepEqual(now.missing('seildauer', 'tennis'), []);
  assert.deepEqual(now.missing('seildauer', 'ropeskipping').map((need) => [need.node.id, need.rang]), [['rs-grundsprung', 2]]);
  // its Etappen count in both: what builds on it opens in each
  now = talentStates(all, reached([rank('te-trieb', 1), rank('seildauer', 2)]));
  assert.equal(now.byId.get('te-beinarbeit').state, 'offen');
  // (what lies in a higher Stufe still waits for its Prüfung)
  assert.equal(now.byId.get('rs-tempo').state, 'zu');
});

test('a Stufe opens once the Prüfung below it is mastered, and only then', () => {
  const cali = trees.find((tree) => tree.sport.id === 'calisthenics');
  const first = cali.nodes.filter((n) => n.stufe === 0 && n.art !== 'pruefung');
  const exam = cali.tiers[0].exam;
  let now = talentStates(all, reached([]));
  assert.deepEqual(now.shown.get('calisthenics'), { tiers: 1, near: 0 });
  assert.equal(now.byId.get(exam.id).state, 'zu');
  // all of the Grundstufe but its Prüfung: the Prüfung is open, the Aufbaustufe still hidden, and near
  const all1 = first.map((n) => rank(n.id, n.raenge.length));
  now = talentStates(all, reached(all1));
  assert.equal(now.byId.get(exam.id).kann, true);
  assert.deepEqual(now.shown.get('calisthenics'), { tiers: 1, near: 1 });
  assert.equal(now.byId.get('cali-lsitz').state, 'zu');
  // the Prüfung mastered: the Aufbaustufe is there, what begins it is open
  now = talentStates(all, reached([...all1, rank(exam.id, 1)]));
  assert.equal(now.shown.get('calisthenics').tiers, 2);
  assert.equal(now.byId.get('cali-lsitz').state, 'offen');
  // half of the Grundstufe is not enough for its Prüfung
  now = talentStates(all, reached(all1.slice(0, 3)));
  assert.equal(now.byId.get(exam.id).kann, false);
  assert.ok(now.shown.get('calisthenics').near > 0 && now.shown.get('calisthenics').near < 1);
});

test('a try is entered in the numbers of its goal and compared with it', () => {
  // what is asked: the numbers of the goal, the tries out of a fixed number, a grade from its scale
  assert.deepEqual(entryFields({ saetze: 3, wdh: 10, kg: 16 }).map((f) => [f.key, f.label]), [['saetze', 'Sätze'], ['wdh', 'Wiederholungen je Satz'], ['kg', 'Kilogramm']]);
  assert.deepEqual(entryFields({ treffer: 7, von: 10 }).map((f) => f.label), ['Gelungen von 10']);
  assert.equal(entryFields({ grad: '6A', anzahl: 3 })[0].scale.includes('6B'), true);
  assert.deepEqual(entryFields({ tage: 10, min: 20 }).map((f) => f.key), ['min']);
  // the weakest number decides; less is better for a time
  assert.equal(share({ saetze: 3, wdh: 10 }, { saetze: 3, wdh: 10 }), 1);
  assert.equal(share({ saetze: 3, wdh: 10 }, { saetze: 3, wdh: 9 }), 0.9);
  assert.equal(share({ saetze: 3, wdh: 10 }, { saetze: 2, wdh: 12 }), 2 / 3);
  assert.ok(share({ km: 5, zeit: 1800 }, { km: 5, zeit: 1750 }) >= 1);
  assert.ok(share({ km: 5, zeit: 1800 }, { km: 5, zeit: 1900 }) < 1);
  assert.ok(share({ grad: '6A', anzahl: 3 }, { grad: '6A+', anzahl: 3 }) >= 1);
  assert.ok(share({ grad: '6A', anzahl: 3 }, { grad: '5C', anzahl: 3 }) < 1);
  assert.ok(share({ lk: 20 }, { lk: 19 }) >= 1);
  assert.equal(share({ sek: 30 }, {}), 0);
  // goals that count days: days in a row that reach the minutes, a short gap does not break them
  assert.ok(countsDays({ tage: 10, min: 20 }) && !countsDays({ tage: 3 }));
  const sat = (d, min) => ({ d, wert: { min } });
  assert.equal(daysCounted({ tage: 5, min: 10 }, [sat('2026-12-01', 10), sat('2026-12-02', 12), sat('2026-12-04', 10)]), 3);
  assert.equal(daysCounted({ tage: 5, min: 10 }, [sat('2026-12-01', 10), sat('2026-12-02', 5), sat('2026-12-03', 10)]), 2);
  assert.equal(daysCounted({ tage: 5, min: 10 }, [sat('2026-12-01', 10), sat('2026-12-09', 10)]), 1);
  // kilometres on several days: one day after the other
  assert.equal(daysCounted({ tage: 2, km: 20 }, [{ d: '2026-12-01', wert: { km: 21 } }, { d: '2026-12-03', wert: { km: 22 } }]), 1);
  // what is said
  assert.equal(feedback({ reached: true, mastered: false, part: 1, before: null }), 'Geschafft. Die nächste Etappe ist offen.');
  assert.equal(feedback({ reached: true, mastered: true, part: 1, before: null }), 'Gemeistert.');
  assert.match(feedback({ reached: false, part: 0.9, before: null }), /^Fast geschafft/);
  assert.equal(feedback({ reached: false, part: 0.6, before: 0.5 }), 'Mehr als beim letzten Mal.');
  assert.equal(feedback({ reached: false, part: 0.4, before: 0.1, counted: { days: 4, of: 10 } }), 'Tag 4 von 10.');
});

test('after a try a talent rests, as long as its kind of work wants', () => {
  const node = (wert, art = 'talent') => ({ wert, art, raenge: [] });
  assert.equal(restDays(node('kraft'), { saetze: 3, wdh: 10 }), 2);
  assert.equal(restDays(node('ausdauer'), { min: 20 }), 1);
  assert.equal(restDays(node('ausdauer'), { km: 5, zeit: 1800 }), 2);
  assert.equal(restDays(node('ausdauer'), { km: 21.1 }), 2);
  assert.equal(restDays(node('beweglichkeit'), { sek: 30 }), 1);
  assert.equal(restDays(node('gelassenheit'), { tage: 10, min: 20 }), 1);
  assert.equal(restDays(node('kraft', 'pruefung'), { wdh: 3 }), 3);
  // in the state of a talent: the day it can be tried again
  const tries = (d, etappe, ok) => ev({ talent: 'liegestuetz', was: 'versuch', etappe, wert: { saetze: 3, wdh: 20 }, ok }, d);
  let now = talentStates(all, reached([tries('2026-06-01', 1, true)]), '2026-06-02');
  assert.equal(now.byId.get('liegestuetz').rang, 1);
  assert.equal(now.byId.get('liegestuetz').ruhtBis, '2026-06-03');
  now = talentStates(all, reached([tries('2026-06-01', 1, true)]), '2026-06-03');
  assert.equal(now.byId.get('liegestuetz').ruhtBis, null);
  // a try that falls short is kept, and takes nothing
  now = talentStates(all, reached([tries('2026-06-01', 1, false)]), '2026-06-05');
  assert.equal(now.byId.get('liegestuetz').rang, 0);
  assert.equal(now.byId.get('liegestuetz').versuche.length, 1);
});

test('a talent left alone grows cold, is warmed up with its last Etappe, and never loses what was mastered', () => {
  assert.equal(coldAfter({ wert: 'ausdauer' }), 21);
  assert.equal(coldAfter({ wert: 'kraft' }), 42);
  const squat = (d, etappe, wdh, ok, more = {}) => ev({ talent: 'kniebeuge', was: 'versuch', etappe, wert: { saetze: 3, wdh }, ok, ...more }, d);
  const two = [squat('2026-01-01', 1, 10, true), squat('2026-01-05', 2, 15, true)];
  const at = (events, day) => talentStates(all, reached(events), day).byId.get('kniebeuge');
  // six weeks are still warm for strength, a day more is cold
  assert.equal(at(two, '2026-02-16').kalt, false);
  assert.equal(at(two, '2026-02-17').kalt, true);
  // a try that falls short still counts as training: it keeps the talent warm
  assert.equal(at([...two, squat('2026-02-10', 3, 12, false)], '2026-03-01').kalt, false);
  // warmed up: the last Etappe once more, and it goes on
  const warmed = at([...two, squat('2026-03-01', 2, 15, true, { warm: true })], '2026-03-03');
  assert.equal(warmed.kalt, false);
  assert.equal(warmed.rang, 2);
  assert.equal(warmed.tage[2], '2026-01-05');
  // falling short: it stands where it really stands, and keeps its best
  assert.equal(standsAt(all.places.get('kniebeuge')[0].node, { saetze: 3, wdh: 12 }, 2), 1);
  assert.equal(standsAt(all.places.get('kniebeuge')[0].node, { saetze: 3, wdh: 6 }, 2), 0);
  const fell = at([...two, squat('2026-03-01', 2, 12, false, { warm: true, auf: 1 })], '2026-03-02');
  assert.equal(fell.rang, 1);
  assert.equal(fell.bestes, 2);
  assert.equal(fell.kalt, false);
  assert.equal(fell.tage[2], '2026-01-05');
  // taken again: the day it was first taken stays
  const again = at([...two, squat('2026-03-01', 2, 12, false, { warm: true, auf: 1 }), squat('2026-03-04', 2, 15, true)], '2026-03-05');
  assert.equal(again.rang, 2);
  assert.equal(again.tage[2], '2026-01-05');
  // a warm-up can never raise a talent
  assert.equal(at([...two, squat('2026-03-01', 2, 12, false, { warm: true, auf: 3 })], '2026-03-02').rang, 2);
  // mastered never grows cold
  const all3 = [...two, squat('2026-01-09', 3, 20, true)];
  assert.equal(at(all3, '2027-01-01').state, 'gemeistert');
  assert.equal(at(all3, '2027-01-01').kalt, false);
  assert.match(feedback({ warm: { ok: true, rang: 2 } }), /^Wieder warm/);
  assert.match(feedback({ warm: { ok: false, rang: 1 } }), /Etappe 1/);
});

test('every Prüfung brings a title of its own, and one can wear one title at a time', () => {
  const titles = all.trees.flatMap((tree) => tree.tiers.filter((tier) => tier.exam).map((tier) => tier.exam.titel));
  assert.equal(titles.length, all.trees.length * 2);
  assert.ok(titles.every((t) => /^(mit|aus|auf|im|vom|von|der|über|bis) /.test(t) && t.length <= 26), titles.join(', '));
  assert.equal(new Set(titles).size, titles.length, 'jeder Titel nur einmal');
  assert.ok(all.trees.every((tree) => tree.nodes.filter((n) => n.titel).every((n) => n.art === 'pruefung')));
  const talents = emptyTalents();
  applyTalentEvent(talents, { talent: 'yoga-p1', was: 'titel', an: true, d: DAY });
  applyTalentEvent(talents, { talent: 'cali-p1', was: 'titel', an: true, d: DAY });
  assert.equal(talents['yoga-p1'].titel, false);
  assert.equal(talents['cali-p1'].titel, true);
  // worn only once the Prüfung is passed
  assert.equal(talentStates(all, talents, DAY).byId.get('cali-p1').getragen, false);
  applyTalentEvent(talents, { talent: 'cali-p1', was: 'versuch', etappe: 1, wert: { wdh: 3 }, ok: true, d: DAY });
  assert.equal(talentStates(all, talents, DAY).byId.get('cali-p1').getragen, true);
  applyTalentEvent(talents, { talent: 'cali-p1', was: 'titel', an: false, d: DAY });
  assert.equal(talentStates(all, talents, DAY).byId.get('cali-p1').getragen, false);
});

test('a timer leads through a try where time counts', () => {
  // holding, on each side
  assert.deepEqual(timerPlan({ sek: 30 }, 'je Seite').map((p) => [p.label, p.seconds]), [['Gleich geht es los', 10], ['Eine Seite', 30], ['Seite wechseln', 8], ['Andere Seite', 30]]);
  // running and walking by turns
  const run = timerPlan({ saetze: 8, min: 1 }, 'laufen, dazwischen 2 min gehen');
  assert.equal(run.filter((p) => p.label === 'Gehen').length, 7);
  assert.equal(run.reduce((sum, p) => sum + p.seconds, 0), 10 + 8 * 60 + 7 * 120);
  // sets with a rest between
  assert.equal(timerPlan({ saetze: 3, wdh: 10 }).filter((p) => p.label === 'Pause').length, 2);
  // a distance or a grade has no timer
  assert.equal(timerPlan({ km: 5 }), null);
  assert.equal(timerPlan({ grad: '6A', anzahl: 3 }), null);
  assert.equal(timerPlan({ tage: 10, min: 20 }), null);
});

// --- the picture ---------------------------------------------------------------------------

test('the grove holds every tree in its frame, and a tree fits its frame or can be climbed along', async () => {
  const { buildScene, frameOf, groveOf, sheetOf, placeOf, SPROUT } = await import('../js/ui/talentdraw.js');
  const scene = buildScene(all);
  assert.equal(scene.sports.length, 13);
  for (const sport of scene.sports) {
    // every branch grows upwards, out of a talent of the same tree
    for (const item of sport.nodes) {
      if (item.stem) assert.ok(item.stem.node.y < item.node.y && item.node.needs.some((need) => need.id === item.stem.id), `${sport.id}: ${item.id}`);
      else assert.equal(item.node.needs.length, 0, `${sport.id}: ${item.id} hängt an nichts`);
    }
    assert.ok(sport.nodes.some((item) => !item.stem), `${sport.id}: nichts wächst aus dem Stamm`);
  }

  for (const [w, h] of [[358, 588], [794, 545], [788, 887], [320, 480]]) {
    // the grove: every tree inside the frame and beside its neighbours, young (all sprouts) or grown
    for (const [sizeOf, rowsOf] of [[() => SPROUT, () => 1], [() => 1, (sport) => sport.tree.rows], [(sport) => (sport.index % 3 ? SPROUT : 1), (sport) => (sport.index % 3 ? 1 : 7)]]) {
      const far = frameOf({ w, h, s: 0, at: 0, lift: 0 });
      const grove = groveOf(far, scene, sizeOf, rowsOf);
      grove.slots.forEach((slot, i) => {
        assert.ok(slot.mid - slot.half >= 0 && slot.mid + slot.half <= w, `${w}×${h}: Baum ${i} ragt seitlich hinaus`);
        assert.ok(slot.ground - slot.unit * (rowsOf(scene.sports[i]) + 1.4) > 0 && slot.ground + 40 < h, `${w}×${h}: Baum ${i} ragt oben oder unten hinaus`);
        const next = grove.slots[i + 1];
        if (next && Math.abs(next.ground - slot.ground) < 10) assert.ok(next.mid - next.half >= slot.mid + slot.half - 0.01, `${w}×${h}: Baum ${i} steht in seinem Nachbarn`);
      });
    }
    for (const sport of scene.sports) {
      for (const tiers of [1, 2, 3]) {
        const shown = sport.nodes.filter((item) => item.node.stufe < tiers);
        const rows = Math.max(...shown.map((item) => item.node.y + 1));
        // the Grundstufe alone always fits; taller ones can be climbed from the foot (0) to the top (1)
        const climbs = tiers === 1 ? [1] : [0, 0.5, 1];
        for (const climb of climbs) {
          const near = frameOf({ w, h, at: sport.index, s: 1, lift: 0, climb });
          const sh = sheetOf(near, sport, rows);
          assert.equal(sh.off, 0);
          if (tiers === 1) assert.equal(sh.over, 0, `${w}×${h}: ${sport.id}: die Grundstufe passt nicht ins Fenster`);
          for (const item of shown) {
            const [x, , R] = placeOf(near, { mid: 0, unit: 10, ground: 0 }, sh, item);
            assert.ok(x - R > 0 && x + R < w, `${w}×${h}: ${sport.id}: ${item.id} ragt seitlich hinaus`);
          }
          // at the top the highest talent is below the buttons, at the foot the trunk stands in the frame
          const ys = shown.map((item) => placeOf(near, { mid: 0, unit: 10, ground: 0 }, sh, item)[1]);
          if (climb === 1) assert.ok(Math.min(...ys) - sh.R * 1.4 > 40, `${w}×${h}: ${sport.id}: oben verdeckt`);
          if (climb === 0 || sh.over === 0) assert.ok(Math.max(...ys) + sh.R + 14 < h && sh.ground < h, `${w}×${h}: ${sport.id}: unten abgeschnitten`);
        }
      }
      // the neighbour lies one frame to the right
      const next = scene.sports[sport.index + 1];
      if (next) assert.ok(Math.abs(sheetOf(frameOf({ w, h, at: sport.index, s: 1, lift: 0 }), next).off - 1) < 1e-9);
    }
  }
});

test('every tree begins with a single first shoot: one easy Etappe, and only then it branches (so gewünscht)', () => {
  const start = talentStates(all, reached([]));
  for (const tree of trees) {
    const s = tree.sport.id;
    const shoots = tree.nodes.filter((n) => n.trieb);
    assert.equal(shoots.length, 1, `${s}: ein erster Trieb`);
    const [shoot] = shoots;
    assert.deepEqual([shoot.stufe, shoot.ly, shoot.x, shoot.art, shoot.shared], [0, 0, 2, 'talent', false], `${s}: am Fuß, in der Mitte`);
    assert.equal(shoot.raenge.length, 1, `${s}: eine Etappe`);
    assert.ok(shoot.text && shoot.needs.length === 0, `${s}: baut auf nichts auf`);
    // nothing else begins the tree, and nothing else stands in its row
    const open = tree.nodes.filter((n) => start.byId.get(n.id).state !== 'zu');
    assert.deepEqual(open.map((n) => n.id), [shoot.id], `${s}: am Anfang ist nur der Trieb offen`);
    assert.ok(tree.nodes.every((n) => n === shoot || n.stufe > 0 || n.ly > 0), `${s}: der Trieb steht allein`);
    // with it, the tree branches
    const after = talentStates(all, reached([rank(shoot.id, 1)]));
    const then = tree.nodes.filter((n) => n.stufe === 0 && after.byId.get(n.id).state === 'offen');
    assert.ok(then.length >= 1 && then.every((n) => n.needs.some((need) => need.id === shoot.id)), `${s}: danach ${then.length}`);
  }
});
