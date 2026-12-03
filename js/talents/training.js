// Talentbaum: working at a talent. Nothing here touches the page.
//
// The next Etappe of a talent has a goal in numbers (see bedingung.js). After
// training one enters what one did; it is compared with the goal:
//   reached   the Etappe is taken
//   near      at least 85 % of the goal in its weakest number
// A few goals count days („10 Tage, je 20 min“): every day that reaches the
// minutes or kilometres counts, until there are enough of them in a row.
//
// After a try the talent rests, as the body does after that kind of work
// (one try a day at most). These numbers are a first proposal:
//   Prüfung                          3 days
//   Kraft                            2 days (a muscle wants about 48 hours)
//   Ausdauer, hard or long           2 days (against the clock, intervals,
//                                    from 15 km, 600 Hm or an hour on)
//   Ausdauer, easy                   1 day
//   Beweglichkeit, Gelassenheit      the next day already
// A timer can lead through a try where time is what counts.
//
// A talent that is begun but left alone grows cold, as the body forgets what
// it is not asked for: endurance soonest, strength later. A cold talent first
// asks for its last Etappe once more (warming up); whoever still manages it
// goes on, whoever manages less stands where she really stands. Nothing
// mastered ever grows cold or falls back.

import { SKALEN } from './bedingung.js';
import { TRAINING_XP } from '../config.js';
import { addDays, daysBetween } from '../days.js';

export const NEAR = 0.85;
// keys where less is better
const LESS = new Set(['zeit', 'lk', 'fehler']);
const LABELS = {
  saetze: 'Sätze', wdh: 'Wiederholungen', sek: 'Sekunden', min: 'Minuten', km: 'Kilometer', m: 'Meter',
  hm: 'Höhenmeter', kg: 'Kilogramm', treffer: 'Gelungen', zeit: 'Zeit', grad: 'Grad', lk: 'Leistungsklasse',
  anzahl: 'Anzahl', tage: 'Tage', fehler: 'Fehler',
};

// Goals that count days: a number of days, each with minutes or kilometres.
export const countsDays = (goal) => goal.tage !== undefined && (goal.min !== undefined || goal.km !== undefined);

// What is asked when a try is entered: [{ key, label, goal, scale? }]
// (`von`, the number of tries, is fixed; a goal that counts days asks for the one day)
export function entryFields(goal) {
  return Object.keys(goal)
    .filter((key) => key !== 'von' && !(key === 'tage' && countsDays(goal)))
    .map((key) => ({
      key,
      label: key === 'treffer' ? `Gelungen von ${goal.von}` : key === 'wdh' && goal.saetze !== undefined ? 'Wiederholungen je Satz' : LABELS[key],
      goal: goal[key],
      scale: key === 'grad' ? SKALEN.find((list) => list.includes(goal.grad)) : null,
    }));
}

// How far a try reaches its goal: the weakest of its numbers, 1 = reached.
export function share(goal, done) {
  let least = Infinity;
  for (const { key, scale } of entryFields(goal)) {
    const want = goal[key];
    const got = done[key];
    let part;
    if (got === undefined || got === null || got === '') part = 0;
    else if (scale) part = scale.indexOf(got) >= scale.indexOf(want) ? 1 : Math.max(0, scale.indexOf(got) + 1) / (scale.indexOf(want) + 1);
    else if (LESS.has(key)) part = Number(got) <= 0 ? 0 : want / Number(got);
    else part = want === 0 ? 1 : Number(got) / want;
    least = Math.min(least, part);
  }
  return least === Infinity ? 0 : Math.max(0, least);
}

// How many days in a row a goal that counts days has reached by now, from
// the tries of this Etappe. Kilometres on several days: one day after the
// other. Minutes: one day may be missing between two (a longer gap begins the
// count anew; a day that fell short does not count, but does not break it).
export function daysCounted(goal, tries) {
  const gap = goal.min !== undefined ? 2 : 1;
  const { tage, ...day } = goal;
  const days = [...new Set(tries.filter((t) => share(day, t.wert) >= 1).map((t) => t.d))].sort();
  let count = 0;
  let last = null;
  for (const day of days) {
    count = last && daysBetween(last, day) <= gap ? count + 1 : 1;
    last = day;
  }
  return count;
}

// How many days a talent rests after a try.
export function restDays(node, goal) {
  if (node.art === 'pruefung') return 3;
  if (countsDays(goal)) return 1;
  if (node.wert === 'kraft') return 2;
  if (node.wert === 'ausdauer') {
    const hard = goal.zeit !== undefined || goal.saetze !== undefined || (goal.km ?? 0) >= 15 || (goal.hm ?? 0) >= 600 || (goal.min ?? 0) >= 60;
    return hard ? 2 : 1;
  }
  return 1;
}

// What a training brings to the value of its talent (see TRAINING_XP): the
// higher the Stufe, the more; a Prüfung counts as its Stufe.
export const trainingXp = (node) => TRAINING_XP[Math.min(node.stufe || 0, TRAINING_XP.length - 1)];

// After how many days without training a talent that is begun grows cold.
export function coldAfter(node) {
  return { ausdauer: 21, kraft: 42, beweglichkeit: 28, gelassenheit: 42 }[node.wert] ?? 28;
}

// Where a warm-up that fell short leaves a talent that stood at Etappe `rang`:
// the highest Etappe below it the try still reaches. (An Etappe asked for in
// other numbers than were entered cannot be compared; it is believed.)
export function standsAt(node, wert, rang) {
  for (let etappe = rang - 1; etappe >= 1; etappe -= 1) {
    const goal = dayPart(node.raenge[etappe - 1].bedingung);
    if (!entryFields(goal).every(({ key }) => wert[key] !== undefined)) return etappe;
    if (share(goal, wert) >= 1) return etappe;
  }
  return 0;
}

// A goal that counts days, measured for one day (without the number of days).
export const dayPart = (goal) => (countsDays(goal) ? (({ tage, ...day }) => day)(goal) : goal);

// The day from which the talent can be tried again, after the try on `day`.
export const readyOn = (node, goal, day) => addDays(day, restDays(node, goal));

// What is said after a try. before: the share of the last try of the same Etappe, or null
export function feedback({ reached, mastered, part, before, counted = null, warm = null }) {
  if (warm) return warm.ok ? 'Wieder warm. Weiter mit der nächsten Etappe.' : warm.rang > 0 ? `Du stehst jetzt bei Etappe ${warm.rang}. Von hier geht es wieder hinauf.` : 'Du beginnst wieder bei der ersten Etappe. Es geht schneller als beim ersten Mal.';
  if (mastered) return 'Gemeistert.';
  if (reached) return 'Geschafft. Die nächste Etappe ist offen.';
  if (counted) return `Tag ${counted.days} von ${counted.of}.`;
  if (part >= NEAR) return 'Fast geschafft. Es fehlt nur noch ein kleines Stück.';
  if (before !== null && part > before + 1e-9) return 'Mehr als beim letzten Mal.';
  return 'Festgehalten. Jeder Versuch zählt für den nächsten.';
}

// A plan for the timer, where time is what counts: [{ label, seconds, say }], or null.
export function timerPlan(goal, extra = '') {
  if (goal.tage !== undefined || goal.km !== undefined || goal.m !== undefined) return null;
  const sides = /je Seite|je Bein/.test(extra) ? 2 : 1;
  const parts = [{ label: 'Gleich geht es los', seconds: 10, say: 'Gleich geht es los.' }];
  const sets = goal.saetze ?? 1;
  const work = goal.sek ?? (goal.min !== undefined ? goal.min * 60 : null);
  const between = /dazwischen (\d+) min/.exec(extra);
  for (let i = 1; i <= sets; i += 1) {
    const name = sets > 1 ? `Satz ${i}` : '';
    for (let side = 1; side <= sides; side += 1) {
      const label = [name, sides > 1 ? (side === 1 ? 'Eine Seite' : 'Andere Seite') : ''].filter(Boolean).join(' · ');
      if (work !== null) parts.push({ label: label || (goal.sek !== undefined ? 'Halten' : 'Los'), seconds: work, say: label ? `${label}.` : 'Los.' });
      else if (goal.wdh !== undefined && goal.saetze !== undefined) parts.push({ label: `${label || 'Satz'}: ${goal.wdh} Wiederholungen`, seconds: Math.max(30, goal.wdh * 4), say: `${label || 'Satz'}.` });
      else return null;
      if (side < sides) parts.push({ label: 'Seite wechseln', seconds: 8, say: 'Seite wechseln.' });
    }
    if (i < sets) {
      const rest = between ? Number(between[1]) * 60 : goal.min !== undefined ? goal.min * 60 : goal.wdh !== undefined ? 90 : 60;
      parts.push({ label: between ? 'Gehen' : 'Pause', seconds: rest, say: between ? 'Gehen.' : 'Pause.' });
    }
  }
  return parts;
}
