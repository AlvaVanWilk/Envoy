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
//     konter        after dodging, the next blow that hits is half as hard again
//     durchatmen    once a fight, below half his life, he gets a quarter of it back
//   wirkt     what it does, in a few words for the page (made from the above)
//
// Which talent brings which Kniff stands here, by the id of the talent; a
// talent several sports share brings its Kniff in all of them. Whether one is
// carried is kept with the talent (world.talente[id].kniff, see progress.js).
// The bigger the Stufe of the talent, the more it does: about as much as one
// bonus of good clothing in the Grundstufe, more above; a masterpiece often two
// things at once or a move of its own.

export const KNIFF_SLOTS = 3;

// What numbers do, in a few words (for `wirkt`).
const SAYS = {
  schaden: (v) => `Schaden +${v}`, treffer: (v) => `Treffer +${v} %`, ausweichen: (v) => `Ausweichen +${v} %`,
  beruhigen: (v) => `Beruhigen +${v} %`, erholung: (v) => `Energie füllt sich ${v} % schneller`,
  glueck: (v) => `Glück +${v} %`, reise: (v) => (v === -1 ? 'Kürzere Wege' : 'Viel kürzere Wege'),
};
const MOVES = {
  ersterSchlag: 'Der erste Schlag im Kampf trifft sicher und doppelt.',
  festhalten: 'Nach einem Treffer schlägt der Geist manchmal nicht zurück.',
  standhalten: 'Einmal im Kampf bleibt er stehen, wo er fallen würde.',
  lernen: 'Jeder Fehlschlag macht den nächsten Treffer wahrscheinlicher.',
  konter: 'Nach dem Ausweichen trifft der nächste Schlag härter.',
  durchatmen: 'Einmal im Kampf holt er Luft und ein Viertel seines Lebens zurück.',
};
// A Kniff with numbers, and one with a move of its own.
const K = (name, text, wirkung) => ({ name, text, wirkung, wirkt: Object.entries(wirkung).map(([k, v]) => SAYS[k](v)).join(', ') });
const A = (name, text, kunst) => ({ name, text, kunst, wirkt: MOVES[kunst] });

export const KNIFFE = {
  // shared with Calisthenics, Gerätetraining and others
  klimmzug: K('Hochziehen', 'Der Zug kommt von weit unten.', { schaden: 2 }),
  // Bouldern
  'bo-grade1': A('Fester Griff', 'Was er einmal gepackt hat, lässt er so schnell nicht los.', 'festhalten'),
  'bo-grade2': A('Toter Punkt', 'Der erste Zug kommt aus dem Schwung und sitzt.', 'ersterSchlag'),
  'bo-fels': K('Fels lesen', 'Draußen sieht er Griffe, wo andere nur Stein sehen.', { reise: -1, glueck: 8 }),
  'bo-einarm': A('An einer Hand', 'Wo andere fallen, hängt er noch.', 'standhalten'),
  'bo-grade3': A('Am Problem bleiben', 'Jeder Versuch zeigt ihm mehr von der Lösung.', 'lernen'),
  'bo-8a': K('Der unmögliche Zug', 'Ein Griff, den es eigentlich nicht gibt.', { schaden: 3, treffer: 10 }),
  'bo-fels7': K('Stille in der Höhe', 'Hoch über dem Boden wird es ganz ruhig.', { beruhigen: 12 }),

  // Yoga
  'yoga-sonnengruss': K('Fließender Atem', 'Ein Atemzug, eine Bewegung, und die Kraft kommt wieder.', { erholung: 10 }),
  'yoga-spagat': K('Weiter Schritt', 'Ein Schritt zur Seite, und der Schlag geht ins Leere.', { ausweichen: 8 }),
  'yoga-lotos': K('Fester Sitz', 'Er sitzt, und nichts bringt ihn aus der Ruhe.', { beruhigen: 9 }),
  'yoga-rad': A('Rückwärts biegen', 'Er biegt sich weg und kommt mit Schwung zurück.', 'konter'),
  handstand: K('Kopfüber', 'Die Welt steht kopf, er nicht.', { ausweichen: 6, treffer: 4 }),
  'yoga-paradiesvogel': K('Paradiesvogel', 'Auf einem Bein, die Arme um das andere, und doch ganz frei.', { ausweichen: 10, beruhigen: 10 }),
  'yoga-seitspagat': K('Weite Öffnung', 'Was weit ist, lässt sich nicht fassen.', { ausweichen: 8, treffer: 8 }),
  'yoga-108': A('Hundertacht Atemzüge', 'Der Atem führt, auch mitten im Kampf.', 'durchatmen'),
  freihandstand: K('Frei stehen', 'Ohne Wand, ohne Halt, und er wankt nicht.', { ausweichen: 12 }),
  'yoga-skorpion': K('Skorpion', 'Der Stachel kommt von oben, wo keiner ihn erwartet.', { schaden: 2, treffer: 8 }),
  // Calisthenics
  liegestuetz: K('Stütz', 'Der Boden drückt zurück.', { schaden: 1 }),
  pistol: K('Auf einem Bein', 'Er braucht nur einen Fuß am Boden.', { ausweichen: 6, schaden: 1 }),
  'cali-fronthebel': K('Waagerecht', 'Der ganze Körper eine Linie, wie ein Hebel.', { schaden: 2, ausweichen: 6 }),
  'cali-muscleup': K('Über die Stange', 'In einem Zug oben, ohne Halt dazwischen.', { schaden: 3 }),
  'cali-planche': K('Schweben', 'Nur die Hände am Boden, alles andere in der Luft.', { ausweichen: 10 }),
  'cali-flagge': K('Die Fahne', 'Er steht waagerecht im Wind und weht nicht davon.', { treffer: 10, ausweichen: 10 }),
  'cali-einarm-klimmzug': K('Eine Hand genügt', 'Was andere mit zwei Händen nicht schaffen.', { schaden: 4 }),
  'cali-hs-liegestuetz': K('Kopfüber drücken', 'Das ganze Gewicht auf den Händen, und doch drückt er es hinauf.', { schaden: 3, treffer: 8 }),
  // Gerätetraining
  'ge-ausdauer': K('Warmgelaufen', 'Nach den ersten Minuten geht alles leichter.', { erholung: 10 }),
  'ge-hueftstoss': K('Aus der Hüfte', 'Die stärkste Bewegung kommt aus der Mitte.', { schaden: 2 }),
  'ge-lh-kniebeuge': K('Schwere Last', 'Was auf seinen Schultern liegt, trägt er.', { schaden: 3 }),
  'ge-kreuzheben': A('Vom Boden auf', 'Er steht auf, auch unter der schwersten Last.', 'standhalten'),
  'ge-bank': K('Drücken', 'Eine gerade Linie, nach oben.', { schaden: 3 }),
  'ge-5000': K('Gleichmaß', 'Schlag für Schlag, ohne langsamer zu werden.', { erholung: 20, reise: -1 }),
  'ge-dreikampf': K('Dreikampf', 'Drei Lasten, drei Mal das Schwerste.', { schaden: 4, treffer: 6 }),
  'ge-ueberkopf': K('Über den Kopf', 'Die Last nach oben, der Bauch fest.', { schaden: 3, treffer: 10 }),
  // Kettlebell
  'kb-schwung': K('Schwung aus der Hüfte', 'Die Kraft kommt von unten und fliegt nach vorn.', { schaden: 1, treffer: 4 }),
  'kb-aufstehen': A('Wieder aufstehen', 'Vom Boden in den Stand, und die Kugel bleibt oben.', 'durchatmen'),
  'kb-reissen': K('Reißen', 'In einem Zug von unten nach oben.', { schaden: 2 }),
  'kb-druecken': K('Gerade nach oben', 'Ruhig, gestreckt, kein Wackeln.', { treffer: 8 }),
  'kb-drei': K('Die Eiserne', 'Drei Prüfungen in einer, mit der schweren Kugel.', { schaden: 3, ausweichen: 6 }),
  'kb-reissen16': K('Hundert Mal', 'Er wird nicht müde, wo andere aufhören.', { erholung: 20, schaden: 2 }),
  // Joggen
  laufen: K('Leichter Schritt', 'Er läuft, wo andere gehen.', { reise: -1 }),
  'jog-zehn': K('Langer Atem', 'Die Kraft reicht weiter als gedacht.', { erholung: 15 }),
  'jog-fuenfschnell': K('Schnelle Beine', 'Ehe der Geist sich umdreht, ist er schon da.', { ausweichen: 10, treffer: 6 }),
  'jog-marathon': A('Zweiter Atem', 'Wenn alles vorbei scheint, fängt er noch einmal an.', 'durchatmen'),
  'jog-ultra': K('Weiter als weit', 'Kein Weg ist ihm zu lang.', { reise: -2 }),
  // Wandern
  'wan-tour': K('Gutes Schuhwerk', 'Ein Tag zu Fuß, und er kennt jeden Pfad.', { reise: -1, glueck: 6 }),
  'wan-weit': K('Vom ersten Licht', 'Früh los, spät zurück, und noch Kraft übrig.', { erholung: 15 }),
  'wan-fern': K('Alles auf dem Rücken', 'Er trägt, was er braucht, und findet, was andere liegen lassen.', { glueck: 12 }),
  'wan-hundert': K('Tag und Nacht', 'Er geht weiter, auch im Dunkeln.', { erholung: 15, reise: -1 }),
  'wan-gipfel': K('Gipfelblick', 'Von oben sieht man, was unten verborgen ist.', { glueck: 10, beruhigen: 8 }),
  // E-Bike
  'eb-tour': K('Rückenwind', 'Der Weg zieht ihn mit.', { reise: -1 }),
  'eb-eco': K('Eigene Beine', 'Weniger geliehene Kraft, mehr eigene.', { erholung: 10 }),
  'eb-tour2': K('Weiter als gedacht', 'Wer weit fährt, sieht mehr am Wegrand.', { glueck: 9 }),
  'eb-reise': K('Jeden Abend woanders', 'Unterwegs zu Hause.', { reise: -1, glueck: 10 }),
  'eb-pass': K('Der lange Anstieg', 'Tritt für Tritt hinauf, ohne abzusteigen.', { erholung: 20 }),
  'eb-ohne': K('Ohne Motor', 'Alles aus eigener Kraft.', { schaden: 2, erholung: 10 }),
  // Schwimmen
  'schw-wasser': K('Getragen', 'Wer ruhig ausatmet, sinkt nicht.', { beruhigen: 6 }),
  'schw-kraul': K('Gleiten', 'Lang und glatt, und nichts hält ihn fest.', { ausweichen: 5 }),
  'schw-strecke': K('Am Stück', 'Bahn für Bahn, ohne am Rand zu stehen.', { erholung: 15 }),
  'schw-lang': K('Offenes Wasser', 'Ohne Rand und ohne Boden, und doch ruhig.', { beruhigen: 10, reise: -1 }),
  'schw-wettkampf': A('Startsprung', 'Der erste Moment entscheidet.', 'ersterSchlag'),
  'schw-lagen': K('Vier Lagen', 'Jede Lage eine andere Antwort.', { treffer: 8, ausweichen: 8 }),
  // Tennis
  'te-ballgefuehl': K('Ballgefühl', 'Die Hand weiß, wohin.', { treffer: 5 }),
  'te-satz': K('Ruhig zählen', 'Punkt für Punkt, ohne sich zu verlieren.', { beruhigen: 9 }),
  'te-lk': K('Spielstärke', 'Er trifft, wo er hinzielt.', { treffer: 10 }),
  'te-doppel': K('Am Netz', 'Er deckt den Raum, als wären sie zu zweit.', { ausweichen: 8, beruhigen: 8 }),
  'te-turnier': A('Den Gegner lesen', 'Punkt für Punkt sieht er mehr von seinem Spiel.', 'lernen'),
  'te-aufschlag3': K('Ass', 'Mit voller Kraft, und trotzdem im Feld.', { schaden: 3, treffer: 6 }),
  // Rope Skipping
  'rs-grundsprung': K('Leichtfüßig', 'Kaum am Boden, schon wieder in der Luft.', { ausweichen: 5 }),
  'rs-kreuz': K('Über Kreuz', 'Die Arme kreuzen, und der Weg bleibt frei.', { treffer: 8 }),
  'rs-doppel': K('Doppelschlag', 'Zweimal, bevor die Füße landen.', { schaden: 2 }),
  'rs-lang': K('Zehn Minuten', 'Ruhig atmen und nicht aufhören.', { erholung: 20 }),
  'rs-kuer': K('Kür', 'Eine Folge, die nur er kennt.', { ausweichen: 10, treffer: 6 }),
  'rs-dreifach': K('Dreifach', 'Dreimal in einem Sprung.', { schaden: 3, treffer: 6 }),
  // Skateboard
  'sk-rollen': K('Rollen lassen', 'Die Wege gehen leichter auf Rollen.', { reise: -1 }),
  'sk-ollie': K('Ollie', 'Ein Sprung aus dem Nichts, und er ist drüber.', { ausweichen: 8 }),
  'sk-dropin': K('Hinein', 'Das Gewicht nach vorn, auch wenn alles dagegen ist.', { beruhigen: 6, ausweichen: 4 }),
  'sk-kickflip': A('Kickflip', 'Das Brett dreht sich, und er landet mit Schwung.', 'konter'),
  'sk-linie': K('Linie', 'Ein Trick nach dem anderen, ohne abzusteigen.', { treffer: 8, ausweichen: 8 }),
  'sk-tre': K('360 Flip', 'Alles dreht sich, nur er nicht.', { ausweichen: 12 }),
  'sk-grind': A('An der Kante', 'Er bleibt dran, wo andere abrutschen.', 'festhalten'),
  // Meditation
  'med-sitz': K('Still sitzen', 'Er sitzt, und die Unruhe der Geister erreicht ihn nicht.', { beruhigen: 6 }),
  'med-offen': K('Weiter Blick', 'Nichts festhalten, alles sehen.', { beruhigen: 6, glueck: 6 }),
  'med-stunde': K('Eine Stunde', 'Sitzen, ohne sich zu regen.', { beruhigen: 14 }),
  'med-jahr': K('Ein Jahr', 'Tag für Tag, so wie es eben ging.', { erholung: 25, beruhigen: 6 }),
  'med-retreat': K('Schweigen', 'In der Stille hört er, was die Geister nicht sagen.', { beruhigen: 12, glueck: 8 }),
};

// A carried Kniff with the same move as this one (two of them do not add up), or null.
export function sameMoveCarried(world, id) {
  const kunst = KNIFFE[id]?.kunst;
  return (kunst && wornKniffe(world).find((k) => k.kunst === kunst && k.id !== id)) || null;
}

// The Kniffe the Envoy carries now: [{ id, name, text, wirkung, kunst }]
export function wornKniffe(world) {
  return Object.entries(world?.talente || {})
    .filter(([id, entry]) => entry?.kniff && KNIFFE[id])
    .map(([id]) => ({ id, ...KNIFFE[id] }))
    .slice(0, KNIFF_SLOTS);
}
