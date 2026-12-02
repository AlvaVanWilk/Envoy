// Kniffe: what the Envoy learns when the person masters a big talent of the
// Talentbaum (a draft, shown in the test copy only). A Kniff is a move out
// of the sport, and it acts in the world, never on a stat: in a fight, on
// the way, with the spirits. The Envoy carries KNIFF_SLOTS of them at a time,
// chosen at the Lagerfeuer (not while he is out).
//
// A Kniff has
//   wirkung   numbers as the abilities of clothing have them (see hero.js):
//             schaden, treffer, ausweichen, beruhigen, reise, erholung, glueck
//   kunst     or a move of its own in a fight (see combat.js):
//     ersterSchlag  the first blow of a fight hits for sure, twice as hard
//     festhalten    after a hit, now and then the spirit cannot strike back
//     standhalten   once a fight, a blow that would fell him leaves him standing
//     lernen        every miss makes the next blow likelier to hit
//   wirkt     what it does, in a few words for the page
//
// Which talent brings which Kniff stands here, by the id of the talent; a
// talent several sports share brings its Kniff in all of them. Whether one is
// carried is kept with the talent (world.talente[id].kniff, see progress.js).
// So far the Kniffe of one branch: Bouldern.

export const KNIFF_SLOTS = 3;

export const KNIFFE = {
  // shared with Calisthenics, Gerätetraining and others
  klimmzug: { name: 'Hochziehen', text: 'Der Zug kommt von weit unten.', wirkung: { schaden: 2 }, wirkt: 'Schaden +2' },
  // Bouldern
  'bo-grade1': { name: 'Fester Griff', text: 'Was er einmal gepackt hat, lässt er so schnell nicht los.', kunst: 'festhalten', wirkt: 'Nach einem Treffer schlägt der Geist manchmal nicht zurück.' },
  'bo-grade2': { name: 'Toter Punkt', text: 'Der erste Zug kommt aus dem Schwung und sitzt.', kunst: 'ersterSchlag', wirkt: 'Der erste Schlag im Kampf trifft sicher und doppelt.' },
  'bo-fels': { name: 'Fels lesen', text: 'Draußen sieht er Griffe, wo andere nur Stein sehen.', wirkung: { reise: -1, glueck: 8 }, wirkt: 'Kürzere Wege, Glück +8 %' },
  'bo-einarm': { name: 'An einer Hand', text: 'Wo andere fallen, hängt er noch.', kunst: 'standhalten', wirkt: 'Einmal im Kampf bleibt er stehen, wo er fallen würde.' },
  'bo-grade3': { name: 'Am Problem bleiben', text: 'Jeder Versuch zeigt ihm mehr von der Lösung.', kunst: 'lernen', wirkt: 'Jeder Fehlschlag macht den nächsten Treffer wahrscheinlicher.' },
  'bo-8a': { name: 'Der unmögliche Zug', text: 'Ein Griff, den es eigentlich nicht gibt.', wirkung: { schaden: 3, treffer: 10 }, wirkt: 'Schaden +3, Treffer +10 %' },
  'bo-fels7': { name: 'Stille in der Höhe', text: 'Hoch über dem Boden wird es ganz ruhig.', wirkung: { beruhigen: 12 }, wirkt: 'Beruhigen +12 %' },
};

// The Kniffe the Envoy carries now: [{ id, name, text, wirkung, kunst }]
export function wornKniffe(world) {
  return Object.entries(world?.talente || {})
    .filter(([id, entry]) => entry?.kniff && KNIFFE[id])
    .map(([id]) => ({ id, ...KNIFFE[id] }))
    .slice(0, KNIFF_SLOTS);
}
